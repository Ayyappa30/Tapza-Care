import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nProvider } from '@core/i18n';
import { AppStoreProvider, useAppStore } from '@core/store';
import { ThemeProvider, useTheme } from '@core/theme';
import { configureMedicineNotifications } from '@modules/prescriptions';

function AppNavigator() {
  const theme = useTheme();

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="doctor/[id]" />
        <Stack.Screen name="prescription/[id]" />
        <Stack.Screen name="admin" />
      </Stack>
    </>
  );
}

function StoreBackedProviders() {
  const { config, colorScheme, locale } = useAppStore();

  return (
    <ThemeProvider config={config} colorScheme={colorScheme}>
      <I18nProvider locale={locale}>
        <AppNavigator />
      </I18nProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  useEffect(() => {
    configureMedicineNotifications().catch(() => {
      // Notification channel setup is best-effort on startup
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppStoreProvider>
          <StoreBackedProviders />
        </AppStoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
