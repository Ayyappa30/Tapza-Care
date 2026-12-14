import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { useAppStore } from '@core/store';
import { useTheme } from '@core/theme';
import { useI18n } from '@core/i18n';
import { StateNotice } from '@shared/components';
import { LayoutSection, ServiceGridItem, TabScreen } from '@shared/types';
import { CollapsibleHeader } from '../components/CollapsibleHeader';
import { HomeSkeleton } from '../components/HomeSkeleton';
import { SectionRenderer } from '../components/sections/SectionRenderer';

const TAB_ROUTES: Record<TabScreen, '/(tabs)' | '/(tabs)/bookings' | '/(tabs)/prescriptions' | '/(tabs)/profile'> = {
  home: '/(tabs)',
  bookings: '/(tabs)/bookings',
  prescriptions: '/(tabs)/prescriptions',
  profile: '/(tabs)/profile',
};

const VIEWABILITY_CONFIG = {
  itemVisiblePercentThreshold: 12,
};

export function HomeScreen() {
  const {
    config,
    configLoading,
    configError,
    configSource,
    presetId,
    switchPreset,
    refreshConfig,
    chaos,
  } = useAppStore();
  const theme = useTheme();
  const { t } = useI18n();

  const scrollY = useSharedValue(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [visibleIds, setVisibleIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    config.sections.slice(0, 3).forEach((s) => {
      initial[s.id] = true;
    });
    return initial;
  });

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: { item: unknown }[] }) => {
      setVisibleIds((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const token of viewableItems) {
          const item = token.item as LayoutSection | undefined;
          if (item && !next[item.id]) {
            next[item.id] = true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    },
    []
  );

  const handleNavigateTab = useCallback((screen: TabScreen) => {
    router.push(TAB_ROUTES[screen]);
  }, []);

  const handleBookDoctor = useCallback((doctorId: string) => {
    router.push({
      pathname: '/doctor/[id]',
      params: { id: doctorId },
    });
  }, []);

  const handleBookService = useCallback((item: ServiceGridItem) => {
    router.push({
      pathname: '/doctor/[id]',
      params: {
        id: item.doctorId,
        serviceName: item.name,
        servicePrice: String(item.priceInr),
      },
    });
  }, []);

  const sections = useMemo(
    () => (chaos.simulateEmptyData ? [] : config.sections),
    [chaos.simulateEmptyData, config.sections]
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <CollapsibleHeader
        scrollY={scrollY}
        presetId={presetId}
        onSwitchPreset={(next) => void switchPreset(next)}
        configSource={configSource}
        configError={configError}
        onRetryConfig={() => void refreshConfig()}
        simulateOffline={chaos.simulateOffline}
      />

      {configLoading && configSource === 'fallback' && !configError ? (
        <HomeSkeleton />
      ) : (
        <Animated.FlatList
          data={sections}
          keyExtractor={(item) => item.id}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          viewabilityConfig={VIEWABILITY_CONFIG}
          onViewableItemsChanged={handleViewableItemsChanged}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: theme.spacing.xxl,
          }}
          refreshControl={
            <RefreshControl
              refreshing={configLoading}
              onRefresh={() => void refreshConfig()}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={{ padding: theme.spacing.md }}>
              <StateNotice
                icon="apps-outline"
                title={t.noItemsTitle}
                subtitle={t.noItemsSubtitle}
                actionLabel={t.retry}
                onAction={() => void refreshConfig()}
              />
            </View>
          }
          renderItem={({ item, index }) => (
            <SectionRenderer
              section={item}
              isVisible={index < 2 || Boolean(visibleIds[item.id])}
              scrollY={scrollY}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onNavigateTab={handleNavigateTab}
              onBookDoctor={handleBookDoctor}
              onBookService={handleBookService}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
