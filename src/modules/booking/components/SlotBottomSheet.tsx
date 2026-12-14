import React, { useEffect } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { AccessibleButton } from '@shared/components';
import { Booking, Doctor, Slot } from '@shared/types';
import { formatHumanDate, formatInr, formatSlotRange } from '@shared/utils';
import { SheetPhase } from '../hooks/useBookingFlow';
import { BookingSuccessAnimation } from './BookingSuccessAnimation';

interface SlotBottomSheetProps {
  visible: boolean;
  doctor: Doctor | null;
  slot: Slot | null;
  phase: SheetPhase;
  booking: Booking | null;
  errorMessage: string | null;
  reconciling: boolean;
  serviceLabel?: string;
  servicePrice?: number;
  onConfirm: () => void;
  onClose: () => void;
}

const SHEET_HIDE_OFFSET = 460;

export function SlotBottomSheet({
  visible,
  doctor,
  slot,
  phase,
  booking,
  errorMessage,
  reconciling,
  serviceLabel,
  servicePrice,
  onConfirm,
  onClose,
}: SlotBottomSheetProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(SHEET_HIDE_OFFSET);

  useEffect(() => {
    if (visible) {
      translateY.set(withSpring(0, { damping: 22, stiffness: 220 }));
    } else {
      translateY.set(SHEET_HIDE_OFFSET);
    }
  }, [translateY, visible]);

  const dismissWithAnimation = () => {
    translateY.set(
      withTiming(SHEET_HIDE_OFFSET, { duration: 200 }, (finished) => {
        if (finished) {
          scheduleOnRN(onClose);
        }
      })
    );
  };

  const pan = usePanGesture({
    onUpdate: (event) => {
      'worklet';
      translateY.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      'worklet';
      if (event.translationY > 110 || event.velocityY > 750) {
        translateY.set(
          withTiming(SHEET_HIDE_OFFSET, { duration: 200 }, (finished) => {
            if (finished) {
              scheduleOnRN(onClose);
            }
          })
        );
      } else {
        translateY.set(withSpring(0, { damping: 20, stiffness: 250 }));
      }
    },
  });

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  if (!visible || !doctor || !slot) {
    return null;
  }

  const displayFee = servicePrice ?? doctor.feeInr;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={dismissWithAnimation}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Close booking sheet"
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim }]}
          onPress={dismissWithAnimation}
        />

        <GestureDetector gesture={pan}>
          <Animated.View
            style={[
              styles.sheet,
              sheetAnimatedStyle,
              {
                backgroundColor: theme.colors.surface,
                borderTopLeftRadius: theme.radius.xl,
                borderTopRightRadius: theme.radius.xl,
                paddingHorizontal: theme.spacing.lg,
                paddingTop: theme.spacing.sm,
                paddingBottom: Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.sm,
                gap: theme.spacing.md,
              },
            ]}
          >
            <View style={styles.handleRow}>
              <View
                style={[
                  styles.handle,
                  {
                    backgroundColor: theme.colors.border,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              />
            </View>

            {phase === 'success' && booking ? (
              <BookingSuccessAnimation
                booking={booking}
                reconciling={reconciling}
                onDone={dismissWithAnimation}
              />
            ) : (
              <>
                <View style={styles.headerRow}>
                  <View style={{ flex: 1, gap: theme.spacing.xxs }}>
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontSize: theme.typography.h1,
                        fontWeight: '800',
                      }}
                    >
                      {phase === 'conflict' ? t.bookingConflictTitle : t.confirmBooking}
                    </Text>
                    <Text
                      style={{
                        color: theme.colors.textSecondary,
                        fontSize: theme.typography.caption,
                      }}
                    >
                      Swipe down to change slot
                    </Text>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close"
                    onPress={dismissWithAnimation}
                    style={[
                      styles.closeBtn,
                      {
                        minWidth: theme.touchTarget.min,
                        minHeight: theme.touchTarget.min,
                      },
                    ]}
                  >
                    <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                  </Pressable>
                </View>

                {phase === 'conflict' && errorMessage ? (
                  <View
                    style={[
                      styles.errorBox,
                      {
                        backgroundColor: theme.colors.errorSurface,
                        borderColor: theme.colors.error,
                        borderRadius: theme.radius.md,
                        padding: theme.spacing.md,
                        gap: theme.spacing.xs,
                      },
                    ]}
                  >
                    <Ionicons name="alert-circle-outline" size={22} color={theme.colors.error} />
                    <Text
                      style={{
                        color: theme.colors.error,
                        fontSize: theme.typography.body,
                        fontWeight: '600',
                        flex: 1,
                      }}
                    >
                      {errorMessage}
                    </Text>
                  </View>
                ) : null}

                <View
                  style={[
                    styles.summaryCard,
                    {
                      backgroundColor: theme.colors.surfaceAlt,
                      borderColor: theme.colors.border,
                      borderRadius: theme.radius.lg,
                      padding: theme.spacing.md,
                      gap: theme.spacing.xs,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: theme.colors.textPrimary,
                      fontSize: theme.typography.h2,
                      fontWeight: '700',
                    }}
                  >
                    {doctor.name}
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.primary,
                      fontSize: theme.typography.caption,
                      fontWeight: '600',
                    }}
                  >
                    {serviceLabel ? `${serviceLabel} • ${doctor.specialty}` : doctor.specialty}
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.textSecondary,
                      fontSize: theme.typography.caption,
                    }}
                  >
                    {doctor.clinicName}
                  </Text>

                  <View
                    style={[
                      styles.metaDivider,
                      {
                        borderTopColor: theme.colors.border,
                        marginTop: theme.spacing.xs,
                        paddingTop: theme.spacing.xs,
                      },
                    ]}
                  >
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={16} color={theme.colors.primary} />
                      <Text
                        style={{
                          color: theme.colors.textPrimary,
                          fontSize: theme.typography.body,
                          fontWeight: '700',
                        }}
                      >
                        {formatHumanDate(slot.startsAt)}
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={16} color={theme.colors.primary} />
                      <Text
                        style={{
                          color: theme.colors.textPrimary,
                          fontSize: theme.typography.body,
                          fontWeight: '700',
                        }}
                      >
                        {formatSlotRange(slot.startsAt, slot.endsAt)}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.feeRow}>
                  <Text
                    style={{
                      color: theme.colors.textSecondary,
                      fontSize: theme.typography.body,
                    }}
                  >
                    Clinic Consultation Fee
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.textPrimary,
                      fontSize: theme.typography.h1,
                      fontWeight: '800',
                    }}
                  >
                    {formatInr(displayFee)}
                  </Text>
                </View>

                {phase === 'conflict' ? (
                  <AccessibleButton
                    label="Pick Another Slot"
                    variant="outline"
                    onPress={dismissWithAnimation}
                  />
                ) : (
                  <AccessibleButton
                    testID="confirm-booking-btn"
                    label={t.confirmBooking}
                    onPress={onConfirm}
                  />
                )}
              </>
            )}
          </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
  },
  handleRow: {
    alignItems: 'center',
  },
  handle: {
    width: 44,
    height: 5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  summaryCard: {
    borderWidth: 1,
  },
  metaDivider: {
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  feeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
