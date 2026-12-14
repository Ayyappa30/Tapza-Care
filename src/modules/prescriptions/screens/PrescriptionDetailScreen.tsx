import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeDoseKey, useAppStore } from '@core/store';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { SkeletonBox, StateNotice } from '@shared/components';
import { DoseTiming } from '@shared/types';
import { formatDateIso, formatHumanDate } from '@shared/utils';
import { toggleDailyTimingReminder } from '../hooks/reminders';
import {
  countTotalDoses,
  groupMedicinesByTiming,
  usePrescriptions,
} from '../hooks/usePrescriptions';

const TIMING_ICONS: Record<DoseTiming, keyof typeof Ionicons.glyphMap> = {
  morning: 'sunny-outline',
  afternoon: 'partly-sunny-outline',
  night: 'moon-outline',
};

interface PrescriptionDetailScreenProps {
  prescriptionId: string;
}

export function PrescriptionDetailScreen({ prescriptionId }: PrescriptionDetailScreenProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { doseTakenMap, toggleDoseTaken, reminders, updateReminderEntry } = useAppStore();
  const { prescriptions, loading, error, reload } = usePrescriptions();

  const [reminderStatus, setReminderStatus] = useState<string | null>(null);
  const todayIso = useMemo(() => formatDateIso(new Date()), []);

  const prescription = useMemo(
    () => prescriptions.find((rx) => rx.id === prescriptionId) ?? prescriptions[0] ?? null,
    [prescriptionId, prescriptions]
  );

  const groups = useMemo(
    () => (prescription ? groupMedicinesByTiming(prescription.medicines) : []),
    [prescription]
  );

  const totalDoses = prescription ? countTotalDoses(prescription) : 0;
  const takenDoses = useMemo(() => {
    if (!prescription) return 0;
    let count = 0;
    for (const med of prescription.medicines) {
      for (const timing of med.timing) {
        if (doseTakenMap[makeDoseKey(todayIso, prescription.id, med.id, timing)]) {
          count += 1;
        }
      }
    }
    return count;
  }, [doseTakenMap, prescription, todayIso]);

  const handleToggleTimingReminder = async (timing: DoseTiming, medNames: string[]) => {
    void Haptics.selectionAsync();
    try {
      const updated = await toggleDailyTimingReminder(
        timing,
        reminders[timing],
        medNames.slice(0, 2).join(', ')
      );
      updateReminderEntry(timing, updated);
      setReminderStatus(
        updated.enabled
          ? `Reminder enabled for ${timing} medicines.`
          : `Reminder turned off for ${timing}.`
      );
    } catch (err) {
      setReminderStatus(
        err instanceof Error ? err.message : 'Could not update medicine reminder.'
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + theme.spacing.xs,
            paddingBottom: theme.spacing.sm,
            paddingHorizontal: theme.spacing.md,
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            {
              minWidth: theme.touchTarget.min,
              minHeight: theme.touchTarget.min,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.surfaceAlt,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.colors.textPrimary} />
        </Pressable>
        <Text
          numberOfLines={1}
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.h2,
            fontWeight: '700',
            flex: 1,
          }}
        >
          {prescription?.diagnosis ?? t.prescriptionsTitle}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: insets.bottom + theme.spacing.xxl,
          gap: theme.spacing.md,
        }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{ gap: theme.spacing.sm }}>
            <SkeletonBox width="100%" height={110} borderRadius={theme.radius.lg} />
            <SkeletonBox width="100%" height={160} borderRadius={theme.radius.lg} />
            <SkeletonBox width="100%" height={160} borderRadius={theme.radius.lg} />
          </View>
        ) : error || !prescription ? (
          <StateNotice
            icon="alert-circle-outline"
            tone="error"
            title={t.errorLoadingTitle}
            subtitle={error ?? t.noPrescriptionsSubtitle}
            actionLabel={t.retry}
            onAction={() => void reload()}
          />
        ) : (
          <>
            <View
              style={[
                styles.metaCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.lg,
                  padding: theme.spacing.md,
                  gap: theme.spacing.xs,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.primary,
                  fontSize: theme.typography.h3,
                  fontWeight: '700',
                }}
              >
                {prescription.doctorName}
              </Text>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.caption,
                }}
              >
                {prescription.clinicName} • Issued {formatHumanDate(prescription.issuedAt)}
              </Text>
              <View
                style={[
                  styles.progressTrack,
                  {
                    backgroundColor: theme.colors.surfaceAlt,
                    borderRadius: theme.radius.pill,
                    marginTop: theme.spacing.xs,
                  },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: theme.colors.success,
                      borderRadius: theme.radius.pill,
                      width: `${totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 0}%`,
                    },
                  ]}
                />
              </View>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.caption,
                  fontWeight: '700',
                }}
              >
                Today: {takenDoses} of {totalDoses} scheduled doses taken
              </Text>
            </View>

            {reminderStatus ? (
              <Text
                style={{
                  color: theme.colors.primary,
                  fontSize: theme.typography.caption,
                  fontWeight: '600',
                }}
              >
                {reminderStatus}
              </Text>
            ) : null}

            {groups.map(({ timing, medicines }) => {
              if (medicines.length === 0) return null;
              const timingLabel =
                timing === 'morning'
                  ? t.morning
                  : timing === 'afternoon'
                    ? t.afternoon
                    : t.night;
              const reminderOn = reminders[timing].enabled;

              return (
                <View
                  key={timing}
                  style={[
                    styles.groupCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      borderRadius: theme.radius.lg,
                      padding: theme.spacing.md,
                      gap: theme.spacing.sm,
                    },
                  ]}
                >
                  <View style={styles.groupHeader}>
                    <View style={styles.groupTitleRow}>
                      <Ionicons
                        name={TIMING_ICONS[timing]}
                        size={20}
                        color={theme.colors.primary}
                      />
                      <Text
                        style={{
                          color: theme.colors.textPrimary,
                          fontSize: theme.typography.h2,
                          fontWeight: '800',
                        }}
                      >
                        {timingLabel}
                      </Text>
                    </View>

                    <Pressable
                      accessibilityRole="switch"
                      accessibilityState={{ checked: reminderOn }}
                      accessibilityLabel={`${timingLabel} reminder`}
                      onPress={() =>
                        void handleToggleTimingReminder(
                          timing,
                          medicines.map((m) => m.name)
                        )
                      }
                      style={[
                        styles.reminderChip,
                        {
                          minHeight: theme.touchTarget.min,
                          backgroundColor: reminderOn
                            ? theme.colors.primary
                            : theme.colors.surfaceAlt,
                          borderRadius: theme.radius.pill,
                          paddingHorizontal: theme.spacing.sm,
                        },
                      ]}
                    >
                      <Ionicons
                        name="alarm-outline"
                        size={15}
                        color={reminderOn ? theme.colors.onPrimary : theme.colors.primary}
                      />
                      <Text
                        style={{
                          color: reminderOn ? theme.colors.onPrimary : theme.colors.primary,
                          fontSize: theme.typography.caption,
                          fontWeight: '700',
                        }}
                      >
                        {reminderOn ? t.reminderEnabled : t.reminderDisabled}
                      </Text>
                    </Pressable>
                  </View>

                  {medicines.map((med) => {
                    const isTaken = Boolean(
                      doseTakenMap[makeDoseKey(todayIso, prescription.id, med.id, timing)]
                    );

                    return (
                      <View
                        key={`${timing}-${med.id}`}
                        style={[
                          styles.medRow,
                          {
                            backgroundColor: isTaken
                              ? theme.colors.successSurface
                              : theme.colors.surfaceAlt,
                            borderColor: isTaken ? theme.colors.success : theme.colors.border,
                            borderRadius: theme.radius.md,
                            padding: theme.spacing.sm,
                            gap: theme.spacing.sm,
                          },
                        ]}
                      >
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text
                            style={{
                              color: theme.colors.textPrimary,
                              fontSize: theme.typography.body,
                              fontWeight: '700',
                            }}
                          >
                            {med.name}
                          </Text>
                          <Text
                            style={{
                              color: theme.colors.textSecondary,
                              fontSize: theme.typography.caption,
                            }}
                          >
                            {med.dose} • {med.days} days
                          </Text>
                          {med.instructions ? (
                            <Text
                              style={{
                                color: theme.colors.textSecondary,
                                fontSize: theme.typography.micro,
                              }}
                            >
                              {med.instructions}
                            </Text>
                          ) : null}
                        </View>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityState={{ selected: isTaken }}
                          accessibilityLabel={`${med.name} ${
                            isTaken ? t.takenLabel : t.markTaken
                          }`}
                          onPress={() => {
                            void Haptics.notificationAsync(
                              Haptics.NotificationFeedbackType.Success
                            );
                            toggleDoseTaken(todayIso, prescription.id, med.id, timing);
                          }}
                          style={({ pressed }) => [
                            styles.takeBtn,
                            {
                              minHeight: theme.touchTarget.min,
                              minWidth: 96,
                              backgroundColor: isTaken
                                ? theme.colors.success
                                : theme.colors.primary,
                              borderRadius: theme.radius.md,
                              paddingHorizontal: theme.spacing.sm,
                              opacity: pressed ? 0.85 : 1,
                            },
                          ]}
                        >
                          <Ionicons
                            name={isTaken ? 'checkmark-circle' : 'ellipse-outline'}
                            size={18}
                            color={theme.colors.onPrimary}
                          />
                          <Text
                            style={{
                              color: theme.colors.onPrimary,
                              fontSize: theme.typography.caption,
                              fontWeight: '700',
                            }}
                          >
                            {isTaken ? t.takenLabel : t.markTaken}
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaCard: {
    borderWidth: 1,
  },
  progressTrack: {
    height: 8,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  groupCard: {
    borderWidth: 1,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  groupTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reminderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  medRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  takeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
