import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, cancelAnimation } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import AppScreen from '../components/ui/AppScreen';
import AppText from '../components/ui/AppText';
import Surface from '../components/ui/Surface';
import Chip from '../components/ui/Chip';
import Icon from '../components/icons/Icon';
import PlantArt from '../components/plants/PlantArt';
import useReducedMotion from '../hooks/useReducedMotion';

const PLANNED = [
  { icon: 'leaf', title: 'Identify a plant', text: 'Point the camera at a real plant to get its likely species.' },
  { icon: 'heart', title: 'Health check', text: 'Spot common signs of stress such as dry or yellowing leaves.' },
  { icon: 'sparkle', title: 'Care tips', text: 'Simple suggestions based on what the scan finds.' },
];

const FRAME = 220;

// Honest placeholder: the AI scan is not built yet. Nothing here pretends to scan.
export default function AiScanScreen() {
  const { theme } = useTheme();
  const c = theme.colors;
  const reduced = useReducedMotion();
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (reduced) return undefined;
    sweep.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(sweep);
  }, [reduced, sweep]);

  const lineStyle = useAnimatedStyle(() => ({ transform: [{ translateY: sweep.value * (FRAME - 24) }] }));

  return (
    <AppScreen withTabBar>
      <AppText variant="overline" tone="accent" style={{ marginTop: theme.space.base }}>
        AI scan
      </AppText>
      <AppText variant="h1" accessibilityRole="header" style={{ marginTop: 4 }}>
        Scan a real plant
      </AppText>
      <Chip label="Coming soon" icon="clock" tone="lime" style={{ alignSelf: 'flex-start', marginTop: 12 }} />

      <View style={[styles.stage, { backgroundColor: c.heroGradient[1], borderRadius: theme.radius.xxl, marginTop: theme.space.xl }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.frame, { width: FRAME, height: FRAME }]}>
          <PlantArt type="Rose" stage={8} color="#F08CA8" size={FRAME * 0.8} />
          {['tl', 'tr', 'bl', 'br'].map((k) => (
            <View
              key={k}
              style={[
                styles.corner,
                k[0] === 't' ? { top: 0, borderTopWidth: 3 } : { bottom: 0, borderBottomWidth: 3 },
                k[1] === 'l' ? { left: 0, borderLeftWidth: 3 } : { right: 0, borderRightWidth: 3 },
              ]}
            />
          ))}
          <Animated.View style={[styles.line, lineStyle]} />
        </View>
      </View>

      <AppText variant="body" tone="secondary" style={{ marginTop: theme.space.lg }}>
        We're working on a camera scan for real-world plants. It isn't available yet, so nothing is scanned or uploaded from this screen.
      </AppText>

      <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
        <AppText variant="overline" tone="muted" style={{ marginBottom: 12 }}>
          Planned features
        </AppText>
        {PLANNED.map((f, i) => (
          <View key={f.title} style={[styles.feature, i > 0 && { marginTop: 14 }]}>
            <View style={[styles.featureIcon, { backgroundColor: c.surfaceAlt }]}>
              <Icon name={f.icon} size={18} color={c.accentStrong} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText variant="title">{f.title}</AppText>
              <AppText variant="caption" tone="muted">
                {f.text}
              </AppText>
            </View>
          </View>
        ))}
      </Surface>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center', paddingVertical: 28 },
  frame: { alignItems: 'center', justifyContent: 'flex-end' },
  corner: { position: 'absolute', width: 34, height: 34, borderColor: '#B7E4A1', borderRadius: 4 },
  line: { position: 'absolute', top: 10, left: 12, right: 12, height: 2, borderRadius: 1, backgroundColor: '#B7E4A1', opacity: 0.85 },
  feature: { flexDirection: 'row', alignItems: 'center' },
  featureIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
