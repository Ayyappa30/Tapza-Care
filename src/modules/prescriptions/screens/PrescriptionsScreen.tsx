import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeDoseKey, useAppStore } from '@core/store';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { AccessibleButton, SkeletonBox, StateNotice } from '@shared/components';
import { DoseTiming, Prescription } from '@shared/types';
import { formatDateIso, formatHumanDate } from '@shared/utils';
import { sendQuickTestReminder, toggleDailyTimingReminder } from '../hooks/reminders';
import { countTotalDoses, usePrescriptions } from '../hooks/usePrescriptions';

const TIMING_ICONS: Record<DoseTiming, keyof typeof Ionicons.glyphMap> = {
  morning: 'sunny-outline',
  afternoon: 'partly-sunny-outline',
  night: 'moon-outline',
};

function formatReminderTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function PrescriptionsScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { doseTakenMap, reminders, updateReminderEntry } = useAppStore();
  const { prescriptions, loading, error, reload } = usePrescriptions();

  const [reminderNotice, setReminderNotice] = useState<string | null>(null);
  const todayIso = useMemo(() => formatDateIso(new Date()), []);

  const handleToggleReminder = async (timing: DoseTiming) => {
    void Haptics.selectionAsync();
    try {
      const updated = await toggleDailyTimingReminder(timing, reminders[timing]);
      updateReminderEntry(timing, updated);
      setReminderNotice(
        updated.enabled
          ? `Daily ${timing} reminder set for ${formatReminderTime(updated.hour, updated.minute)}.`
          : `${timing} reminder turned off.`
      );
    } catch (err) {
      setReminderNotice(
        err instanceof Error ? err.message : 'Unable to update notification reminder.'
      );
    }
  };

  const handleSendTestReminder = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await sendQuickTestReminder(prescriptions[0]?.medicines[0]?.name);
      setReminderNotice('Test medicine reminder scheduled — watch for notification in 5 seconds!');
    } catch (err) {
      setReminderNotice(
        err instanceof Error ? err.message : 'Unable to schedule test reminder.'
      );
    }
  };

  const renderPrescriptionCard = ({ item }: { item: Prescription }) => {
    const totalDoses = countTotalDoses(item);
    let takenCount = 0;
    for (const med of item.medicines) {
      for (const timing of med.timing) {
        if (doseTakenMap[makeDoseKey(todayIso, item.id, med.id, timing)]) {
          takenCount += 1;
        }
      }
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.diagnosis ?? 'Prescription'} by ${item.doctorName}`}
        onPress={() => {
          void Haptics.selectionAsync();
          router.push({
            pathname: '/prescription/[id]',
            params: { id: item.id },
          });
        }}
        style={({ pressed }) => [
          styles.rxCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
            padding: theme.spacing.md,
            gap: theme.spacing.sm,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.h3,
                fontWeight: '800',
              }}
            >
              {item.diagnosis ?? 'Clinic Prescription'}
            </Text>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.body,
                fontWeight: '600',
              }}
            >
              {item.doctorName}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
        </View>

        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.caption,
          }}
        >
          {item.clinicName} • Issued {formatHumanDate(item.issuedAt)}
        </Text>

        <View style={styles.rowBetween}>
          <View
            style={[
              styles.pill,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xxs + 2,
              },
            ]}
          >
            <Ionicons name="medkit-outline" size={14} color={theme.colors.primary} />
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.caption,
                fontWeight: '600',
              }}
            >
              {item.medicines.length} medicines
            </Text>
          </View>

          <View
            style={[
              styles.pill,
              {
                backgroundColor:
                  takenCount === totalDoses && totalDoses > 0
                    ? theme.colors.successSurface
                    : theme.colors.warningSurface,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xxs + 2,
              },
            ]}
          >
            <Text
              style={{
                color:
                  takenCount === totalDoses && totalDoses > 0
                    ? theme.colors.success
                    : theme.colors.warning,
                fontSize: theme.typography.caption,
                fontWeight: '700',
              }}
            >
              {takenCount}/{totalDoses} doses today
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + theme.spacing.sm,
            paddingBottom: theme.spacing.md,
            paddingHorizontal: theme.spacing.md,
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.h1,
            fontWeight: '800',
          }}
        >
          {t.prescriptionsTitle}
        </Text>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.caption,
          }}
        >
          {t.prescriptionsSubtitle}
        </Text>
      </View>

      <FlatList
        data={loading || error ? [] : prescriptions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void reload()}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: theme.spacing.xxl,
          gap: theme.spacing.md,
        }}
        renderItem={renderPrescriptionCard}
        ListHeaderComponent={
          loading ? (
            <View style={{ gap: theme.spacing.sm }}>
              <SkeletonBox width="100%" height={126} borderRadius={theme.radius.lg} />
              <SkeletonBox width="100%" height={126} borderRadius={theme.radius.lg} />
              <SkeletonBox width="100%" height={126} borderRadius={theme.radius.lg} />
            </View>
          ) : error ? (
            <StateNotice
              icon="cloud-offline-outline"
              tone="error"
              title={t.errorLoadingTitle}
              subtitle={error}
              actionLabel={t.retry}
              onAction={() => void reload()}
            />
          ) : undefined
        }
        ListEmptyComponent={
          !loading && !error ? (
            <StateNotice
              icon="document-text-outline"
              title={t.noPrescriptionsTitle}
              subtitle={t.noPrescriptionsSubtitle}
              actionLabel={t.retry}
              onAction={() => void reload()}
            />
          ) : undefined
        }
        ListFooterComponent={
          <View
            style={[
              styles.remindersPanel,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.lg,
                padding: theme.spacing.md,
                gap: theme.spacing.sm,
                marginTop: theme.spacing.xs,
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.h3,
                  fontWeight: '700',
                }}
              >
                {t.remindersTitle}
              </Text>
              <Ionicons name="alarm-outline" size={20} color={theme.colors.primary} />
            </View>

            {(['morning', 'afternoon', 'night'] as DoseTiming[]).map((timing) => {
              const entry = reminders[timing];
              const label =
                timing === 'morning'
                  ? t.morning
                  : timing === 'afternoon'
                    ? t.afternoon
                    : t.night;

              return (
                <Pressable
                  key={timing}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: entry.enabled }}
                  accessibilityLabel={`${label} reminder at ${formatReminderTime(
                    entry.hour,
                    entry.minute
                  )}`}
                  onPress={() => void handleToggleReminder(timing)}
                  style={[
                    styles.reminderRow,
                    {
                      minHeight: theme.touchTarget.min,
                      backgroundColor: entry.enabled
                        ? theme.colors.surfaceAlt
                        : theme.colors.background,
                      borderColor: entry.enabled ? theme.colors.primary : theme.colors.border,
                      borderRadius: theme.radius.md,
                      paddingHorizontal: theme.spacing.sm,
                      paddingVertical: theme.spacing.xs,
                    },
                  ]}
                >
                  <Ionicons
                    name={TIMING_ICONS[timing]}
                    size={20}
                    color={entry.enabled ? theme.colors.primary : theme.colors.textSecondary}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontSize: theme.typography.body,
                        fontWeight: '600',
                      }}
                    >
                      {label}
                    </Text>
                    <Text
                      style={{
                        color: theme.colors.textSecondary,
                        fontSize: theme.typography.caption,
                      }}
                    >
                      Daily at {formatReminderTime(entry.hour, entry.minute)}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: entry.enabled ? theme.colors.primary : theme.colors.textSecondary,
                      fontSize: theme.typography.caption,
                      fontWeight: '700',
                    }}
                  >
                    {entry.enabled ? t.reminderEnabled : t.reminderDisabled}
                  </Text>
                </Pressable>
              );
            })}

            {reminderNotice ? (
              <Text
                style={{
                  color: theme.colors.primary,
                  fontSize: theme.typography.caption,
                  fontWeight: '600',
                }}
              >
                {reminderNotice}
              </Text>
            ) : null}

            <AccessibleButton
              label="Send 5s Test Reminder"
              variant="outline"
              onPress={() => void handleSendTestReminder()}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    gap: 2,
  },
  rxCard: {
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  remindersPanel: {
    borderWidth: 1,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 10,
  },
});
