export type TabScreen = 'home' | 'bookings' | 'prescriptions' | 'profile';

export type SectionBackground =
  | { kind: 'color'; value: string }
  | { kind: 'gradient'; value: string }
  | { kind: 'image'; value: string };

export interface FestivalConfig {
  name: string;
  greeting: string;
  bannerImageUrl: string;
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  festival?: FestivalConfig;
}

export interface DarkThemeOverrides {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
}

export interface ConfigTab {
  id: string;
  label: string;
  icon: string;
  screen: TabScreen;
}

export interface LayoutSection {
  id: string;
  type: string;
  background: SectionBackground;
  title?: string;
  items: unknown[];
}

export interface LayoutConfig {
  version: number;
  theme: ThemeColors;
  darkTheme?: DarkThemeOverrides;
  tabs: ConfigTab[];
  sections: LayoutSection[];
}

export interface HeroBannerItem {
  id: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  ctaDoctorId?: string;
  imageUrl?: string;
  badge?: string;
}

export interface CategoryChipItem {
  id: string;
  label: string;
  icon: string;
  filterKey: string;
}

export interface QuickActionItem {
  id: string;
  label: string;
  icon: string;
  route: TabScreen | 'book_now';
  doctorId?: string;
}

export interface ServiceGridItem {
  id: string;
  name: string;
  subtitle?: string;
  priceInr: number;
  imageUrl: string;
  badge?: string;
  doctorId: string;
  category?: string;
}

export interface DoctorCarouselItem {
  id: string;
  doctorId: string;
  name: string;
  specialty: string;
  clinicName: string;
  photoUrl: string;
  nextSlotLabel: string;
  feeInr: number;
  languages: string[];
  badge?: string;
}

export interface OfferStripItem {
  id: string;
  message: string;
  tag?: string;
  icon?: string;
  doctorId?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string;
  feeInr: number;
  languages: string[];
  clinicName: string;
  experienceYears: number;
  rating: number;
  nextAvailableLabel: string;
}

export interface Slot {
  id: string;
  doctorId: string;
  startsAt: string;
  endsAt: string;
  available: boolean;
}

export type BookingStatus = 'confirmed' | 'pending_sync' | 'cancelled';

export interface Booking {
  id: string;
  doctorId: string;
  slotId: string;
  doctorName: string;
  specialty: string;
  clinicName: string;
  startsAt: string;
  endsAt: string;
  feeInr: number;
  status: BookingStatus;
  createdAt: string;
}

export type DoseTiming = 'morning' | 'afternoon' | 'night';

export interface Medicine {
  id: string;
  name: string;
  dose: string;
  days: number;
  timing: DoseTiming[];
  instructions?: string;
}

export interface Prescription {
  id: string;
  issuedAt: string;
  doctorName: string;
  clinicName: string;
  diagnosis?: string;
  medicines: Medicine[];
}

export type ConfigPresetId = 'normal' | 'festival';
export type SupportedLocale = 'en' | 'te' | 'hi';
export type ColorSchemePreference = 'light' | 'dark';

export interface NetworkChaosSettings {
  latencyMs: number;
  simulateFailure: boolean;
  simulateOffline: boolean;
}
