import AsyncStorage from '@react-native-async-storage/async-storage';
import { validateLayoutConfig } from '@core/config';
import {
  Booking,
  ColorSchemePreference,
  ConfigPresetId,
  DoseTiming,
  LayoutConfig,
  SupportedLocale,
} from '@shared/types';

const KEYS = {
  LAST_CONFIG: '@tapza/last_valid_config_v1',
  PRESET: '@tapza/preset_v1',
  SCHEME: '@tapza/color_scheme_v1',
  LOCALE: '@tapza/locale_v1',
  BOOKINGS: '@tapza/bookings_v1',
  DOSE_TAKEN: '@tapza/dose_taken_v1',
  REMINDERS: '@tapza/reminders_v1',
} as const;

export type DoseTakenMap = Record<string, boolean>;

export interface ReminderEntry {
  enabled: boolean;
  hour: number;
  minute: number;
  notificationId?: string;
}

export type ReminderScheduleMap = Record<DoseTiming, ReminderEntry>;

export const DEFAULT_REMINDERS: ReminderScheduleMap = {
  morning: { enabled: false, hour: 8, minute: 30 },
  afternoon: { enabled: false, hour: 13, minute: 30 },
  night: { enabled: false, hour: 21, minute: 0 },
};

export function makeDoseKey(
  dateIso: string,
  prescriptionId: string,
  medicineId: string,
  timing: DoseTiming
): string {
  return `${dateIso}:${prescriptionId}:${medicineId}:${timing}`;
}

export async function saveCachedConfig(config: LayoutConfig): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.LAST_CONFIG, JSON.stringify(config));
  } catch {
    // Non-fatal cache write failure
  }
}

export async function loadCachedConfig(): Promise<LayoutConfig | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LAST_CONFIG);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const validated = validateLayoutConfig(parsed);
    return validated.ok ? validated.data : null;
  } catch {
    return null;
  }
}

export async function savePresetId(preset: ConfigPresetId): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.PRESET, preset);
  } catch {
    // ignore
  }
}

export async function loadPresetId(): Promise<ConfigPresetId> {
  try {
    const val = await AsyncStorage.getItem(KEYS.PRESET);
    return val === 'festival' ? 'festival' : 'normal';
  } catch {
    return 'normal';
  }
}

export async function saveColorScheme(scheme: ColorSchemePreference): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SCHEME, scheme);
  } catch {
    // ignore
  }
}

export async function loadColorScheme(): Promise<ColorSchemePreference> {
  try {
    const val = await AsyncStorage.getItem(KEYS.SCHEME);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export async function saveLocale(locale: SupportedLocale): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.LOCALE, locale);
  } catch {
    // ignore
  }
}

export async function loadLocale(): Promise<SupportedLocale> {
  try {
    const val = await AsyncStorage.getItem(KEYS.LOCALE);
    if (val === 'te' || val === 'hi' || val === 'en') return val;
    return 'en';
  } catch {
    return 'en';
  }
}

export async function saveBookings(bookings: Booking[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.BOOKINGS, JSON.stringify(bookings));
  } catch {
    // ignore
  }
}

export async function loadBookings(): Promise<Booking[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.BOOKINGS);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Booking[]) : [];
  } catch {
    return [];
  }
}

export async function saveDoseTakenMap(map: DoseTakenMap): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.DOSE_TAKEN, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export async function loadDoseTakenMap(): Promise<DoseTakenMap> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.DOSE_TAKEN);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? (parsed as DoseTakenMap) : {};
  } catch {
    return {};
  }
}

export async function saveReminders(map: ReminderScheduleMap): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.REMINDERS, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export async function loadReminders(): Promise<ReminderScheduleMap> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.REMINDERS);
    if (!raw) return { ...DEFAULT_REMINDERS };
    const parsed = JSON.parse(raw) as Partial<ReminderScheduleMap>;
    return {
      morning: parsed.morning ?? { ...DEFAULT_REMINDERS.morning },
      afternoon: parsed.afternoon ?? { ...DEFAULT_REMINDERS.afternoon },
      night: parsed.night ?? { ...DEFAULT_REMINDERS.night },
    };
  } catch {
    return { ...DEFAULT_REMINDERS };
  }
}
