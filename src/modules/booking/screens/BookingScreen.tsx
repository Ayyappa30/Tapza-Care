import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { SkeletonBox, StateNotice } from '@shared/components';
import { formatInr, formatTimeFromIso, getUpcomingDates } from '@shared/utils';
import { SlotBottomSheet } from '../components/SlotBottomSheet';
import { useBookingFlow } from '../hooks/useBookingFlow';

interface BookingScreenProps {
  doctorId: string;
  serviceName?: string;
  servicePrice?: number;
}

export function BookingScreen({
  doctorId,
  serviceName,
  servicePrice,
}: BookingScreenProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const dates = useMemo(() => getUpcomingDates(7), []);

  const {
    doctor,
    doctors,
    doctorLoading,
    doctorError,
    selectedDate,
    setSelectedDate,
    selectDoctor,
    slots,
    slotsLoading,
    slotsError,
    selectedSlot,
    sheetPhase,
    activeBooking,
    bookingError,
    reconciling,
    reloadDoctor,
    reloadSlots,
    openSlotSheet,
    closeSlotSheet,
    confirmSelectedSlot,
  } = useBookingFlow(doctorId);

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
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.h2,
            fontWeight: '700',
            flex: 1,
          }}
        >
          {t.bookAppointment}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: insets.bottom + theme.spacing.xxl,
          gap: theme.spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {doctorLoading ? (
          <View style={{ gap: theme.spacing.sm }}>
            <SkeletonBox width="100%" height={124} borderRadius={theme.radius.lg} />
          </View>
        ) : doctorError || !doctor ? (
          <StateNotice
            icon="alert-circle-outline"
            tone="error"
            title={t.errorLoadingTitle}
            subtitle={doctorError ?? 'Doctor unavailable'}
            actionLabel={t.retry}
            onAction={() => void reloadDoctor()}
          />
        ) : (
          <View
            style={[
              styles.doctorCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.lg,
                padding: theme.spacing.md,
                gap: theme.spacing.sm,
              },
            ]}
          >
            <View style={[styles.doctorRow, { gap: theme.spacing.md }]}>
              <Image
                source={{ uri: doctor.photoUrl }}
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
              <View style={{ flex: 1, gap: theme.spacing.xxs }}>
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.h2,
                    fontWeight: '800',
                  }}
                >
                  {doctor.name}
                </Text>
                <Text
                  style={{
                    color: theme.colors.primary,
                    fontSize: theme.typography.body,
                    fontWeight: '600',
                  }}
                >
                  {doctor.specialty}
                </Text>
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: theme.typography.caption,
                  }}
                >
                  {doctor.clinicName}
                </Text>
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: theme.typography.caption,
                  }}
                >
                  {doctor.languages.join(' • ')} • {doctor.experienceYears} yrs exp
                </Text>
              </View>
            </View>

            {serviceName ? (
              <View
                style={[
                  styles.serviceTag,
                  {
                    backgroundColor: theme.colors.surfaceAlt,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.md,
                    padding: theme.spacing.sm,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.caption,
                    fontWeight: '700',
                  }}
                >
                  Package: {serviceName} ({formatInr(servicePrice ?? doctor.feeInr)})
                </Text>
              </View>
            ) : null}
          </View>
        )}

        {doctors.length > 1 ? (
          <View style={{ gap: theme.spacing.xs }}>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.h3,
                fontWeight: '700',
              }}
            >
              {t.selectDoctor}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: theme.spacing.xs }}
            >
              {doctors.map((item) => {
                const isSelected = doctor?.id === item.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${item.name}, ${item.specialty}, ${formatInr(item.feeInr)}`}
                    onPress={() => {
                      if (!isSelected) {
                        void Haptics.selectionAsync();
                        selectDoctor(item.id);
                      }
                    }}
                    style={({ pressed }) => [
                      styles.doctorChip,
                      {
                        minHeight: theme.touchTarget.min,
                        backgroundColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.surface,
                        borderColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.border,
                        borderRadius: theme.radius.md,
                        paddingHorizontal: theme.spacing.sm,
                        paddingVertical: theme.spacing.xs,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Image
                      source={{ uri: item.photoUrl }}
                      style={[
                        styles.chipAvatar,
                        {
                          borderRadius: theme.radius.pill,
                          backgroundColor: theme.colors.surfaceAlt,
                        },
                      ]}
                      contentFit="cover"
                    />
                    <View>
                      <Text
                        numberOfLines={1}
                        style={{
                          color: isSelected
                            ? theme.colors.onPrimary
                            : theme.colors.textPrimary,
                          fontSize: theme.typography.caption,
                          fontWeight: '700',
                        }}
                      >
                        {item.name}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{
                          color: isSelected
                            ? theme.colors.onPrimary
                            : theme.colors.textSecondary,
                          fontSize: theme.typography.micro,
                        }}
                      >
                        {item.specialty} • {formatInr(item.feeInr)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        <View style={{ gap: theme.spacing.sm }}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.h3,
              fontWeight: '700',
            }}
          >
            {t.selectDate}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: theme.spacing.xs }}
          >
            {dates.map((d) => {
              const isSelected = d.isoDate === selectedDate;
              return (
                <Pressable
                  key={d.isoDate}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${d.dayShort} ${d.dayNumber} ${d.monthShort}`}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setSelectedDate(d.isoDate);
                  }}
                  style={({ pressed }) => [
                    styles.datePill,
                    {
                      minWidth: 68,
                      minHeight: theme.touchTarget.min + 18,
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      borderRadius: theme.radius.md,
                      paddingVertical: theme.spacing.xs,
                      paddingHorizontal: theme.spacing.sm,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: isSelected ? theme.colors.onPrimary : theme.colors.textSecondary,
                      fontSize: theme.typography.micro,
                      fontWeight: '700',
                    }}
                  >
                    {d.isToday ? 'TODAY' : d.dayShort.toUpperCase()}
                  </Text>
                  <Text
                    style={{
                      color: isSelected ? theme.colors.onPrimary : theme.colors.textPrimary,
                      fontSize: theme.typography.h2,
                      fontWeight: '800',
                    }}
                  >
                    {d.dayNumber}
                  </Text>
                  <Text
                    style={{
                      color: isSelected ? theme.colors.onPrimary : theme.colors.textSecondary,
                      fontSize: theme.typography.micro,
                    }}
                  >
                    {d.monthShort}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <View>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.h3,
                fontWeight: '700',
              }}
            >
              {t.selectSlot}
            </Text>
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontSize: theme.typography.caption,
              }}
            >
              {t.pickSlotPrompt}
            </Text>
          </View>

          {slotsLoading ? (
            <View style={[styles.slotGrid, { gap: theme.spacing.sm }]}>
              <SkeletonBox width="48%" height={54} borderRadius={theme.radius.md} />
              <SkeletonBox width="48%" height={54} borderRadius={theme.radius.md} />
              <SkeletonBox width="48%" height={54} borderRadius={theme.radius.md} />
              <SkeletonBox width="48%" height={54} borderRadius={theme.radius.md} />
            </View>
          ) : slotsError ? (
            <StateNotice
              icon="cloud-offline-outline"
              tone="error"
              title={t.errorLoadingTitle}
              subtitle={slotsError}
              actionLabel={t.retry}
              onAction={() => void reloadSlots()}
            />
          ) : slots.length === 0 ? (
            <StateNotice
              icon="calendar-outline"
              title={t.noSlotsTitle}
              subtitle={t.noSlotsSubtitle}
            />
          ) : (
            <View style={[styles.slotGrid, { gap: theme.spacing.sm }]}>
              {slots.map((slot) => {
                const disabled = !slot.available;
                return (
                  <Pressable
                    key={slot.id}
                    disabled={disabled}
                    accessibilityRole="button"
                    accessibilityState={{ disabled }}
                    accessibilityLabel={`${formatTimeFromIso(slot.startsAt)}, ${
                      disabled ? t.slotTaken : t.availableSlots
                    }`}
                    onPress={() => {
                      void Haptics.selectionAsync();
                      openSlotSheet(slot);
                    }}
                    style={({ pressed }) => [
                      styles.slotCard,
                      {
                        minHeight: theme.touchTarget.min + 6,
                        backgroundColor: disabled
                          ? theme.colors.surfaceAlt
                          : theme.colors.surface,
                        borderColor: disabled ? theme.colors.border : theme.colors.primary,
                        borderRadius: theme.radius.md,
                        padding: theme.spacing.sm,
                        opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontSize: theme.typography.body,
                        fontWeight: '700',
                      }}
                    >
                      {formatTimeFromIso(slot.startsAt)}
                    </Text>
                    <Text
                      style={{
                        color: disabled ? theme.colors.textSecondary : theme.colors.primary,
                        fontSize: theme.typography.micro,
                        fontWeight: '600',
                      }}
                    >
                      {disabled ? t.slotTaken : 'Tap to book'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <SlotBottomSheet
        visible={Boolean(selectedSlot)}
        doctor={doctor}
        slot={selectedSlot}
        phase={sheetPhase}
        booking={activeBooking}
        errorMessage={bookingError}
        reconciling={reconciling}
        serviceLabel={serviceName}
        servicePrice={servicePrice}
        onConfirm={() => void confirmSelectedSlot()}
        onClose={closeSlotSheet}
      />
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
  doctorCard: {
    borderWidth: 1,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
  },
  doctorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 8,
  },
  chipAvatar: {
    width: 32,
    height: 32,
  },
  serviceTag: {
    borderWidth: 1,
  },
  datePill: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    gap: 2,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  slotCard: {
    width: '48%',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
});
