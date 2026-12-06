import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import useReducedMotion from '../../hooks/useReducedMotion';

// Linear progress (0..1). Animates whenever `progress` changes — this also
// fixes the old PlantCard bar that only animated on first layout.
export default function ProgressBar({ progress = 0, height = 8, color, trackColor, style, accessibilityLabel }) {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const clamped = Math.max(0, Math.min(progress, 1));
  const fill = useSharedValue(0);

  useEffect(() => {
    if (!width) return;
    const target = width * clamped;
    fill.value = reduced ? target : withTiming(target, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [clamped, width, reduced, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: fill.value }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ height, borderRadius: height / 2, backgroundColor: trackColor || theme.colors.track, overflow: 'hidden' }, style]}
    >
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color || theme.colors.accent }, fillStyle]} />
    </View>
  );
}
