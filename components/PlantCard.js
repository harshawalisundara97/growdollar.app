import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import PressableScale from './ui/PressableScale';
import AppText from './ui/AppText';
import ProgressBar from './ui/ProgressBar';
import Chip from './ui/Chip';
import Icon from './icons/Icon';
import PlantScene from './plants/PlantScene';
import { HealthDots } from './garden/HealthIndicator';
import { useTheme } from '../context/ThemeContext';
import useReducedMotion from '../hooks/useReducedMotion';
import {
  MAX_STAGE,
  getStageName,
  lifecycleProgress,
  msToNextStage,
  formatDuration,
  computeHealth,
  isFullyGrown,
  needsCare,
} from '../utils/plantMath';

/**
 * Collection card for a plant.
 * Backwards compatible: `navigation` + `animIndex` still work.
 */
export default function PlantCard({ plant, navigation, onPress, animIndex = 0, width = 168, now = Date.now(), style }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const reduced = useReducedMotion();
  const enter = useSharedValue(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) return;
    enter.value = withDelay(Math.min(animIndex, 8) * theme.motion.stagger, withSpring(1, theme.motion.spring.gentle));
  }, [animIndex, reduced, enter, theme.motion]);

  const entryStyle = useAnimatedStyle(() => ({
    opacity: withTiming(enter.value > 0.05 ? 1 : 0, { duration: 250 }),
    transform: [{ translateY: (1 - enter.value) * 24 }],
  }));

  const grown = isFullyGrown(plant);
  const health = computeHealth(plant, now);
  const attention = needsCare(plant, now);
  const remaining = msToNextStage(plant.purchasedAt, plant.growthStage, now);
  const sceneH = width * 0.82;

  const handlePress = () => {
    if (onPress) onPress(plant);
    else navigation?.navigate('PlantDetail', { plant });
  };

  return (
    <Animated.View style={[{ width }, entryStyle, style]}>
      <PressableScale
        onPress={handlePress}
        accessibilityLabel={`${plant.name}, ${plant.type}, ${getStageName(plant.growthStage)}, stage ${plant.growthStage} of ${MAX_STAGE}${attention ? ', needs care' : ''}`}
        accessibilityHint="Opens plant details"
        style={[styles.card, { backgroundColor: c.elevated, borderRadius: theme.radius.xl, borderColor: c.border }, theme.shadow.md]}
      >
        <View style={{ borderRadius: theme.radius.lg, overflow: 'hidden' }}>
          <PlantScene
            type={plant.type}
            stage={plant.growthStage}
            color={plant.color}
            width={width - 16}
            height={sceneH}
            variant="card"
            animated={false}
          />
          <View style={styles.badges}>
            {grown ? <Chip label="Grown" icon="award" tone="lime" /> : null}
            {attention ? <Chip label="Needs care" icon="droplet" tone="warning" style={{ marginTop: grown ? 4 : 0 }} /> : null}
          </View>
        </View>

        <View style={{ paddingHorizontal: 6, paddingTop: 12, paddingBottom: 6 }}>
          <AppText variant="title" numberOfLines={1}>
            {plant.name}
          </AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {plant.type} · {getStageName(plant.growthStage)}
          </AppText>
          <ProgressBar
            progress={lifecycleProgress(plant.purchasedAt, now)}
            height={6}
            style={{ marginTop: 10 }}
            color={grown ? c.sunlight : c.accentStrong}
            accessibilityLabel="Overall growth"
          />
          <View style={styles.footer}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
              <Icon name="clock" size={12} color={c.textMuted} />
              <AppText variant="caption" tone="muted" style={{ marginLeft: 4 }} numberOfLines={1}>
                {grown ? 'Complete' : remaining > 0 ? formatDuration(remaining) : 'Soon'}
              </AppText>
            </View>
            <HealthDots health={health} />
          </View>
          {plant.isLocalOnly ? (
            <AppText variant="caption" tone="danger" style={{ marginTop: 6 }}>
              Not saved to your account
            </AppText>
          ) : null}
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 8, borderWidth: StyleSheet.hairlineWidth },
  badges: { position: 'absolute', top: 8, left: 8, alignItems: 'flex-start' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
});
