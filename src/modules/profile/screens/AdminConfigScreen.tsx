import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@core/store';
import { useTheme } from '@core/theme';
import { AccessibleButton } from '@shared/components';
import { LayoutConfig } from '@shared/types';

export function AdminConfigScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { config, applyCustomConfig, resetCustomConfig } = useAppStore();

  const [jsonText, setJsonText] = useState<string>(() =>
    JSON.stringify(config, null, 2)
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const handleApply = async () => {
    setErrors([]);
    setStatusMessage(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Invalid JSON syntax']);
      return;
    }

    const res = await applyCustomConfig(parsed);
    if (!res.ok) {
      setErrors(res.errors);
      return;
    }
    setStatusMessage('Config validated & applied live across Home and Tabs!');
  };

  const handleReverseSections = () => {
    try {
      const parsed = JSON.parse(jsonText) as LayoutConfig;
      const updated: LayoutConfig = {
        ...parsed,
        version: parsed.version + 1,
        sections: [...parsed.sections].reverse(),
      };
      setJsonText(JSON.stringify(updated, null, 2));
      setStatusMessage('Reversed section order in draft — tap Apply Live to commit.');
    } catch {
      setErrors(['Fix JSON syntax before mutating draft.']);
    }
  };

  const handleShiftPrimaryColor = () => {
    try {
      const parsed = JSON.parse(jsonText) as LayoutConfig;
      const nextColor =
        parsed.theme.primary.toUpperCase() === '#1D4ED8' ? '#7C3AED' : '#1D4ED8';
      const updated: LayoutConfig = {
        ...parsed,
        version: parsed.version + 1,
        theme: {
          ...parsed.theme,
          primary: nextColor,
        },
      };
      setJsonText(JSON.stringify(updated, null, 2));
      setStatusMessage(`Draft primary color set to ${nextColor}.`);
    } catch {
      setErrors(['Fix JSON syntax before mutating draft.']);
    }
  };

  const handleReset = async () => {
    await resetCustomConfig();
    setErrors([]);
    setStatusMessage('Restored active preset config.');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + theme.spacing.xs,
            paddingBottom: theme.spacing.sm,
            paddingHorizontal: theme.spacing.md,
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            {
              minWidth: theme.touchTarget.min,
              minHeight: theme.touchTarget.min,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.surfaceAlt,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.colors.textPrimary} />
        </Pressable>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.h2,
            fontWeight: '700',
            flex: 1,
          }}
        >
          Admin Config Editor
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: insets.bottom + theme.spacing.xxl,
          gap: theme.spacing.sm,
        }}
      >
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.caption,
          }}
        >
          Edit the remote LayoutConfig JSON below and apply it live with schema validation.
        </Text>

        <View style={[styles.actionsRow, { gap: theme.spacing.xs }]}>
          <AccessibleButton
            label="Reverse Sections"
            variant="outline"
            style={{ flex: 1 }}
            onPress={handleReverseSections}
          />
          <AccessibleButton
            label="Shift Primary Color"
            variant="outline"
            style={{ flex: 1 }}
            onPress={handleShiftPrimaryColor}
          />
        </View>

        {errors.length > 0 ? (
          <View
            style={[
              styles.alertBox,
              {
                backgroundColor: theme.colors.errorSurface,
                borderColor: theme.colors.error,
                borderRadius: theme.radius.md,
                padding: theme.spacing.sm,
              },
            ]}
          >
            {errors.map((err, i) => (
              <Text
                key={i}
                style={{
                  color: theme.colors.error,
                  fontSize: theme.typography.caption,
                  fontWeight: '600',
                }}
              >
                • {err}
              </Text>
            ))}
          </View>
        ) : null}

        {statusMessage ? (
          <View
            style={[
              styles.alertBox,
              {
                backgroundColor: theme.colors.successSurface,
                borderColor: theme.colors.success,
                borderRadius: theme.radius.md,
                padding: theme.spacing.sm,
              },
            ]}
          >
            <Text
              style={{
                color: theme.colors.success,
                fontSize: theme.typography.caption,
                fontWeight: '700',
              }}
            >
              {statusMessage}
            </Text>
          </View>
        ) : null}

        <TextInput
          multiline
          value={jsonText}
          onChangeText={setJsonText}
          autoCapitalize="none"
          autoCorrect={false}
          textAlignVertical="top"
          style={[
            styles.editor,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
              color: theme.colors.textPrimary,
              fontSize: theme.typography.caption,
              padding: theme.spacing.sm,
            },
          ]}
        />

        <View style={[styles.actionsRow, { gap: theme.spacing.xs }]}>
          <AccessibleButton
            label="Reset Preset"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => void handleReset()}
          />
          <AccessibleButton
            label="Validate & Apply Live"
            style={{ flex: 1 }}
            onPress={() => void handleApply()}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  alertBox: {
    borderWidth: 1,
    gap: 4,
  },
  editor: {
    minHeight: 320,
    borderWidth: 1,
    fontFamily: 'monospace',
  },
});
