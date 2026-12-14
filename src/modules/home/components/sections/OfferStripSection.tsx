import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@core/theme';
import { OfferStripItem } from '@shared/types';
import { hexWithAlpha, resolveIconName } from '@shared/utils';

interface OfferStripSectionProps {
  items: unknown[];
  textColor: string;
  onPressOffer: (doctorId: string) => void;
}

export function OfferStripSection({
  items,
  textColor,
  onPressOffer,
}: OfferStripSectionProps) {
  const theme = useTheme();
  const offer = items[0] as OfferStripItem | undefined;
  if (!offer) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={offer.message}
      onPress={() => {
        void Haptics.selectionAsync();
        onPressOffer(offer.doctorId ?? 'doc-1');
      }}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: theme.touchTarget.min,
          gap: theme.spacing.sm,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: hexWithAlpha(textColor, 0.14),
            borderRadius: theme.radius.pill,
            padding: theme.spacing.xs,
          },
        ]}
      >
        <Ionicons
          name={resolveIconName(offer.icon ?? 'gift')}
          size={18}
          color={textColor}
        />
      </View>

      <View style={{ flex: 1, gap: theme.spacing.xxs }}>
        {offer.tag ? (
          <Text
            style={{
              color: textColor,
              fontSize: theme.typography.micro,
              fontWeight: '800',
              letterSpacing: 0.6,
            }}
          >
            {offer.tag}
          </Text>
        ) : null}
        <Text
          style={{
            color: textColor,
            fontSize: theme.typography.body,
            fontWeight: '600',
            lineHeight: theme.typography.body + 4,
          }}
        >
          {offer.message}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color={textColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
