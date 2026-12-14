import { Platform } from 'react-native';
import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { ReminderEntry } from '@core/store';
import { DoseTiming } from '@shared/types';

export const MEDICINE_CHANNEL_ID = 'medicine-reminders';

let handlerConfigured = false;

export async function configureMedicineNotifications(): Promise<void> {
  if (!handlerConfigured) {
    setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    handlerConfigured = true;
  }

  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(MEDICINE_CHANNEL_ID, {
      name: 'Medicine Reminders',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
}

async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await getPermissionsAsync();
  if (current.status === 'granted') return true;
  const requested = await requestPermissionsAsync();
  return requested.status === 'granted';
}

const TIMING_LABELS: Record<DoseTiming, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  night: 'Night',
};

export async function toggleDailyTimingReminder(
  timing: DoseTiming,
  currentEntry: ReminderEntry,
  medicineSummary?: string
): Promise<ReminderEntry> {
  await configureMedicineNotifications();

  if (currentEntry.enabled) {
    if (currentEntry.notificationId) {
      try {
        await cancelScheduledNotificationAsync(currentEntry.notificationId);
      } catch {
        // Ignore if already dismissed/cancelled
      }
    }
    return {
      ...currentEntry,
      enabled: false,
      notificationId: undefined,
    };
  }

  const granted = await ensureNotificationPermission();
  if (!granted) {
    throw new Error('Notification permission is required for medicine reminders.');
  }

  const bodyText = medicineSummary
    ? `Time for your ${TIMING_LABELS[timing].toLowerCase()} dose: ${medicineSummary}`
    : `Time for your ${TIMING_LABELS[timing].toLowerCase()} medicines from Tapza Care.`;

  const notificationId = await scheduleNotificationAsync({
    content: {
      title: `Tapza Care • ${TIMING_LABELS[timing]} Medicine`,
      body: bodyText,
      sound: true,
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      channelId: MEDICINE_CHANNEL_ID,
      hour: currentEntry.hour,
      minute: currentEntry.minute,
    },
  });

  return {
    ...currentEntry,
    enabled: true,
    notificationId,
  };
}

export async function sendQuickTestReminder(medicineName?: string): Promise<string> {
  await configureMedicineNotifications();
  const granted = await ensureNotificationPermission();
  if (!granted) {
    throw new Error('Notification permission is required to preview reminders.');
  }

  return scheduleNotificationAsync({
    content: {
      title: 'Tapza Care • Medicine Reminder',
      body: medicineName
        ? `Reminder: Take ${medicineName} after your meal.`
        : 'Reminder: Time to check your Tapza Care medicine schedule.',
      sound: true,
    },
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      channelId: MEDICINE_CHANNEL_ID,
      seconds: 5,
    },
  });
}
