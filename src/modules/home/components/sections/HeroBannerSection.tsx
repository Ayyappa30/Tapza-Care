import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { AccessibleButton } from '@shared/components';
import { HeroBannerItem } from '@shared/types';
import { hexWithAlpha } from '@shared/utils';

interface HeroBannerSectionProps {
  items: unknown[];
  textColor: string;
  scrollY: SharedValue<number>;
  onBookDoctor: (doctorId: string) => void;
}

function getTimeGreeting(morning: string, afternoon: string, evening: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return morning;
  if (hour < 17) return afternoon;
  return evening;
}

export function HeroBannerSection({
  items,
  textColor,
  scrollY,
  onBookDoctor,
}: HeroBannerSectionProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const first = items[0] as HeroBannerItem | undefined;

  const parallaxStyle = useAnimatedStyle(() => {
    const translateY = interpolate(scrollY.value, [0, 180], [0, -18], Extrapolation.CLAMP);
    const scale = interpolate(scrollY.value, [-80, 0, 180], [1.04, 1, 0.97], Extrapolation.CLAMP);
    return {
      transform: [{ translateY }, { scale }],
    };
  });

  if (!first) return null;

  const greetingText =
    theme.festival?.greeting ??
    getTimeGreeting(t.greetingMorning, t.greetingAfternoon, t.greetingEvening);

  return (
    <Animated.View style={[styles.container, parallaxStyle, { gap: theme.spacing.sm }]}>
      {first.badge ? (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: hexWithAlpha(textColor, 0.16),
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.spacing.sm,
              paddingVertical: theme.spacing.xxs + 2,
            },
          ]}
        >
          <Text
            style={{
              color: textColor,
              fontSize: theme.typography.micro,
              fontWeight: '700',
              letterSpacing: 0.4,
            }}
          >
            {first.badge}
          </Text>
        </View>
      ) : null}

      <Text
        style={{
          color: hexWithAlpha(textColor, 0.9),
          fontSize: theme.typography.body,
          fontWeight: '600',
        }}
      >
        {greetingText}
      </Text>

      <Text
        style={{
          color: textColor,
          fontSize: theme.typography.hero,
          fontWeight: '800',
          lineHeight: theme.typography.hero + 6,
        }}
      >
        {first.headline}
      </Text>

      <Text
        style={{
          color: hexWithAlpha(textColor, 0.88),
          fontSize: theme.typography.body,
          lineHeight: theme.typography.body + 6,
        }}
      >
        {first.subtitle}
      </Text>

      {first.ctaLabel ? (
        <View style={{ marginTop: theme.spacing.xs, alignSelf: 'flex-start' }}>
          <AccessibleButton
            label={first.ctaLabel}
            variant="secondary"
            onPress={() => onBookDoctor(first.ctaDoctorId ?? 'doc-1')}
          />
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  badge: {
    alignSelf: 'flex-start',
  },
});
