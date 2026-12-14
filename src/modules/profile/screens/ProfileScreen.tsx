import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import * as ExpoLinking from 'expo-linking';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@core/store';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { AccessibleButton } from '@shared/components';
import { ConfigPresetId, SupportedLocale } from '@shared/types';

const LATENCY_OPTIONS = [0, 400, 1500, 3000] as const;

const LANGUAGE_OPTIONS: { code: SupportedLocale; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिन्दी' },
];

export function ProfileScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const {
    config,
    configSource,
    presetId,
    colorScheme,
    locale,
    chaos,
    switchPreset,
    toggleColorScheme,
    setLocale,
    updateChaos,
  } = useAppStore();

  const [deepLinkPreview, setDeepLinkPreview] = useState<string | null>(null);

  const handlePreset = (next: ConfigPresetId) => {
    void Haptics.selectionAsync();
    void switchPreset(next);
  };

  const handleOpenDeepLink = async (routePath: '/doctor/doc-2' | '/prescription/rx-1') => {
    const url = ExpoLinking.createURL(routePath);
    setDeepLinkPreview(url);
    try {
      const supported = await ExpoLinking.canOpenURL(url);
      if (supported) {
        await ExpoLinking.openURL(url);
        return;
      }
    } catch {
      // Fall back to direct Expo Router navigation if OS scheme is not registered
    }
    router.push(routePath);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + theme.spacing.sm,
            paddingBottom: theme.spacing.md,
            paddingHorizontal: theme.spacing.md,
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.h1,
            fontWeight: '800',
          }}
        >
          {t.profileTitle}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: theme.spacing.xxl,
          gap: theme.spacing.md,
        }}
      >
        {/* Family Profile Summary Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <View style={[styles.row, { gap: theme.spacing.sm }]}>
            <View
              style={[
                styles.avatarCircle,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <Ionicons name="people" size={24} color={theme.colors.onPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.h3,
                  fontWeight: '800',
                }}
              >
                Ramesh & Lakshmi Family
              </Text>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.caption,
                }}
              >
                Jubilee Hills, Hyderabad • 3 family members linked
              </Text>
            </View>
          </View>
        </View>

        {/* Remote Config & Theme Switcher */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.h3,
                fontWeight: '700',
              }}
            >
              {t.themeSectionTitle}
            </Text>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.micro,
                fontWeight: '700',
              }}
            >
              v{config.version} • {configSource}
            </Text>
          </View>

          <View style={[styles.segmentedRow, { gap: theme.spacing.xs }]}>
            {(['normal', 'festival'] as ConfigPresetId[]).map((id) => {
              const selected = presetId === id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => handlePreset(id)}
                  style={[
                    styles.segmentBtn,
                    {
                      minHeight: theme.touchTarget.min,
                      backgroundColor: selected
                        ? theme.colors.primary
                        : theme.colors.surfaceAlt,
                      borderColor: selected ? theme.colors.primary : theme.colors.border,
                      borderRadius: theme.radius.md,
                      paddingHorizontal: theme.spacing.sm,
                    },
                  ]}
                >
                  <Ionicons
                    name={id === 'festival' ? 'sparkles-outline' : 'sunny-outline'}
                    size={16}
                    color={selected ? theme.colors.onPrimary : theme.colors.textPrimary}
                  />
                  <Text
                    style={{
                      color: selected ? theme.colors.onPrimary : theme.colors.textPrimary,
                      fontSize: theme.typography.caption,
                      fontWeight: '700',
                    }}
                  >
                    {id === 'festival' ? t.festivalDay : t.normalDay}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.switchRow, { minHeight: theme.touchTarget.min }]}>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.body,
                fontWeight: '600',
                flex: 1,
              }}
            >
              {t.darkMode}
            </Text>
            <Switch
              value={colorScheme === 'dark'}
              onValueChange={() => {
                void Haptics.selectionAsync();
                toggleColorScheme();
              }}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.primary,
              }}
              thumbColor={theme.colors.surface}
            />
          </View>
        </View>

        {/* Language Toggle (EN / TE / HI) */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.h3,
              fontWeight: '700',
            }}
          >
            {t.languageSectionTitle}
          </Text>

          <View style={[styles.segmentedRow, { gap: theme.spacing.xs }]}>
            {LANGUAGE_OPTIONS.map((lang) => {
              const selected = locale === lang.code;
              return (
                <Pressable
                  key={lang.code}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setLocale(lang.code);
                  }}
                  style={[
                    styles.segmentBtn,
                    {
                      minHeight: theme.touchTarget.min,
                      backgroundColor: selected
                        ? theme.colors.primary
                        : theme.colors.surfaceAlt,
                      borderColor: selected ? theme.colors.primary : theme.colors.border,
                      borderRadius: theme.radius.md,
                      paddingHorizontal: theme.spacing.xs,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selected ? theme.colors.onPrimary : theme.colors.textPrimary,
                      fontSize: theme.typography.caption,
                      fontWeight: '700',
                    }}
                  >
                    {lang.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Network Chaos & Resilience Controls */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.h3,
              fontWeight: '700',
            }}
          >
            {t.chaosSectionTitle}
          </Text>

          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: theme.typography.caption,
            }}
          >
            {t.latencyLabel}
          </Text>

          <View style={[styles.segmentedRow, { gap: theme.spacing.xs }]}>
            {LATENCY_OPTIONS.map((ms) => {
              const selected = chaos.latencyMs === ms;
              return (
                <Pressable
                  key={ms}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    updateChaos({ latencyMs: ms });
                  }}
                  style={[
                    styles.segmentBtn,
                    {
                      minHeight: theme.touchTarget.min,
                      backgroundColor: selected
                        ? theme.colors.primary
                        : theme.colors.surfaceAlt,
                      borderColor: selected ? theme.colors.primary : theme.colors.border,
                      borderRadius: theme.radius.md,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selected ? theme.colors.onPrimary : theme.colors.textPrimary,
                      fontSize: theme.typography.caption,
                      fontWeight: '700',
                    }}
                  >
                    {ms}ms
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ChaosSwitchRow
            label={t.simulateFailureLabel}
            value={chaos.simulateFailure}
            onToggle={(v) => updateChaos({ simulateFailure: v })}
          />
          <ChaosSwitchRow
            label={t.simulateOfflineLabel}
            value={chaos.simulateOffline}
            onToggle={(v) => updateChaos({ simulateOffline: v })}
          />
          <ChaosSwitchRow
            label={t.simulateEmptyLabel}
            value={chaos.simulateEmptyData}
            onToggle={(v) => updateChaos({ simulateEmptyData: v })}
          />
          <ChaosSwitchRow
            label={t.forceConflictLabel}
            value={chaos.forceNextBookingConflict}
            onToggle={(v) => updateChaos({ forceNextBookingConflict: v })}
          />
        </View>

        {/* Bonus: Live Config Admin & Deep Links */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.h3,
              fontWeight: '700',
            }}
          >
            {t.liveConfigEditor}
          </Text>

          <AccessibleButton
            label={t.openConfigEditor}
            variant="outline"
            onPress={() => router.push('/admin')}
          />

          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: theme.typography.caption,
              marginTop: theme.spacing.xs,
            }}
          >
            {t.deepLinksDemo}
          </Text>

          <View style={[styles.segmentedRow, { gap: theme.spacing.xs }]}>
            <AccessibleButton
              label="Deep Link: Doctor"
              variant="secondary"
              style={{ flex: 1 }}
              onPress={() => void handleOpenDeepLink('/doctor/doc-2')}
            />
            <AccessibleButton
              label="Deep Link: Rx"
              variant="secondary"
              style={{ flex: 1 }}
              onPress={() => void handleOpenDeepLink('/prescription/rx-1')}
            />
          </View>

          {deepLinkPreview ? (
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontSize: theme.typography.micro,
              }}
            >
              Resolved URI: {deepLinkPreview}
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

function ChaosSwitchRow({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: (next: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.switchRow, { minHeight: theme.touchTarget.min }]}>
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.body,
          flex: 1,
        }}
      >
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={(next) => {
          void Haptics.selectionAsync();
          onToggle(next);
        }}
        trackColor={{
          false: theme.colors.border,
          true: theme.colors.accent,
        }}
        thumbColor={theme.colors.surface}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
  },
  card: {
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});
