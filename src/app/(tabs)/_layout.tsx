import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Href } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, TabTriggerSlotProps } from 'expo-router/ui';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@core/store';
import { useTheme } from '@core/theme';
import { TabScreen } from '@shared/types';
import { resolveIconName } from '@shared/utils';

const SCREEN_TO_HREF: Record<TabScreen, Href> = {
  home: '/(tabs)',
  bookings: '/(tabs)/bookings',
  prescriptions: '/(tabs)/prescriptions',
  profile: '/(tabs)/profile',
};

interface ConfigTabButtonProps extends Omit<TabTriggerSlotProps, 'ref'> {
  label: string;
  icon: string;
}

function ConfigTabButton({
  label,
  icon,
  isFocused,
  onPress,
  ...rest
}: ConfigTabButtonProps) {
  const theme = useTheme();
  const color = isFocused ? theme.colors.primary : theme.colors.textSecondary;

  return (
    <Pressable
      {...rest}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      accessibilityLabel={label}
      onPress={(e) => {
        void Haptics.selectionAsync();
        onPress?.(e);
      }}
      style={[
        styles.tabButton,
        {
          minHeight: theme.touchTarget.min,
          paddingVertical: theme.spacing.xs,
        },
      ]}
    >
      <View
        style={[
          styles.iconBadge,
          {
            backgroundColor: isFocused ? theme.colors.surfaceAlt : 'transparent',
            borderRadius: theme.radius.pill,
            paddingHorizontal: theme.spacing.sm,
            paddingVertical: theme.spacing.xxs,
          },
        ]}
      >
        <Ionicons name={resolveIconName(icon)} size={21} color={color} />
      </View>
      <Text
        numberOfLines={1}
        style={{
          color,
          fontSize: theme.typography.micro,
          fontWeight: isFocused ? '700' : '500',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function ConfigTabsLayout() {
  const { config } = useAppStore();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <TabSlot />
      <TabList
        style={[
          styles.tabBar,
          {
            backgroundColor: theme.colors.tabBarBg,
            borderTopColor: theme.colors.border,
            paddingBottom: Math.max(insets.bottom, theme.spacing.xs),
            paddingTop: theme.spacing.xxs,
            paddingHorizontal: theme.spacing.xs,
          },
        ]}
      >
        {config.tabs.map((tab) => (
          <TabTrigger
            key={tab.id}
            name={tab.screen}
            href={SCREEN_TO_HREF[tab.screen]}
            asChild
          >
            <ConfigTabButton label={tab.label} icon={tab.icon} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
