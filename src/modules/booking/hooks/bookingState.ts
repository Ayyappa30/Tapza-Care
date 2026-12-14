import { Booking, Doctor, Slot } from '@shared/types';

export function createOptimisticBooking(
  doctor: Doctor,
  slot: Slot,
  isOffline: boolean
): Booking {
  const tempId = `temp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  return {
    id: tempId,
    doctorId: doctor.id,
    slotId: slot.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    clinicName: doctor.clinicName,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    feeInr: doctor.feeInr,
    status: isOffline ? 'pending_sync' : 'confirmed',
    createdAt: new Date().toISOString(),
  };
}

export function markSlotUnavailable(slots: Slot[], slotId: string): Slot[] {
  return slots.map((s) => (s.id === slotId ? { ...s, available: false } : s));
}

export function restoreSlotAvailable(slots: Slot[], slotId: string): Slot[] {
  return slots.map((s) => (s.id === slotId ? { ...s, available: true } : s));
}

export type ReconciliationAction =
  | { type: 'OPTIMISTIC_ADD'; booking: Booking }
  | { type: 'RECONCILE_CREATED'; tempId: string; confirmed: Booking }
  | { type: 'RECONCILE_CONFLICT'; tempId: string }
  | { type: 'RECONCILE_FAILED'; tempId: string };

export function bookingListReducer(
  state: Booking[],
  action: ReconciliationAction
): Booking[] {
  switch (action.type) {
    case 'OPTIMISTIC_ADD':
      return [action.booking, ...state];
    case 'RECONCILE_CREATED':
      return state.map((b) => (b.id === action.tempId ? action.confirmed : b));
    case 'RECONCILE_CONFLICT':
    case 'RECONCILE_FAILED':
      return state.filter((b) => b.id !== action.tempId);
    default:
      return state;
  }
}
