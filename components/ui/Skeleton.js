import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import useReducedMotion from '../../hooks/useReducedMotion';

// Pulsing placeholder block used for loading states.
export function SkeletonBlock({ width = '100%', height = 16, radius = 10, style }) {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const opacity = useSharedValue(0.55);
  useEffect(() => {
    if (reduced) return;
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, [reduced, opacity]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={[{ width, height, borderRadius: radius, backgroundColor: theme.colors.track }, animated, style]}
    />
  );
}

// Card-shaped skeleton matching PlantCard proportions.
export function PlantCardSkeleton({ style }) {
  const { theme } = useTheme();
  return (
    <View
      accessibilityLabel="Loading plant"
      style={[{ borderRadius: theme.radius.xl, backgroundColor: theme.colors.elevated, padding: 12 }, style]}
    >
      <SkeletonBlock height={130} radius={theme.radius.lg} />
      <SkeletonBlock width="70%" height={16} style={{ marginTop: 14 }} />
      <SkeletonBlock width="45%" height={12} style={{ marginTop: 8 }} />
      <SkeletonBlock height={6} style={{ marginTop: 14 }} />
    </View>
  );
}

export default SkeletonBlock;
