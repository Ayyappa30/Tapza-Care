import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { ConfigPresetId } from '@shared/types';
import { triggerSelectionHaptic } from '@shared/utils';

interface CollapsibleHeaderProps {
  scrollY: SharedValue<number>;
  presetId: ConfigPresetId;
  onSwitchPreset: (preset: ConfigPresetId) => void;
  configSource: 'network' | 'cache' | 'fallback';
  configError: string | null;
  onRetryConfig: () => void;
  simulateOffline: boolean;
}

export function CollapsibleHeader({
  scrollY,
  presetId,
  onSwitchPreset,
  configSource,
  configError,
  onRetryConfig,
  simulateOffline,
}: CollapsibleHeaderProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  const subtitleAnimStyle = useAnimatedStyle(() => {
    const height = interpolate(scrollY.value, [0, 70], [22, 0], Extrapolation.CLAMP);
    const opacity = interpolate(scrollY.value, [0, 45], [1, 0], Extrapolation.CLAMP);
    return {
      height,
      opacity,
      overflow: 'hidden' as const,
    };
  });

  const handleTogglePreset = () => {
    triggerSelectionHaptic();
    onSwitchPreset(presetId === 'normal' ? 'festival' : 'normal');
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: insets.top + theme.spacing.xs,
          paddingBottom: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.brandBlock}>
          <View style={styles.titleRow}>
            <View
              style={[
                styles.logoBadge,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.radius.sm,
                  padding: theme.spacing.xxs + 2,
                },
              ]}
            >
              <Ionicons name="medical" size={16} color={theme.colors.onPrimary} />
            </View>
            <Text
              style={[
                styles.brandTitle,
                {
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.h2,
                },
              ]}
            >
              {t.appName}
            </Text>
          </View>
          <Animated.View style={subtitleAnimStyle}>
            <Text
              numberOfLines={1}
              style={{
                color: theme.colors.textSecondary,
                fontSize: theme.typography.caption,
              }}
            >
              {theme.festival ? theme.festival.name : 'Hyderabad & Vijayawada Clinics'}
            </Text>
          </Animated.View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Switch theme config, current ${presetId}`}
          onPress={handleTogglePreset}
          style={({ pressed }) => [
            styles.presetPill,
            {
              minHeight: theme.touchTarget.min,
              backgroundColor:
                presetId === 'festival' ? theme.colors.accent : theme.colors.surfaceAlt,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.spacing.sm,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Ionicons
            name={presetId === 'festival' ? 'sparkles' : 'sunny-outline'}
            size={15}
            color={presetId === 'festival' ? theme.colors.onAccent : theme.colors.primary}
          />
          <Text
            style={[
              styles.presetText,
              {
                color: presetId === 'festival' ? theme.colors.onAccent : theme.colors.primary,
                fontSize: theme.typography.caption,
              },
            ]}
          >
            {presetId === 'festival' ? t.festivalDay : t.normalDay}
          </Text>
        </Pressable>
      </View>

      {simulateOffline || configError || configSource !== 'network' ? (
        <View
          style={[
            styles.statusStrip,
            {
              marginTop: theme.spacing.xs,
              backgroundColor: theme.colors.warningSurface,
              borderRadius: theme.radius.sm,
              paddingHorizontal: theme.spacing.sm,
              paddingVertical: theme.spacing.xs,
            },
          ]}
        >
          <Ionicons
            name={simulateOffline ? 'cloud-offline-outline' : 'warning-outline'}
            size={16}
            color={theme.colors.warning}
          />
          <Text
            style={[
              styles.statusText,
              {
                color: theme.colors.textPrimary,
                fontSize: theme.typography.caption,
              },
            ]}
            numberOfLines={2}
          >
            {simulateOffline ? t.offlineModeBadge : t.cachedBannerTitle}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.retry}
            onPress={onRetryConfig}
            style={[
              styles.retryBtn,
              {
                minHeight: theme.touchTarget.min,
                paddingHorizontal: theme.spacing.xs,
              },
            ]}
          >
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.caption,
                fontWeight: '700',
              }}
            >
              {t.retry}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: 1,
    zIndex: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandBlock: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontWeight: '800',
  },
  presetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
  presetText: {
    fontWeight: '700',
  },
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    flex: 1,
    fontWeight: '500',
  },
  retryBtn: {
    justifyContent: 'center',
  },
});
