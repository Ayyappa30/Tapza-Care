import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@core/theme';
import { QuickActionItem, TabScreen } from '@shared/types';
import { resolveIconName } from '@shared/utils';

interface QuickActionsSectionProps {
  title?: string;
  items: unknown[];
  textColor: string;
  onNavigateTab: (screen: TabScreen) => void;
  onBookDoctor: (doctorId: string) => void;
}

export function QuickActionsSection({
  title,
  items,
  textColor,
  onNavigateTab,
  onBookDoctor,
}: QuickActionsSectionProps) {
  const theme = useTheme();
  const actions = items as QuickActionItem[];
  if (actions.length === 0) return null;

  return (
    <View style={{ gap: theme.spacing.sm }}>
      {title ? (
        <Text
          style={[
            styles.title,
            { color: textColor, fontSize: theme.typography.h2 },
          ]}
        >
          {title}
        </Text>
      ) : null}

      <View style={[styles.row, { gap: theme.spacing.xs }]}>
        {actions.map((action) => (
          <Pressable
            key={action.id}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (action.route === 'book_now') {
                onBookDoctor(action.doctorId ?? 'doc-1');
              } else {
                onNavigateTab(action.route);
              }
            }}
            style={({ pressed }) => [
              styles.tile,
              {
                minHeight: theme.touchTarget.min + 24,
                backgroundColor: theme.colors.surfaceAlt,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.md,
                paddingVertical: theme.spacing.sm,
                paddingHorizontal: theme.spacing.xs,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.radius.pill,
                  width: theme.touchTarget.min - 4,
                  height: theme.touchTarget.min - 4,
                },
              ]}
            >
              <Ionicons
                name={resolveIconName(action.icon)}
                size={22}
                color={theme.colors.primary}
              />
            </View>
            <Text
              numberOfLines={1}
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.caption,
                fontWeight: '600',
                textAlign: 'center',
                marginTop: theme.spacing.xs,
              }}
            >
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
