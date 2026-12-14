import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@core/theme';
import { AccessibleButton } from './AccessibleButton';

interface StateNoticeProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'neutral' | 'error' | 'warning';
}

export function StateNotice({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  tone = 'neutral',
}: StateNoticeProps) {
  const theme = useTheme();

  const accentColor =
    tone === 'error'
      ? theme.colors.error
      : tone === 'warning'
        ? theme.colors.warning
        : theme.colors.primary;

  const badgeBg =
    tone === 'error'
      ? theme.colors.errorSurface
      : tone === 'warning'
        ? theme.colors.warningSurface
        : theme.colors.surfaceAlt;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.xl,
          gap: theme.spacing.sm,
        },
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: badgeBg,
            borderRadius: theme.radius.pill,
            width: theme.touchTarget.min + 8,
            height: theme.touchTarget.min + 8,
          },
        ]}
      >
        <Ionicons name={icon} size={28} color={accentColor} />
      </View>
      <Text
        style={[
          styles.title,
          { color: theme.colors.textPrimary, fontSize: theme.typography.h2 },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.subtitle,
          { color: theme.colors.textSecondary, fontSize: theme.typography.body },
        ]}
      >
        {subtitle}
      </Text>
      {actionLabel && onAction ? (
        <AccessibleButton
          label={actionLabel}
          onPress={onAction}
          variant="outline"
          style={{ marginTop: theme.spacing.xs }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    lineHeight: 22,
  },
});
