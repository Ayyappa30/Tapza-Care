import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@core/theme';
import { CategoryChipItem } from '@shared/types';
import { resolveIconName } from '@shared/utils';

interface CategoryChipsSectionProps {
  title?: string;
  items: unknown[];
  textColor: string;
  selectedCategory: string;
  onSelectCategory: (filterKey: string) => void;
}

export function CategoryChipsSection({
  title,
  items,
  textColor,
  selectedCategory,
  onSelectCategory,
}: CategoryChipsSectionProps) {
  const theme = useTheme();
  const chips = items as CategoryChipItem[];
  if (chips.length === 0) return null;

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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing.xs }}
      >
        {chips.map((chip) => {
          const isSelected = selectedCategory === chip.filterKey;
          const bg = isSelected ? theme.colors.primary : theme.colors.surface;
          const fg = isSelected ? theme.colors.onPrimary : theme.colors.textPrimary;

          return (
            <Pressable
              key={chip.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={chip.label}
              onPress={() => {
                void Haptics.selectionAsync();
                onSelectCategory(chip.filterKey);
              }}
              style={({ pressed }) => [
                styles.chip,
                {
                  minHeight: theme.touchTarget.min,
                  backgroundColor: bg,
                  borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                  borderRadius: theme.radius.pill,
                  paddingHorizontal: theme.spacing.md,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Ionicons name={resolveIconName(chip.icon)} size={18} color={fg} />
              <Text
                style={{
                  color: fg,
                  fontSize: theme.typography.body,
                  fontWeight: isSelected ? '700' : '600',
                }}
              >
                {chip.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontWeight: '700',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
  },
});
