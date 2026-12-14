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

class MockBackend {
  private controls: MockApiControlState = { ...DEFAULT_CONTROLS };
  private bookedSlotIds = new Set<string>();
  private customConfigOverride: LayoutConfig | null = null;

  getControls(): MockApiControlState {
    return { ...this.controls };
  }

  setControls(patch: Partial<MockApiControlState>): MockApiControlState {
    this.controls = { ...this.controls, ...patch };
    return this.getControls();
  }

  resetBookedSlots(slotIds: string[] = []): void {
    this.bookedSlotIds = new Set(slotIds);
  }

  markSlotTaken(slotId: string): void {
    this.bookedSlotIds.add(slotId);
  }

  setCustomConfigOverride(config: LayoutConfig | null): void {
    this.customConfigOverride = config;
  }

  private async simulateNetwork(): Promise<void> {
    if (this.controls.latencyMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.controls.latencyMs));
    }
    if (this.controls.simulateOffline) {
      throw new ApiError(0, 'NETWORK_OFFLINE', 'No internet connection. Showing cached data.');
    }
    if (this.controls.simulateFailure) {
      throw new ApiError(503, 'SERVER_ERROR', 'Clinic server temporarily unavailable (503).');
    }
  }

  /**
   * GET /config
   */
  async getConfig(preset: ConfigPresetId = 'normal'): Promise<LayoutConfig> {
    await this.simulateNetwork();
    const raw =
      this.customConfigOverride ??
      (preset === 'festival' ? FESTIVAL_DAY_CONFIG : NORMAL_DAY_CONFIG);
    const validated = validateLayoutConfig(raw);
    if (!validated.ok) {
      throw new ApiError(500, 'INVALID_CONFIG', validated.errors.join('; '));
    }
    return validated.data;
  }

  /**
   * GET /doctors
   */
  async getDoctors(): Promise<Doctor[]> {
    await this.simulateNetwork();
    if (this.controls.simulateEmptyData) {
      return [];
    }
    return MOCK_DOCTORS.map((d) => ({ ...d, languages: [...d.languages] }));
  }

  /**
   * GET /slots?doctorId=&date=YYYY-MM-DD
   */
  async getSlots(doctorId: string, date: string): Promise<Slot[]> {
    await this.simulateNetwork();
    if (this.controls.simulateEmptyData) {
      return [];
    }
    const doctor = MOCK_DOCTORS.find((d) => d.id === doctorId);
    if (!doctor) {
      throw new ApiError(404, 'NOT_FOUND', 'Doctor not found.');
    }
    return buildSlotsForDoctorAndDate(doctorId, date, this.bookedSlotIds);
  }

  /**
   * POST /bookings { doctorId, slotId } -> Booking (201) | 409 if slot taken
   */
  async createBooking(payload: {
    doctorId: string;
    slotId: string;
    startsAt?: string;
    endsAt?: string;
  }): Promise<Booking> {
    await this.simulateNetwork();

    const doctor = MOCK_DOCTORS.find((d) => d.id === payload.doctorId);
    if (!doctor) {
      throw new ApiError(404, 'NOT_FOUND', 'Doctor not found.');
    }

    if (this.controls.forceNextBookingConflict) {
      // Consume one-shot conflict so user can also retry another slot cleanly
      this.controls.forceNextBookingConflict = false;
      this.bookedSlotIds.add(payload.slotId);
      throw new ApiError(
        409,
        'CONFLICT',
        'This slot was just booked by another patient. Please pick another time.'
      );
    }

    if (this.bookedSlotIds.has(payload.slotId)) {
      throw new ApiError(
        409,
        'CONFLICT',
        'Slot is already taken (409 Conflict). Please select an open slot.'
      );
    }

    const parts = payload.slotId.split('_');
    const datePart = parts[1] ?? '2026-12-14';
    const slots = buildSlotsForDoctorAndDate(payload.doctorId, datePart, this.bookedSlotIds);
    const matchingSlot = slots.find((s) => s.id === payload.slotId);

    if (matchingSlot && !matchingSlot.available) {
      throw new ApiError(
        409,
        'CONFLICT',
        'Slot is already taken (409 Conflict). Please select an open slot.'
      );
    }

    this.bookedSlotIds.add(payload.slotId);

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
  }

  /**
   * GET /prescriptions
   */
  async getPrescriptions(): Promise<Prescription[]> {
    await this.simulateNetwork();
    if (this.controls.simulateEmptyData) {
      return [];
    }
    return MOCK_PRESCRIPTIONS.map((rx) => ({
      ...rx,
      medicines: rx.medicines.map((m) => ({ ...m, timing: [...m.timing] })),
    }));
  }
}

export const mockApi = new MockBackend();
