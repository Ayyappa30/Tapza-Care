import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { DoctorCarouselItem } from '@shared/types';
import { formatInr } from '@shared/utils';

interface DoctorCarouselSectionProps {
  title?: string;
  items: unknown[];
  textColor: string;
  onSelectDoctor: (doctorId: string) => void;
}

export function DoctorCarouselSection({
  title,
  items,
  textColor,
  onSelectDoctor,
}: DoctorCarouselSectionProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const doctors = items as DoctorCarouselItem[];
  if (doctors.length === 0) return null;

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
        contentContainerStyle={{ gap: theme.spacing.sm }}
      >
        {doctors.map((doc) => (
          <Pressable
            key={doc.id}
            accessibilityRole="button"
            accessibilityLabel={`${doc.name}, ${doc.specialty}, ${formatInr(doc.feeInr)}`}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelectDoctor(doc.doctorId);
            }}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.lg,
                padding: theme.spacing.md,
                gap: theme.spacing.sm,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={[styles.headerRow, { gap: theme.spacing.sm }]}>
              <View
                style={[
                  styles.avatarWrap,
                  {
                    backgroundColor: theme.colors.surfaceAlt,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <Image
                  source={{ uri: doc.photoUrl }}
                  style={[styles.avatar, { borderRadius: theme.radius.pill }]}
                  contentFit="cover"
                  transition={200}
                />
              </View>

              <View style={{ flex: 1, gap: theme.spacing.xxs }}>
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.h3,
                    fontWeight: '700',
                  }}
                >
                  {doc.name}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.colors.primary,
                    fontSize: theme.typography.caption,
                    fontWeight: '600',
                  }}
                >
                  {doc.specialty}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: theme.typography.micro,
                  }}
                >
                  {doc.clinicName}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.slotBar,
                {
                  backgroundColor: theme.colors.surfaceAlt,
                  borderRadius: theme.radius.sm,
                  paddingHorizontal: theme.spacing.sm,
                  paddingVertical: theme.spacing.xs,
                },
              ]}
            >
              <Ionicons name="time-outline" size={15} color={theme.colors.primary} />
              <Text
                numberOfLines={1}
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.caption,
                  fontWeight: '600',
                  flex: 1,
                }}
              >
                {t.availableToday}: {doc.nextSlotLabel}
              </Text>
            </View>

            <View style={styles.footerRow}>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.h3,
                  fontWeight: '800',
                }}
              >
                {formatInr(doc.feeInr)}
              </Text>
              <View
                style={[
                  styles.bookPill,
                  {
                    minHeight: theme.touchTarget.min,
                    backgroundColor: theme.colors.primary,
                    borderRadius: theme.radius.md,
                    paddingHorizontal: theme.spacing.md,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.colors.onPrimary,
                    fontSize: theme.typography.caption,
                    fontWeight: '700',
                  }}
                >
                  {t.bookNow}
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontWeight: '700',
  },
  card: {
    width: 268,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    width: 56,
    height: 56,
    overflow: 'hidden',
  },
  avatar: {
    width: 56,
    height: 56,
  },
  slotBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookPill: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
