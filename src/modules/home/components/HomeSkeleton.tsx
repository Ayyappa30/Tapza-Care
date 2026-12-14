import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@core/theme';
import { SkeletonBox } from '@shared/components';

export function HomeSkeleton() {
  const theme = useTheme();

  return (
    <View
      testID="home-skeleton"
      style={[
        styles.container,
        {
          padding: theme.spacing.md,
          gap: theme.spacing.lg,
        },
      ]}
    >
      {/* Hero Banner Skeleton */}
      <SkeletonBox width="100%" height={184} borderRadius={theme.radius.lg} />

      {/* Quick Actions 4-tile row Skeleton */}
      <View style={[styles.row, { gap: theme.spacing.xs }]}>
        <SkeletonBox width="23%" height={76} borderRadius={theme.radius.md} />
        <SkeletonBox width="23%" height={76} borderRadius={theme.radius.md} />
        <SkeletonBox width="23%" height={76} borderRadius={theme.radius.md} />
        <SkeletonBox width="23%" height={76} borderRadius={theme.radius.md} />
      </View>

      {/* Category Chips row Skeleton */}
      <View style={[styles.row, { gap: theme.spacing.xs }]}>
        <SkeletonBox width={96} height={44} borderRadius={theme.radius.pill} />
        <SkeletonBox width={108} height={44} borderRadius={theme.radius.pill} />
        <SkeletonBox width={96} height={44} borderRadius={theme.radius.pill} />
      </View>

      {/* Doctor Carousel Skeleton */}
      <View style={[styles.row, { gap: theme.spacing.sm }]}>
        <SkeletonBox width={250} height={156} borderRadius={theme.radius.lg} />
        <SkeletonBox width={120} height={156} borderRadius={theme.radius.lg} />
      </View>

      {/* 2-Column Service Grid Skeleton */}
      <View style={[styles.row, { gap: theme.spacing.sm }]}>
        <SkeletonBox width="48%" height={190} borderRadius={theme.radius.lg} />
        <SkeletonBox width="48%" height={190} borderRadius={theme.radius.lg} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
