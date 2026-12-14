import { useCallback, useEffect, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { ApiError, mockApi } from '@core/api';
import { useAppStore } from '@core/store';
import { Booking, Doctor, Slot } from '@shared/types';
import { formatDateIso, getUpcomingDates } from '@shared/utils';
import {
  createOptimisticBooking,
  markSlotUnavailable,
  restoreSlotAvailable,
} from './bookingState';

export type SheetPhase = 'confirm' | 'success' | 'conflict';

export function useBookingFlow(initialDoctorId: string) {
  const { chaos, upsertBooking, replaceBooking, removeBooking } = useAppStore();

  const [activeDoctorId, setActiveDoctorId] = useState<string>(initialDoctorId);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorLoading, setDoctorLoading] = useState<boolean>(true);
  const [doctorError, setDoctorError] = useState<string | null>(null);

  const doctor = doctors.find((d) => d.id === activeDoctorId) ?? doctors[0] ?? null;

  const [selectedDate, setSelectedDateState] = useState<string>(
    () => getUpcomingDates(1)[0]?.isoDate ?? formatDateIso(new Date())
  );
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState<boolean>(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [sheetPhase, setSheetPhase] = useState<SheetPhase>('confirm');
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [reconciling, setReconciling] = useState<boolean>(false);

  const loadDoctor = useCallback(async () => {
    setDoctorLoading(true);
    setDoctorError(null);
    try {
      const list = await mockApi.getDoctors();
      setDoctors(list);
      if (list.length === 0) {
        setDoctorError('Doctor profile could not be loaded.');
      }
    } catch (err) {
      setDoctorError(err instanceof Error ? err.message : 'Unable to load doctor.');
    } finally {
      setDoctorLoading(false);
    }
  }, []);

  const loadSlots = useCallback(
    async (dateIso: string) => {
      setSlotsLoading(true);
      setSlotsError(null);
      try {
        const result = await mockApi.getSlots(activeDoctorId, dateIso);
        setSlots(result);
      } catch (err) {
        setSlotsError(err instanceof Error ? err.message : 'Unable to load clinic slots.');
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    },
    [activeDoctorId]
  );

  const selectDoctor = useCallback((nextDoctorId: string) => {
    setActiveDoctorId(nextDoctorId);
    setSelectedSlot(null);
    setBookingError(null);
    setSlotsLoading(true);
    setSlotsError(null);
  }, []);

  const setSelectedDate = useCallback(
    (nextDate: string) => {
      setSelectedDateState(nextDate);
      setSlotsLoading(true);
      setSlotsError(null);
    },
    []
  );

  useEffect(() => {
    let active = true;
    mockApi
      .getDoctors()
      .then((list) => {
        if (!active) return;
        setDoctors(list);
        setDoctorError(list.length > 0 ? null : 'Doctor profile could not be loaded.');
      })
      .catch((err) => {
        if (!active) return;
        setDoctorError(err instanceof Error ? err.message : 'Unable to load doctor.');
      })
      .finally(() => {
        if (active) setDoctorLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    mockApi
      .getSlots(activeDoctorId, selectedDate)
      .then((result) => {
        if (!active) return;
        setSlots(result);
        setSlotsError(null);
      })
      .catch((err) => {
        if (!active) return;
        setSlotsError(err instanceof Error ? err.message : 'Unable to load clinic slots.');
        setSlots([]);
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeDoctorId, selectedDate]);

  const openSlotSheet = useCallback((slot: Slot) => {
    if (!slot.available) return;
    setSelectedSlot(slot);
    setSheetPhase('confirm');
    setBookingError(null);
    setActiveBooking(null);
  }, []);

  const closeSlotSheet = useCallback(() => {
    setSelectedSlot(null);
    setBookingError(null);
  }, []);

  const confirmSelectedSlot = useCallback(async () => {
    if (!doctor || !selectedSlot) return;

    const slot = selectedSlot;
    const optimistic = createOptimisticBooking(doctor, slot, chaos.simulateOffline);

    // 1. Instant optimistic UI update
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setActiveBooking(optimistic);
    setSheetPhase('success');
    setBookingError(null);
    upsertBooking(optimistic);
    setSlots((prev) => markSlotUnavailable(prev, slot.id));

    if (chaos.simulateOffline) {
      return;
    }

    // 2. Reconcile in background with POST /bookings
    setReconciling(true);
    try {
      const confirmed = await mockApi.createBooking({
        doctorId: doctor.id,
        slotId: slot.id,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
      });
      replaceBooking(optimistic.id, confirmed);
      setActiveBooking(confirmed);
    } catch (err) {
      // Rollback optimistic booking & show conflict/error state
      removeBooking(optimistic.id);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      const isConflict = err instanceof ApiError && err.code === 'CONFLICT';
      if (!isConflict) {
        setSlots((prev) => restoreSlotAvailable(prev, slot.id));
      } else {
        void loadSlots(selectedDate);
      }

      setActiveBooking(null);
      setSheetPhase('conflict');
      setBookingError(
        err instanceof Error ? err.message : 'Could not confirm slot. Please try again.'
      );
    } finally {
      setReconciling(false);
    }
  }, [
    chaos.simulateOffline,
    doctor,
    loadSlots,
    removeBooking,
    replaceBooking,
    selectedDate,
    selectedSlot,
    upsertBooking,
  ]);

  return {
    doctor,
    doctors,
    doctorLoading,
    doctorError,
    selectedDate,
    setSelectedDate,
    selectDoctor,
    slots,
    slotsLoading,
    slotsError,
    selectedSlot,
    sheetPhase,
    activeBooking,
    bookingError,
    reconciling,
    reloadDoctor: loadDoctor,
    reloadSlots: () => loadSlots(selectedDate),
    openSlotSheet,
    closeSlotSheet,
    confirmSelectedSlot,
  };
}
