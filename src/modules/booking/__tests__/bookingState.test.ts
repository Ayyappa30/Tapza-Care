import { ApiError, buildSlotsForDoctorAndDate, mockApi, MOCK_DOCTORS } from '@core/api';
import { Slot } from '@shared/types';
import { getUpcomingDates } from '@shared/utils';
import {
  bookingListReducer,
  createOptimisticBooking,
  markSlotUnavailable,
  restoreSlotAvailable,
} from '../hooks/bookingState';

describe('booking optimistic state & mock reconciliation', () => {
  const sampleDoctor = MOCK_DOCTORS[0]!;
  const sampleSlot: Slot = {
    id: 'doc-1_2026-12-20_0930',
    doctorId: 'doc-1',
    startsAt: '2026-12-20T09:30:00',
    endsAt: '2026-12-20T10:00:00',
    available: true,
  };

  beforeEach(() => {
    mockApi.setControls({
      latencyMs: 0,
      simulateFailure: false,
      simulateOffline: false,
      simulateEmptyData: false,
      forceNextBookingConflict: false,
    });
    mockApi.resetBookedSlots();
  });

  it('creates optimistic confirmed booking online and pending_sync when offline', () => {
    const onlineBooking = createOptimisticBooking(sampleDoctor, sampleSlot, false);
    expect(onlineBooking.status).toBe('confirmed');
    expect(onlineBooking.id.startsWith('temp-')).toBe(true);

    const offlineBooking = createOptimisticBooking(sampleDoctor, sampleSlot, true);
    expect(offlineBooking.status).toBe('pending_sync');
  });

  it('reconciles optimistic booking on 201 Created and rolls back on 409 Conflict', () => {
    const optimistic = createOptimisticBooking(sampleDoctor, sampleSlot, false);
    const added = bookingListReducer([], {
      type: 'OPTIMISTIC_ADD',
      booking: optimistic,
    });
    expect(added).toHaveLength(1);

    const serverBooking = { ...optimistic, id: 'bk-real-101' };
    const reconciled = bookingListReducer(added, {
      type: 'RECONCILE_CREATED',
      tempId: optimistic.id,
      confirmed: serverBooking,
    });
    expect(reconciled[0]?.id).toBe('bk-real-101');

    const rolledBack = bookingListReducer(added, {
      type: 'RECONCILE_CONFLICT',
      tempId: optimistic.id,
    });
    expect(rolledBack).toHaveLength(0);
  });

  it('toggles slot availability optimistically and restores on rollback', () => {
    const slots: Slot[] = [sampleSlot];
    const taken = markSlotUnavailable(slots, sampleSlot.id);
    expect(taken[0]?.available).toBe(false);

    const restored = restoreSlotAvailable(taken, sampleSlot.id);
    expect(restored[0]?.available).toBe(true);
  });

  it('returns 201 Booking on first POST /bookings and 409 Conflict if slot already taken', async () => {
    const created = await mockApi.createBooking({
      doctorId: sampleDoctor.id,
      slotId: sampleSlot.id,
    });
    expect(created.status).toBe('confirmed');
    expect(created.doctorId).toBe(sampleDoctor.id);

    await expect(
      mockApi.createBooking({
        doctorId: sampleDoctor.id,
        slotId: sampleSlot.id,
      })
    ).rejects.toMatchObject({
      status: 409,
      code: 'CONFLICT',
    } satisfies Partial<ApiError>);
  });

  it('excludes past time slots on today and skips today once 18:30 has passed', () => {
    const midday = new Date(2026, 11, 14, 11, 0, 0);
    const middayDates = getUpcomingDates(3, midday);
    expect(middayDates[0]?.isoDate).toBe('2026-12-14');
    expect(middayDates[0]?.isToday).toBe(true);

    const middaySlots = buildSlotsForDoctorAndDate('doc-1', '2026-12-14', new Set(), midday);
    expect(middaySlots.map((s) => s.startsAt)).toEqual([
      '2026-12-14T11:30:00',
      '2026-12-14T16:30:00',
      '2026-12-14T17:30:00',
      '2026-12-14T18:30:00',
    ]);

    const lateNight = new Date(2026, 11, 14, 22, 13, 0);
    const lateDates = getUpcomingDates(3, lateNight);
    expect(lateDates[0]?.isoDate).toBe('2026-12-15');
    expect(lateDates[0]?.isToday).toBe(false);
  });
});
