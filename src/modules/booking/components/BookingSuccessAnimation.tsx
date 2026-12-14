import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { AccessibleButton } from '@shared/components';
import { Booking } from '@shared/types';
import { formatHumanDate, formatInr, formatSlotRange } from '@shared/utils';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const CIRCLE_RADIUS = 38;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;
const CHECK_LENGTH = 52;

interface BookingSuccessAnimationProps {
  booking: Booking;
  reconciling: boolean;
  onDone: () => void;
}

export function BookingSuccessAnimation({
  booking,
  reconciling,
  onDone,
}: BookingSuccessAnimationProps) {
  const theme = useTheme();
  const { t } = useI18n();

  const scale = useSharedValue(0.6);
  const circleProgress = useSharedValue(0);
  const checkProgress = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 180 });
    circleProgress.value = withTiming(1, {
      duration: 480,
      easing: Easing.out(Easing.cubic),
    });
    checkProgress.value = withDelay(
      260,
      withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) })
    );
  }, [checkProgress, circleProgress, scale]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const circleProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCLE_CIRCUMFERENCE * (1 - circleProgress.value),
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - checkProgress.value),
  }));

  const isQueued = booking.status === 'pending_sync';
  const accentColor = isQueued ? theme.colors.warning : theme.colors.success;

  return (
    <View style={[styles.container, { gap: theme.spacing.md }]}>
      <Animated.View style={[styles.svgWrap, badgeStyle]}>
        <Svg width={92} height={92} viewBox="0 0 92 92">
          <Circle
            cx={46}
            cy={46}
            r={CIRCLE_RADIUS}
            stroke={isQueued ? theme.colors.warningSurface : theme.colors.successSurface}
            strokeWidth={6}
            fill={isQueued ? theme.colors.warningSurface : theme.colors.successSurface}
          />
          <AnimatedCircle
            cx={46}
            cy={46}
            r={CIRCLE_RADIUS}
            stroke={accentColor}
            strokeWidth={5}
            fill="none"
            strokeDasharray={CIRCLE_CIRCUMFERENCE}
            animatedProps={circleProps}
            strokeLinecap="round"
            rotation={-90}
            origin="46, 46"
          />
          <AnimatedPath
            d="M30 47 L41 58 L63 35"
            stroke={accentColor}
            strokeWidth={5}
            fill="none"
            strokeDasharray={CHECK_LENGTH}
            animatedProps={checkProps}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>

      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.h1,
          fontWeight: '800',
          textAlign: 'center',
        }}
      >
        {isQueued ? t.bookingQueuedTitle : t.bookingConfirmedTitle}
      </Text>

      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: theme.typography.body,
          textAlign: 'center',
          lineHeight: 22,
        }}
      >
        {isQueued ? t.bookingQueuedSubtitle : t.bookingConfirmedSubtitle}
      </Text>

      <View
        style={[
          styles.receipt,
          {
            backgroundColor: theme.colors.surfaceAlt,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
            gap: theme.spacing.xs,
          },
        ]}
      >
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.h3,
            fontWeight: '700',
          }}
        >
          {booking.doctorName}
        </Text>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.caption,
          }}
        >
          {booking.clinicName}
        </Text>
        <View style={styles.receiptRow}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.body,
              fontWeight: '600',
            }}
          >
            {formatHumanDate(booking.startsAt)} •{' '}
            {formatSlotRange(booking.startsAt, booking.endsAt)}
          </Text>
          <Text
            style={{
              color: theme.colors.primary,
              fontSize: theme.typography.h3,
              fontWeight: '800',
            }}
          >
            {formatInr(booking.feeInr)}
          </Text>
        </View>
        {reconciling ? (
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: theme.typography.micro,
            }}
          >
            Syncing with clinic desk...
          </Text>
        ) : null}
      </View>

      <AccessibleButton label="Done" onPress={onDone} style={{ width: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
  svgWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  receipt: {
    width: '100%',
    borderWidth: 1,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
});
