import { Doctor, Prescription, Slot } from '@shared/types';
import { formatDateIso, isSlotInPast } from '@shared/utils';

export const MOCK_DOCTORS: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Kavitha Rao',
    specialty: 'General Physician',
    photoUrl:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
    feeInr: 450,
    languages: ['Telugu', 'Hindi', 'English'],
    clinicName: 'Tapza Jubilee Hills Clinic, Hyderabad',
    experienceYears: 12,
    rating: 4.9,
    nextAvailableLabel: 'Today, 5:30 PM',
  },
  {
    id: 'doc-2',
    name: 'Dr. Srinivas Reddy',
    specialty: 'Diabetology & Heart',
    photoUrl:
      'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
    feeInr: 600,
    languages: ['Telugu', 'English'],
    clinicName: 'Tapza Madhapur Care, Hyderabad',
    experienceYears: 16,
    rating: 4.8,
    nextAvailableLabel: 'Today, 6:00 PM',
  },
  {
    id: 'doc-3',
    name: 'Dr. Ananya Sharma',
    specialty: 'Pediatrics',
    photoUrl:
      'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
    feeInr: 500,
    languages: ['Hindi', 'English', 'Telugu'],
    clinicName: 'Tapza Benz Circle Clinic, Vijayawada',
    experienceYears: 9,
    rating: 4.9,
    nextAvailableLabel: 'Tomorrow, 10:00 AM',
  },
  {
    id: 'doc-4',
    name: 'Dr. Mohammed Tariq',
    specialty: 'Orthopedics & Joint Care',
    photoUrl:
      'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
    feeInr: 650,
    languages: ['Hindi', 'Telugu', 'English'],
    clinicName: 'Tapza Banjara Hills Clinic, Hyderabad',
    experienceYears: 14,
    rating: 4.7,
    nextAvailableLabel: 'Today, 7:00 PM',
  },
];

const SLOT_WINDOWS = [
  { start: '09:30', end: '10:00' },
  { start: '10:30', end: '11:00' },
  { start: '11:30', end: '12:00' },
  { start: '16:30', end: '17:00' },
  { start: '17:30', end: '18:00' },
  { start: '18:30', end: '19:00' },
] as const;

export function buildSlotsForDoctorAndDate(
  doctorId: string,
  dateIso: string,
  bookedSlotIds: ReadonlySet<string>,
  now: Date = new Date()
): Slot[] {
  const todayIso = formatDateIso(now);
  // Leave Sunday afternoons/late dates or specific pattern realistic;
  // mark one midday slot unavailable by default so users see disabled vs available states.
  const dateObj = new Date(`${dateIso}T00:00:00`);
  const isSunday = dateObj.getDay() === 0;

  if (isSunday && doctorId === 'doc-3') {
    // Realistic empty state: Pediatric clinic closed on Sunday
    return [];
  }

  return SLOT_WINDOWS.map((window, idx) => {
    const id = `${doctorId}_${dateIso}_${window.start.replace(':', '')}`;
    const startsAt = `${dateIso}T${window.start}:00`;
    const endsAt = `${dateIso}T${window.end}:00`;
    const preTaken = (dateIso === todayIso && idx === 1) || (idx === 4 && doctorId === 'doc-4');
    return {
      id,
      doctorId,
      startsAt,
      endsAt,
      available: !preTaken && !bookedSlotIds.has(id),
    };
  }).filter((slot) => !isSlotInPast(slot.startsAt, now));
}

export const MOCK_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'rx-1',
    issuedAt: '2026-12-12',
    doctorName: 'Dr. Kavitha Rao',
    clinicName: 'Tapza Jubilee Hills Clinic, Hyderabad',
    diagnosis: 'Seasonal Viral Fever & Sore Throat',
    medicines: [
      {
        id: 'med-1',
        name: 'Dolo 650 (Paracetamol)',
        dose: '1 tablet (650 mg)',
        days: 5,
        timing: ['morning', 'afternoon', 'night'],
        instructions: 'Take after food if temperature > 99.5°F',
      },
      {
        id: 'med-2',
        name: 'Azithral 500',
        dose: '1 tablet (500 mg)',
        days: 3,
        timing: ['morning'],
        instructions: '1 hour after breakfast',
      },
      {
        id: 'med-3',
        name: 'Pan-D Capsule',
        dose: '1 capsule',
        days: 5,
        timing: ['morning'],
        instructions: '30 mins before breakfast',
      },
      {
        id: 'med-4',
        name: 'Betadine Warm Gargle',
        dose: '10 ml in warm water',
        days: 5,
        timing: ['afternoon', 'night'],
        instructions: 'Gargle for 30 seconds, do not swallow',
      },
    ],
  },
  {
    id: 'rx-2',
    issuedAt: '2026-12-08',
    doctorName: 'Dr. Srinivas Reddy',
    clinicName: 'Tapza Madhapur Care, Hyderabad',
    diagnosis: 'Blood Sugar & BP Maintenance',
    medicines: [
      {
        id: 'med-5',
        name: 'Glycomet-SR 500',
        dose: '1 tablet (500 mg)',
        days: 30,
        timing: ['morning', 'night'],
        instructions: 'Take immediately after meals',
      },
      {
        id: 'med-6',
        name: 'Telma 40',
        dose: '1 tablet (40 mg)',
        days: 30,
        timing: ['morning'],
        instructions: 'Same time every morning',
      },
      {
        id: 'med-7',
        name: 'Atorva 10',
        dose: '1 tablet (10 mg)',
        days: 30,
        timing: ['night'],
        instructions: 'After dinner before sleep',
      },
    ],
  },
  {
    id: 'rx-3',
    issuedAt: '2026-12-02',
    doctorName: 'Dr. Ananya Sharma',
    clinicName: 'Tapza Benz Circle Clinic, Vijayawada',
    diagnosis: 'Pediatric Immunity & Vitamin Support',
    medicines: [
      {
        id: 'med-8',
        name: 'Uprise-D3 Syrup',
        dose: '5 ml spoon',
        days: 14,
        timing: ['morning'],
        instructions: 'With milk after breakfast',
      },
      {
        id: 'med-9',
        name: 'Zincovit Drops',
        dose: '2 ml dropper',
        days: 14,
        timing: ['afternoon'],
        instructions: 'After lunch',
      },
    ],
  },
];
