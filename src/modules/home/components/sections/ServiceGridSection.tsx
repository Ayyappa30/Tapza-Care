import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { StateNotice } from '@shared/components';
import { ServiceGridItem } from '@shared/types';
import { formatInr } from '@shared/utils';

interface ServiceGridSectionProps {
  title?: string;
  items: unknown[];
  textColor: string;
  selectedCategory: string;
  onBookService: (item: ServiceGridItem) => void;
}

export function ServiceGridSection({
  title,
  items,
  textColor,
  selectedCategory,
  onBookService,
}: ServiceGridSectionProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const { width } = useWindowDimensions();

  const allServices = items as ServiceGridItem[];
  const filteredServices =
    selectedCategory === 'all'
      ? allServices
      : allServices.filter((s) => !s.category || s.category === selectedCategory);

  const columns = width >= 600 ? 3 : 2;
  const horizontalGap = theme.spacing.sm;
  const cardWidth =
    (width - theme.spacing.md * 2 - horizontalGap * (columns - 1)) / columns;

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

      {filteredServices.length === 0 ? (
        <StateNotice
          icon="apps-outline"
          title={t.noItemsTitle}
          subtitle={t.noItemsSubtitle}
        />
      ) : (
        <View style={[styles.grid, { gap: horizontalGap }]}>
          {filteredServices.map((service) => (
            <Pressable
              key={service.id}
              accessibilityRole="button"
              accessibilityLabel={`${service.name}, ${formatInr(service.priceInr)}`}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onBookService(service);
              }}
              style={({ pressed }) => [
                styles.card,
                {
                  width: cardWidth,
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.lg,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.imageWrap,
                  {
                    backgroundColor: theme.colors.surfaceAlt,
                    borderTopLeftRadius: theme.radius.lg,
                    borderTopRightRadius: theme.radius.lg,
                  },
                ]}
              >
                <Image
                  source={{ uri: service.imageUrl }}
                  style={styles.image}
                  contentFit="cover"
                  transition={200}
                />
                {service.badge ? (
                  <View
                    style={[
                      styles.badge,
                      {
                        top: theme.spacing.xs,
                        left: theme.spacing.xs,
                        backgroundColor: theme.colors.accent,
                        borderRadius: theme.radius.sm,
                        paddingHorizontal: theme.spacing.xs,
                        paddingVertical: theme.spacing.xxs,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: theme.colors.onAccent,
                        fontSize: theme.typography.micro,
                        fontWeight: '700',
                      }}
                    >
                      {service.badge}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View
                style={[
                  styles.body,
                  {
                    padding: theme.spacing.sm,
                    gap: theme.spacing.xxs,
                  },
                ]}
              >
                <Text
                  numberOfLines={2}
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.body,
                    fontWeight: '700',
                  }}
                >
                  {service.name}
                </Text>

                {service.subtitle ? (
                  <Text
                    numberOfLines={1}
                    style={{
                      color: theme.colors.textSecondary,
                      fontSize: theme.typography.caption,
                    }}
                  >
                    {service.subtitle}
                  </Text>
                ) : null}

                <View style={[styles.footer, { marginTop: theme.spacing.xs }]}>
                  <Text
                    style={{
                      color: theme.colors.primary,
                      fontSize: theme.typography.h3,
                      fontWeight: '800',
                    }}
                  >
                    {formatInr(service.priceInr)}
                  </Text>

                  <View
                    style={[
                      styles.addBtn,
                      {
                        minWidth: theme.touchTarget.min,
                        minHeight: theme.touchTarget.min,
                        backgroundColor: theme.colors.surfaceAlt,
                        borderColor: theme.colors.primary,
                        borderRadius: theme.radius.md,
                        paddingHorizontal: theme.spacing.sm,
                      },
                    ]}
                  >
                    <Ionicons name="calendar-outline" size={14} color={theme.colors.primary} />
                    <Text
                      style={{
                        color: theme.colors.primary,
                        fontSize: theme.typography.caption,
                        fontWeight: '700',
                      }}
                    >
                      {t.bookNow}
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageWrap: {
    height: 104,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    gap: 4,
  },
});
