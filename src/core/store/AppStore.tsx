import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ApiError, mockApi, MockApiControlState } from '@core/api';
import { NORMAL_DAY_CONFIG, validateLayoutConfig } from '@core/config';
import {
  Booking,
  ColorSchemePreference,
  ConfigPresetId,
  DoseTiming,
  LayoutConfig,
  SupportedLocale,
} from '@shared/types';
import {
  DEFAULT_REMINDERS,
  DoseTakenMap,
  loadBookings,
  loadCachedConfig,
  loadColorScheme,
  loadDoseTakenMap,
  loadLocale,
  loadPresetId,
  loadReminders,
  makeDoseKey,
  ReminderScheduleMap,
  saveBookings,
  saveCachedConfig,
  saveColorScheme,
  saveDoseTakenMap,
  saveLocale,
  savePresetId,
  saveReminders,
} from './storage';

export type ConfigSource = 'network' | 'cache' | 'fallback';

interface AppStoreValue {
  config: LayoutConfig;
  configLoading: boolean;
  configError: string | null;
  configSource: ConfigSource;
  presetId: ConfigPresetId;
  colorScheme: ColorSchemePreference;
  locale: SupportedLocale;
  chaos: MockApiControlState;
  bookings: Booking[];
  doseTakenMap: DoseTakenMap;
  reminders: ReminderScheduleMap;
  syncingOffline: boolean;
  refreshConfig: (overridePreset?: ConfigPresetId) => Promise<void>;
  switchPreset: (nextPreset: ConfigPresetId) => Promise<void>;
  applyCustomConfig: (rawConfig: unknown) => Promise<{ ok: true } | { ok: false; errors: string[] }>;
  resetCustomConfig: () => Promise<void>;
  setColorScheme: (scheme: ColorSchemePreference) => void;
  toggleColorScheme: () => void;
  setLocale: (locale: SupportedLocale) => void;
  updateChaos: (patch: Partial<MockApiControlState>) => void;
  upsertBooking: (booking: Booking) => void;
  replaceBooking: (tempId: string, confirmed: Booking) => void;
  removeBooking: (bookingId: string) => void;
  syncOfflineBookings: () => Promise<{ syncedCount: number; conflictCount: number }>;
  toggleDoseTaken: (
    dateIso: string,
    prescriptionId: string,
    medicineId: string,
    timing: DoseTiming
  ) => void;
  updateReminderEntry: (timing: DoseTiming, entry: ReminderScheduleMap[DoseTiming]) => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<LayoutConfig>(NORMAL_DAY_CONFIG);
  const [configLoading, setConfigLoading] = useState<boolean>(true);
  const [configError, setConfigError] = useState<string | null>(null);
  const [configSource, setConfigSource] = useState<ConfigSource>('fallback');

  const [presetId, setPresetId] = useState<ConfigPresetId>('normal');
  const [colorScheme, setColorSchemeState] = useState<ColorSchemePreference>('light');
  const [locale, setLocaleState] = useState<SupportedLocale>('en');
  const [chaos, setChaos] = useState<MockApiControlState>(() => mockApi.getControls());

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [doseTakenMap, setDoseTakenMap] = useState<DoseTakenMap>({});
  const [reminders, setReminders] = useState<ReminderScheduleMap>({ ...DEFAULT_REMINDERS });
  const [syncingOffline, setSyncingOffline] = useState<boolean>(false);

  const bookingsRef = useRef<Booking[]>(bookings);
  useEffect(() => {
    bookingsRef.current = bookings;
  }, [bookings]);

