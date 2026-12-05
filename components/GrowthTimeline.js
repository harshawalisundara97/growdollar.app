import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, cancelAnimation } from 'react-native-reanimated';
import AppText from './ui/AppText';
import Surface from './ui/Surface';
import Icon from './icons/Icon';
import { useTheme } from '../context/ThemeContext';
import useReducedMotion from '../hooks/useReducedMotion';
import {
  STAGE_NAMES,
  MAX_STAGE,
  HOURS_PER_STAGE,
  MS_PER_HOUR,
  formatDuration,
} from '../utils/plantMath';

const formatWhen = (ts) =>
  new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function PulseDot({ color }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduced) return undefined;
    t.value = withRepeat(withTiming(1, { duration: 1400 }), -1, false);
    return () => cancelAnimation(t);
  }, [reduced, t]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.6 * (1 - t.value), transform: [{ scale: 1 + t.value * 1.4 }] }));
  return (
    <View style={styles.dotWrap}>
      <Animated.View style={[styles.pulse, { backgroundColor: color }, ring]} />
      <View style={[styles.dot, { backgroundColor: color, width: 16, height: 16, borderRadius: 8 }]} />
    </View>
  );
}

/**
 * Vertical growth timeline. Stage times are derived from the purchase time
 * (growth is strictly 2 h per stage), so past stages show when they were
 * reached and future stages show when they are expected.
 */
export default function GrowthTimeline({ plant, now = Date.now() }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const current = Math.min(plant.growthStage || 0, MAX_STAGE);
  const purchasedAt = plant.purchasedAt;

  return (
    <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.space.base }}>
        <Icon name="calendar" size={20} color={c.accentStrong} />
        <AppText variant="h3" style={{ marginLeft: 8 }} accessibilityRole="header">
          Growth timeline
        </AppText>
      </View>
      {STAGE_NAMES.map((name, i) => {
        const reachedAt = purchasedAt + i * HOURS_PER_STAGE * MS_PER_HOUR;
        const done = i < current;
        const isCurrent = i === current;
        const color = done || isCurrent ? c.accentStrong : c.track;
        const last = i === STAGE_NAMES.length - 1;
        return (
          <View
            key={name}
            style={styles.row}
            accessible
            accessibilityLabel={`Stage ${i}, ${name}. ${done || isCurrent ? `Reached ${formatWhen(reachedAt)}` : `Expected in ${formatDuration(reachedAt - now)}`}${isCurrent ? '. Current stage' : ''}`}
          >
            <View style={styles.rail}>
              {isCurrent ? (
                <PulseDot color={c.accentStrong} />
              ) : (
                <View style={styles.dotWrap}>
                  <View style={[styles.dot, { backgroundColor: done ? color : 'transparent', borderColor: color }]}>
                    {done ? <Icon name="check" size={9} color={c.onPrimary} strokeWidth={3} /> : null}
                  </View>
                </View>
              )}
              {!last ? <View style={[styles.line, { backgroundColor: i < current ? c.accentStrong : c.track }]} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <AppText variant={isCurrent ? 'title' : 'callout'} color={done || isCurrent ? c.text : c.textMuted}>
                  {name}
                </AppText>
                <AppText variant="caption" color={isCurrent ? c.accentStrong : c.textMuted}>
                  {isCurrent ? 'Now' : done ? formatWhen(reachedAt) : `in ${formatDuration(reachedAt - now)}`}
                </AppText>
              </View>
            </View>
          </View>
        );
      })}
    </Surface>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  rail: { width: 28, alignItems: 'center' },
  dotWrap: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute', width: 16, height: 16, borderRadius: 8 },
  line: { width: 2, flex: 1, marginVertical: 2, borderRadius: 1, minHeight: 10 },
});
