import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@core/theme';
import { SectionBackground } from '@shared/types';
import {
  getRelativeLuminance,
  mixHexColors,
  parseGradientStops,
  pickReadableTextColor,
} from '@shared/utils';

interface SectionBandProps {
  background: SectionBackground;
  isVisible: boolean;
  children: (textColor: string) => React.ReactNode;
}

export function SectionBand({ background, isVisible, children }: SectionBandProps) {
  const theme = useTheme();
  const progress = useSharedValue(isVisible ? 1 : 0);

  useEffect(() => {
    if (isVisible) {
      progress.value = withTiming(1, {
        duration: 420,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [isVisible, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 16 }],
  }));

  const resolveBandColor = (hex: string): string => {
    if (!theme.isDark) return hex;
    const lum = getRelativeLuminance(hex);
    return lum > 0.35 ? mixHexColors(theme.colors.surface, hex, 0.16) : hex;
  };

  if (background.kind === 'gradient') {
    const rawStops = parseGradientStops(background.value, [
      theme.colors.surface,
      theme.colors.background,
    ]);
    const stops = rawStops.map(resolveBandColor) as [string, string, ...string[]];
    const readableText = pickReadableTextColor(
      stops[0],
      theme.colors.onPrimary,
      theme.colors.textPrimary
    );

    return (
      <Animated.View style={animatedStyle}>
        <LinearGradient
          colors={stops}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.band,
            { paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.lg },
          ]}
        >
          {children(readableText)}
        </LinearGradient>
      </Animated.View>
    );
  }

  if (background.kind === 'image') {
    return (
      <Animated.View style={animatedStyle}>
        <View style={[styles.band, styles.imageWrapper]}>
          <Image
            source={{ uri: background.value }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={250}
          />
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: theme.colors.scrim },
            ]}
          />
          <View
            style={{
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.lg,
            }}
          >
            {children(theme.colors.onPrimary)}
          </View>
        </View>
      </Animated.View>
    );
  }

  const resolvedColor = resolveBandColor(background.value);
  const readableText = pickReadableTextColor(
    resolvedColor,
    theme.colors.onPrimary,
    theme.colors.textPrimary
  );

  return (
    <Animated.View style={animatedStyle}>
      <View
        style={[
          styles.band,
          {
            backgroundColor: resolvedColor,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.lg,
          },
        ]}
      >
        {children(readableText)}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  band: {
    width: '100%',
  },
  imageWrapper: {
    overflow: 'hidden',
    position: 'relative',
  },
});
