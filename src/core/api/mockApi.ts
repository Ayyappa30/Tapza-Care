import { FESTIVAL_DAY_CONFIG, NORMAL_DAY_CONFIG, validateLayoutConfig } from '@core/config';
import {
  Booking,
  ConfigPresetId,
  Doctor,
  LayoutConfig,
  Prescription,
  Slot,
} from '@shared/types';
import {
  buildSlotsForDoctorAndDate,
  MOCK_DOCTORS,
  MOCK_PRESCRIPTIONS,
} from './mockData';

export type ApiErrorCode =
  | 'NETWORK_OFFLINE'
  | 'SERVER_ERROR'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'INVALID_CONFIG';

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;

  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface MockApiControlState {
  latencyMs: number;
  simulateFailure: boolean;
  simulateOffline: boolean;
  simulateEmptyData: boolean;
  forceNextBookingConflict: boolean;
}

const DEFAULT_CONTROLS: MockApiControlState = {
  latencyMs: 350,
  simulateFailure: false,
  simulateOffline: false,
  simulateEmptyData: false,
  forceNextBookingConflict: false,
};

export function createMockBackend() {
  let controls: MockApiControlState = { ...DEFAULT_CONTROLS };
  let bookedSlotIds = new Set<string>();
  let customConfigOverride: LayoutConfig | null = null;

  const getControls = (): MockApiControlState => ({ ...controls });

  const setControls = (patch: Partial<MockApiControlState>): MockApiControlState => {
    controls = { ...controls, ...patch };
    return getControls();
  };

  const resetBookedSlots = (slotIds: string[] = []): void => {
    bookedSlotIds = new Set(slotIds);
  };

  const markSlotTaken = (slotId: string): void => {
    bookedSlotIds.add(slotId);
  };

  const setCustomConfigOverride = (config: LayoutConfig | null): void => {
    customConfigOverride = config;
  };

  const simulateNetwork = async (): Promise<void> => {
    if (controls.latencyMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, controls.latencyMs));
    }
    if (controls.simulateOffline) {
      throw new ApiError(0, 'NETWORK_OFFLINE', 'No internet connection. Showing cached data.');
    }
    if (controls.simulateFailure) {
      throw new ApiError(503, 'SERVER_ERROR', 'Clinic server temporarily unavailable (503).');
    }
  };

  /**
   * GET /config
   */
  const getConfig = async (preset: ConfigPresetId = 'normal'): Promise<LayoutConfig> => {
    await simulateNetwork();
    const raw =
      customConfigOverride ??
      (preset === 'festival' ? FESTIVAL_DAY_CONFIG : NORMAL_DAY_CONFIG);
    const validated = validateLayoutConfig(raw);
    if (!validated.ok) {
      throw new ApiError(500, 'INVALID_CONFIG', validated.errors.join('; '));
    }
    return validated.data;
  };

  /**
   * GET /doctors
   */
  const getDoctors = async (): Promise<Doctor[]> => {
    await simulateNetwork();
    if (controls.simulateEmptyData) {
      return [];
    }
    return MOCK_DOCTORS.map((d) => ({ ...d, languages: [...d.languages] }));
  };

  /**
   * GET /slots?doctorId=&date=YYYY-MM-DD
   */
  const getSlots = async (doctorId: string, date: string): Promise<Slot[]> => {
    await simulateNetwork();
    if (controls.simulateEmptyData) {
      return [];
    }
    const doctor = MOCK_DOCTORS.find((d) => d.id === doctorId);
    if (!doctor) {
      throw new ApiError(404, 'NOT_FOUND', 'Doctor not found.');
    }
    return buildSlotsForDoctorAndDate(doctorId, date, bookedSlotIds);
  };

  /**
   * POST /bookings { doctorId, slotId } -> Booking (201) | 409 if slot taken
   */
  const createBooking = async (payload: {
    doctorId: string;
    slotId: string;
    startsAt?: string;
    endsAt?: string;
  }): Promise<Booking> => {
    await simulateNetwork();

    const doctor = MOCK_DOCTORS.find((d) => d.id === payload.doctorId);
    if (!doctor) {
      throw new ApiError(404, 'NOT_FOUND', 'Doctor not found.');
    }

    if (controls.forceNextBookingConflict) {
      // Consume one-shot conflict so user can also retry another slot cleanly
      controls.forceNextBookingConflict = false;
      bookedSlotIds.add(payload.slotId);
      throw new ApiError(
        409,
        'CONFLICT',
        'This slot was just booked by another patient. Please pick another time.'
      );
    }

    if (bookedSlotIds.has(payload.slotId)) {
      throw new ApiError(
        409,
        'CONFLICT',
        'Slot is already taken (409 Conflict). Please select an open slot.'
      );
    }

    const parts = payload.slotId.split('_');
    const datePart = parts[1] ?? '2026-12-14';
    const slots = buildSlotsForDoctorAndDate(payload.doctorId, datePart, bookedSlotIds);
    const matchingSlot = slots.find((s) => s.id === payload.slotId);

    if (matchingSlot && !matchingSlot.available) {
      throw new ApiError(
        409,
        'CONFLICT',
        'Slot is already taken (409 Conflict). Please select an open slot.'
      );
    }

    bookedSlotIds.add(payload.slotId);

    return {
      id: `bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      doctorId: doctor.id,
      slotId: payload.slotId,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      clinicName: doctor.clinicName,
      startsAt: payload.startsAt ?? matchingSlot?.startsAt ?? `${datePart}T17:30:00`,
      endsAt: payload.endsAt ?? matchingSlot?.endsAt ?? `${datePart}T18:00:00`,
      feeInr: doctor.feeInr,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
  };

  /**
   * GET /prescriptions
   */
  const getPrescriptions = async (): Promise<Prescription[]> => {
    await simulateNetwork();
    if (controls.simulateEmptyData) {
      return [];
    }
    return MOCK_PRESCRIPTIONS.map((rx) => ({
      ...rx,
      medicines: rx.medicines.map((m) => ({ ...m, timing: [...m.timing] })),
    }));
  };

  return {
    getControls,
    setControls,
    resetBookedSlots,
    markSlotTaken,
    setCustomConfigOverride,
    getConfig,
    getDoctors,
    getSlots,
    createBooking,
    getPrescriptions,
  };
}

export const mockApi = createMockBackend();
