import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mockApi } from '@core/api';
import { useAppStore } from '@core/store';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { AccessibleButton, SkeletonBox, StateNotice } from '@shared/components';
import { Booking, Doctor } from '@shared/types';
import { formatHumanDate, formatInr, formatSlotRange } from '@shared/utils';

export function BookingsScreen() {
  const { bookings, syncingOffline, syncOfflineBookings, chaos } = useAppStore();
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState<boolean>(true);
  const [doctorsError, setDoctorsError] = useState<string | null>(null);
  const [syncSummary, setSyncSummary] = useState<string | null>(null);

  const loadDoctors = async () => {
    setLoadingDoctors(true);
    setDoctorsError(null);
    try {
      const list = await mockApi.getDoctors();
      setDoctors(list);
    } catch (err) {
      setDoctorsError(err instanceof Error ? err.message : 'Unable to load doctors.');
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    let active = true;
    mockApi
      .getDoctors()
      .then((list) => {
        if (!active) return;
        setDoctors(list);
        setDoctorsError(null);
      })
      .catch((err) => {
        if (!active) return;
        setDoctorsError(err instanceof Error ? err.message : 'Unable to load doctors.');
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });
    return () => {
      active = false;
    };
  }, [chaos.simulateEmptyData]);

  const pendingCount = bookings.filter((b) => b.status === 'pending_sync').length;

  const handleSyncNow = async () => {
    const res = await syncOfflineBookings();
    setSyncSummary(
      `Synced ${res.syncedCount} booking(s)${
        res.conflictCount > 0 ? `, ${res.conflictCount} slot conflict(s)` : ''
      }.`
    );
  };

  const renderBookingCard = (item: Booking) => {
    const badgeBg =
      item.status === 'confirmed'
        ? theme.colors.successSurface
        : item.status === 'pending_sync'
          ? theme.colors.warningSurface
          : theme.colors.errorSurface;
    const badgeText =
      item.status === 'confirmed'
        ? theme.colors.success
        : item.status === 'pending_sync'
          ? theme.colors.warning
          : theme.colors.error;
    const statusLabel =
      item.status === 'confirmed'
        ? 'Confirmed'
        : item.status === 'pending_sync'
          ? 'Pending Sync'
          : 'Slot Conflict';

    return (
      <View
        key={item.id}
        style={[
          styles.bookingCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
            padding: theme.spacing.md,
            gap: theme.spacing.xs,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.h3,
              fontWeight: '700',
              flex: 1,
            }}
          >
            {item.doctorName}
          </Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: badgeBg,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xxs,
              },
            ]}
          >
            <Text
              style={{
                color: badgeText,
                fontSize: theme.typography.micro,
                fontWeight: '700',
              }}
            >
              {statusLabel}
            </Text>
          </View>
        </View>

        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.caption,
          }}
        >
          {item.specialty} • {item.clinicName}
        </Text>

        <View style={styles.rowBetween}>
          <View style={styles.inlineIcon}>
            <Ionicons name="time-outline" size={16} color={theme.colors.primary} />
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.body,
                fontWeight: '600',
              }}
            >
              {formatHumanDate(item.startsAt)} • {formatSlotRange(item.startsAt, item.endsAt)}
            </Text>
          </View>
          <Text
            style={{
              color: theme.colors.primary,
              fontSize: theme.typography.h3,
              fontWeight: '800',
            }}
          >
            {formatInr(item.feeInr)}
          </Text>
        </View>
      </View>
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
          {t.myBookings}
        </Text>
      </View>

      <FlatList
        data={doctors}
        keyExtractor={(d) => d.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: theme.spacing.xxl,
          gap: theme.spacing.md,
        }}
        ListHeaderComponent={
          <View style={{ gap: theme.spacing.md }}>
            {pendingCount > 0 ? (
              <AccessibleButton
                label={`${t.syncPending} (${pendingCount})`}
                loading={syncingOffline}
                variant="secondary"
                onPress={() => void handleSyncNow()}
              />
            ) : null}

            {syncSummary ? (
              <Text
                style={{
                  color: theme.colors.primary,
                  fontSize: theme.typography.caption,
                  fontWeight: '600',
                }}
              >
                {syncSummary}
              </Text>
            ) : null}

            {bookings.length === 0 ? (
              <StateNotice
                icon="calendar-outline"
                title={t.noBookingsTitle}
                subtitle={t.noBookingsSubtitle}
              />
            ) : (
              <View style={{ gap: theme.spacing.sm }}>
                {bookings.map(renderBookingCard)}
              </View>
            )}

            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.h2,
                fontWeight: '700',
                marginTop: theme.spacing.sm,
              }}
            >
              Book a Tapza Clinic Doctor
            </Text>

            {loadingDoctors ? (
              <View style={{ gap: theme.spacing.sm }}>
                <SkeletonBox width="100%" height={86} borderRadius={theme.radius.lg} />
                <SkeletonBox width="100%" height={86} borderRadius={theme.radius.lg} />
              </View>
            ) : doctorsError ? (
              <StateNotice
                icon="cloud-offline-outline"
                tone="error"
                title={t.errorLoadingTitle}
                subtitle={doctorsError}
                actionLabel={t.retry}
                onAction={() => void loadDoctors()}
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !loadingDoctors && !doctorsError ? (
            <StateNotice
              icon="people-outline"
              title={t.noItemsTitle}
              subtitle={t.noItemsSubtitle}
              actionLabel={t.retry}
              onAction={() => void loadDoctors()}
            />
          ) : undefined
        }
        renderItem={({ item }) =>
          loadingDoctors || doctorsError ? null : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${item.specialty}, ${formatInr(item.feeInr)}`}
              onPress={() =>
                router.push({
                  pathname: '/doctor/[id]',
                  params: { id: item.id },
                })
              }
              style={({ pressed }) => [
                styles.doctorRow,
                {
                  minHeight: theme.touchTarget.min + 24,
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.lg,
                  padding: theme.spacing.md,
                  gap: theme.spacing.sm,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <Image
                source={{ uri: item.photoUrl }}
                style={[
                  styles.avatar,
                  {
                    borderRadius: theme.radius.pill,
                    backgroundColor: theme.colors.surfaceAlt,
                  },
                ]}
                contentFit="cover"
                transition={200}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.h3,
                    fontWeight: '700',
                  }}
                >
                  {item.name}
                </Text>
                <Text
                  style={{
                    color: theme.colors.primary,
                    fontSize: theme.typography.caption,
                    fontWeight: '600',
                  }}
                >
                  {item.specialty}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: theme.typography.micro,
                  }}
                >
                  {item.clinicName}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.h3,
                    fontWeight: '800',
                  }}
                >
                  {formatInr(item.feeInr)}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
              </View>
            </Pressable>
          )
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
  },
  bookingCard: {
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  avatar: {
    width: 52,
    height: 52,
  },
});