  const fetchConfigWithCache = useCallback(async (targetPreset: ConfigPresetId) => {
    setConfigLoading(true);
    setConfigError(null);

    try {
      const freshConfig = await mockApi.getConfig(targetPreset);
      setConfig(freshConfig);
      setConfigSource('network');
      await saveCachedConfig(freshConfig);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach clinic config service.';
      setConfigError(message);

      const cached = await loadCachedConfig();
      if (cached) {
        setConfig(cached);
        setConfigSource('cache');
      } else {
        setConfig(NORMAL_DAY_CONFIG);
        setConfigSource('fallback');
      }
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [savedPreset, savedScheme, savedLocale, savedBookings, savedDoses, savedReminders] =
        await Promise.all([
          loadPresetId(),
          loadColorScheme(),
          loadLocale(),
          loadBookings(),
          loadDoseTakenMap(),
          loadReminders(),
        ]);

      if (!active) return;

      setPresetId(savedPreset);
      setColorSchemeState(savedScheme);
      setLocaleState(savedLocale);
      setBookings(savedBookings);
      savedBookings.forEach((b) => {
        if (b.status === 'confirmed') {
          mockApi.markSlotTaken(b.slotId);
        }
      });
      setDoseTakenMap(savedDoses);
      setReminders(savedReminders);

      await fetchConfigWithCache(savedPreset);
    })();

    return () => {
      active = false;
    };
  }, [fetchConfigWithCache]);

  const refreshConfig = useCallback(
    async (overridePreset?: ConfigPresetId) => {
      await fetchConfigWithCache(overridePreset ?? presetId);
    },
    [fetchConfigWithCache, presetId]
  );

  const switchPreset = useCallback(
    async (nextPreset: ConfigPresetId) => {
      mockApi.setCustomConfigOverride(null);
      setPresetId(nextPreset);
      await savePresetId(nextPreset);
      await fetchConfigWithCache(nextPreset);
    },
    [fetchConfigWithCache]
  );

  const applyCustomConfig = useCallback(
    async (rawConfig: unknown): Promise<{ ok: true } | { ok: false; errors: string[] }> => {
      const validated = validateLayoutConfig(rawConfig);
      if (!validated.ok) {
        return { ok: false, errors: validated.errors };
      }
      mockApi.setCustomConfigOverride(validated.data);
      setConfig(validated.data);
      setConfigSource('network');
      setConfigError(null);
      await saveCachedConfig(validated.data);
      return { ok: true };
    },
    []
  );

  const resetCustomConfig = useCallback(async () => {
    mockApi.setCustomConfigOverride(null);
    await fetchConfigWithCache(presetId);
  }, [fetchConfigWithCache, presetId]);

  const setColorScheme = useCallback((scheme: ColorSchemePreference) => {
    setColorSchemeState(scheme);
    void saveColorScheme(scheme);
  }, []);

  const toggleColorScheme = useCallback(() => {
    setColorSchemeState((prev) => {
      const next: ColorSchemePreference = prev === 'light' ? 'dark' : 'light';
      void saveColorScheme(next);
      return next;
    });
  }, []);

  const setLocale = useCallback((nextLocale: SupportedLocale) => {
    setLocaleState(nextLocale);
    void saveLocale(nextLocale);
  }, []);

  const upsertBooking = useCallback((booking: Booking) => {
    setBookings((prev) => {
      const filtered = prev.filter((b) => b.id !== booking.id);
      const next = [booking, ...filtered];
      void saveBookings(next);
      return next;
    });
  }, []);

  const replaceBooking = useCallback((tempId: string, confirmed: Booking) => {
    setBookings((prev) => {
      const next = prev.map((b) => (b.id === tempId ? confirmed : b));
      void saveBookings(next);
      return next;
    });
  }, []);

  const removeBooking = useCallback((bookingId: string) => {
    setBookings((prev) => {
      const next = prev.filter((b) => b.id !== bookingId);
      void saveBookings(next);
      return next;
    });
  }, []);

  const syncOfflineBookings = useCallback(async () => {
    const pending = bookingsRef.current.filter((b) => b.status === 'pending_sync');
    if (pending.length === 0) {
      return { syncedCount: 0, conflictCount: 0 };
    }

    setSyncingOffline(true);
    let syncedCount = 0;
    let conflictCount = 0;

    try {
      for (const item of pending) {
        try {
          const confirmed = await mockApi.createBooking({
            doctorId: item.doctorId,
            slotId: item.slotId,
            startsAt: item.startsAt,
            endsAt: item.endsAt,
          });
          replaceBooking(item.id, confirmed);
          syncedCount += 1;
        } catch (err) {
          if (err instanceof ApiError && err.code === 'CONFLICT') {
            replaceBooking(item.id, { ...item, status: 'cancelled' });
            conflictCount += 1;
          }
          // Network/server errors leave item in pending_sync for a future sync attempt
        }
      }
    } finally {
      setSyncingOffline(false);
    }

    return { syncedCount, conflictCount };
  }, [replaceBooking]);

  const updateChaos = useCallback(
    (patch: Partial<MockApiControlState>) => {
      const updated = mockApi.setControls(patch);
      setChaos(updated);
      if (patch.simulateOffline === false) {
        void syncOfflineBookings();
      }
    },
    [syncOfflineBookings]
  );

  const toggleDoseTaken = useCallback(
    (dateIso: string, prescriptionId: string, medicineId: string, timing: DoseTiming) => {
      const key = makeDoseKey(dateIso, prescriptionId, medicineId, timing);
      setDoseTakenMap((prev) => {
        const next = { ...prev, [key]: !prev[key] };
        void saveDoseTakenMap(next);
        return next;
      });
    },
    []
  );

  const updateReminderEntry = useCallback(
    (timing: DoseTiming, entry: ReminderScheduleMap[DoseTiming]) => {
      setReminders((prev) => {
        const next = { ...prev, [timing]: entry };
        void saveReminders(next);
        return next;
      });
    },
    []
  );

  const value = useMemo<AppStoreValue>(
    () => ({
      config,
      configLoading,
      configError,
      configSource,
      presetId,
      colorScheme,
      locale,
      chaos,
      bookings,
      doseTakenMap,
      reminders,
      syncingOffline,
      refreshConfig,
      switchPreset,
      applyCustomConfig,
      resetCustomConfig,
      setColorScheme,
      toggleColorScheme,
      setLocale,
      updateChaos,
      upsertBooking,
      replaceBooking,
      removeBooking,
      syncOfflineBookings,
      toggleDoseTaken,
      updateReminderEntry,
    }),
    [
      config,
      configLoading,
      configError,
      configSource,
      presetId,
      colorScheme,
      locale,
      chaos,
      bookings,
      doseTakenMap,
      reminders,
      syncingOffline,
      refreshConfig,
      switchPreset,
      applyCustomConfig,
      resetCustomConfig,
      setColorScheme,
      toggleColorScheme,
      setLocale,
      updateChaos,
      upsertBooking,
      replaceBooking,
      removeBooking,
      syncOfflineBookings,
      toggleDoseTaken,
      updateReminderEntry,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used within an AppStoreProvider');
  }
  return ctx;
}
