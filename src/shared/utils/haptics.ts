import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

function isAndroidApi30OrHigher(): boolean {
  return Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version >= 30;
}

/**
 * Triggers crisp selection/tab feedback.
 * On Android, `selectionAsync()` uses a very faint Vibrator amplitude (30/255) that many
 * mid-range motors ignore; `performAndroidHapticsAsync(Virtual_Key)` uses the OS-calibrated impulse.
 */
export function triggerSelectionHaptic(): void {
  if (Platform.OS === 'web') return;
  if (Platform.OS === 'android') {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key).catch(() => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    });
    return;
  }
  void Haptics.selectionAsync().catch(() => {});
}

export function triggerImpactHaptic(): void {
  if (Platform.OS === 'web') return;
  if (Platform.OS === 'android') {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click).catch(() => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    });
    return;
  }
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function triggerSuccessHaptic(): void {
  if (Platform.OS === 'web') return;
  if (Platform.OS === 'android') {
    const type = isAndroidApi30OrHigher()
      ? Haptics.AndroidHaptics.Confirm
      : Haptics.AndroidHaptics.Long_Press;
    Haptics.performAndroidHapticsAsync(type).catch(() => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    });
    return;
  }
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function triggerErrorHaptic(): void {
  if (Platform.OS === 'web') return;
  if (Platform.OS === 'android') {
    const type = isAndroidApi30OrHigher()
      ? Haptics.AndroidHaptics.Reject
      : Haptics.AndroidHaptics.Long_Press;
    Haptics.performAndroidHapticsAsync(type).catch(() => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    });
    return;
  }
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
}
