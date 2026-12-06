import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Ellipse, Defs, LinearGradient as SvgLinear, RadialGradient, Stop, Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import PlantArt, { BASE_Y, VIEWBOX, plantTopY } from './PlantArt';
import CareEffects from './CareEffects';
import useReducedMotion from '../../hooks/useReducedMotion';
import { useTheme } from '../../context/ThemeContext';
import { MAX_STAGE } from '../../utils/plantMath';

// Time-of-day skies. Purely atmospheric: it reflects the device clock and
// has no effect on the plant.
const SKIES = {
  dawn: ['#F7D9B5', '#F4ECD8', '#E3EFD9'],
  day: ['#AFD8EA', '#D9EEF0', '#EAF4E1'],
  dusk: ['#E8A98A', '#F0CDA8', '#E8E2C8'],
  night: ['#0B1A2A', '#142C33', '#1B3A2C'],
};

export const timeOfDay = (date = new Date()) => {
  const h = date.getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
};

let sceneId = 0;

function Hills({ width, height, groundY, night, ids }) {
  const far = night ? '#20473A' : '#B9D6B0';
  const near = night ? '#183A2B' : '#8DBE86';
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Path
        d={`M0 ${groundY - height * 0.16} C ${width * 0.2} ${groundY - height * 0.28} ${width * 0.42} ${groundY - height * 0.12} ${width * 0.6} ${groundY - height * 0.2} C ${width * 0.78} ${groundY - height * 0.3} ${width * 0.92} ${groundY - height * 0.18} ${width} ${groundY - height * 0.22} L ${width} ${height} L 0 ${height} Z`}
        fill={far}
        opacity={0.8}
      />
      <Path
        d={`M0 ${groundY - height * 0.06} C ${width * 0.25} ${groundY - height * 0.16} ${width * 0.55} ${groundY - height * 0.02} ${width * 0.75} ${groundY - height * 0.1} C ${width * 0.88} ${groundY - height * 0.15} ${width * 0.95} ${groundY - height * 0.1} ${width} ${groundY - height * 0.12} L ${width} ${height} L 0 ${height} Z`}
        fill={near}
      />
      <Defs>
        <SvgLinear id={`ground-${ids}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={night ? '#2B5A3A' : '#6FAF5C'} />
          <Stop offset="1" stopColor={night ? '#10291E' : '#3E7F52'} />
        </SvgLinear>
        <RadialGradient id={`soil-${ids}`} cx="0.5" cy="0.3" r="0.7">
          <Stop offset="0" stopColor="#7A5636" />
          <Stop offset="1" stopColor="#3B2817" />
        </RadialGradient>
      </Defs>
      <Path
        d={`M0 ${groundY + 6} C ${width * 0.3} ${groundY - 6} ${width * 0.7} ${groundY - 6} ${width} ${groundY + 6} L ${width} ${height} L 0 ${height} Z`}
        fill={`url(#ground-${ids})`}
      />
      <Ellipse cx={width / 2} cy={groundY + 4} rx={width * 0.2} ry={height * 0.045} fill={`url(#soil-${ids})`} />
      <Ellipse cx={width / 2} cy={groundY + 1} rx={width * 0.16} ry={height * 0.022} fill="#2A1B10" opacity={0.35} />
    </Svg>
  );
}

function Mote({ x, y, size, delay, color, travel }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withSequence(withTiming(0, { duration: delay }), withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) })), -1, true);
    return () => cancelAnimation(t);
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.25 + t.value * 0.6,
    transform: [{ translateY: -t.value * travel }, { translateX: Math.sin(t.value * 3.14) * 8 }],
  }));
  return <Animated.View style={[{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]} />;
}

/**
 * Immersive plant environment.
 *
 * props
 *  - plant-like: { type, growthStage, color }
 *  - width, height
 *  - variant: 'hero' | 'card' | 'preview'
 *  - effect: { type: 'water'|'sunlight'|'care'|'stageUp', id } one-shot overlay
 *  - animated: enable ambient motion (sway, motes). Off for list cards.
 */
export default function PlantScene({
  type,
  stage = 0,
  color,
  width,
  height,
  variant = 'hero',
  effect,
  animated = true,
  rounded = 0,
  sky: skyOverride,
  style,
  children,
}) {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const ids = useMemo(() => `sc${(sceneId += 1)}`, []);
  const [period, setPeriod] = useState(() => skyOverride || timeOfDay());
  useEffect(() => {
    if (skyOverride) return undefined;
    const id = setInterval(() => setPeriod(timeOfDay()), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [skyOverride]);
  const sky = skyOverride || period;
  const night = sky === 'night';

  const groundY = height * (variant === 'card' ? 0.8 : 0.82);
  const s = Math.floor(stage || 0);
  // Camera framing: young plants are drawn small inside the 200-unit art box,
  // so zoom in on them. The target height still rises with the stage, so
  // growth stays visible from one stage to the next.
  const baseSize = Math.min(width * (variant === 'card' ? 0.92 : 0.86), groundY * 1.05);
  const naturalH = (baseSize * (BASE_Y - plantTopY(type, s))) / VIEWBOX;
  const targetH = (groundY - height * 0.14) * (0.4 + (0.4 * s) / MAX_STAGE);
  const maxZoom = Math.min(2.2, (width * 1.3) / baseSize);
  const zoom = Math.max(1, Math.min(maxZoom, targetH / Math.max(naturalH, 1)));
  const plantSize = baseSize * zoom;
  // Align the art's soil line (BASE_Y) with the scene's ground line.
  const plantTopPx = groundY - (plantSize * BASE_Y) / VIEWBOX;
  const artTop = plantTopPx + (plantSize * plantTopY(type, s)) / VIEWBOX;
  const motion = animated && !reduced;

  // ambient sway (pivot at the plant's base)
  const sway = useSharedValue(0);
  const bounce = useSharedValue(1);
  const aura = useSharedValue(0);
  useEffect(() => {
    if (!motion) {
      sway.value = 0;
      return undefined;
    }
    sway.value = withRepeat(withTiming(1, { duration: 3400, easing: Easing.inOut(Easing.sin) }), -1, true);
    aura.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => {
      cancelAnimation(sway);
      cancelAnimation(aura);
    };
  }, [motion, sway, aura]);

  // react to care effects with a gentle squash-and-stretch
  useEffect(() => {
    if (!effect || reduced) return;
    bounce.value = withSequence(withTiming(0.95, { duration: 140 }), withSpring(1, { damping: 6, stiffness: 180 }));
  }, [effect, reduced, bounce]);

  const pivot = plantSize * (BASE_Y / VIEWBOX - 0.5);
  const plantStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: pivot },
      { rotate: `${(sway.value - 0.5) * 3}deg` },
      { scaleY: bounce.value },
      { scaleX: 2 - bounce.value },
      { translateY: -pivot },
    ],
  }));
  const auraStyle = useAnimatedStyle(() => ({ opacity: 0.45 + aura.value * 0.35, transform: [{ scale: 0.95 + aura.value * 0.08 }] }));

  const motes = useMemo(() => {
    if (variant === 'card') return [];
    return Array.from({ length: night ? 7 : 5 }).map((_, i) => ({
      x: width * (0.12 + ((i * 0.37) % 0.78)),
      y: groundY * (0.25 + ((i * 0.23) % 0.55)),
      size: night ? 4 : 3 + (i % 2),
      delay: i * 450,
      travel: 18 + (i % 3) * 10,
      color: night ? '#F4E58A' : 'rgba(255,255,255,0.85)',
    }));
  }, [variant, night, width, groundY]);

  return (
    <View
      style={[{ width, height, overflow: 'hidden', borderRadius: rounded }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${type} at growth stage ${s} of ${MAX_STAGE}`}
    >
      <LinearGradient colors={SKIES[sky]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} />
      {/* sun / moon */}
      <View
        style={{
          position: 'absolute',
          top: height * 0.1,
          right: width * 0.12,
          width: variant === 'card' ? 22 : 44,
          height: variant === 'card' ? 22 : 44,
          borderRadius: 30,
          backgroundColor: night ? '#F3F0DA' : sky === 'dusk' ? '#F6B57A' : '#FFF3C4',
          opacity: night ? 0.9 : 0.95,
        }}
      />
      <Hills width={width} height={height} groundY={groundY} night={night} ids={ids} />
      {motion ? motes.map((m, i) => <Mote key={i} {...m} />) : null}

      {s >= MAX_STAGE ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: width / 2 - plantSize * 0.5,
              top: artTop - plantSize * 0.15,
              width: plantSize,
              height: plantSize,
            },
            auraStyle,
          ]}
        >
          <Svg width={plantSize} height={plantSize}>
            <Defs>
              <RadialGradient id={`aura-${ids}`} cx="0.5" cy="0.5" r="0.5">
                <Stop offset="0" stopColor="#FFE7A3" stopOpacity="0.85" />
                <Stop offset="0.6" stopColor="#F4C95D" stopOpacity="0.25" />
                <Stop offset="1" stopColor="#F4C95D" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx={plantSize / 2} cy={plantSize / 2} r={plantSize / 2} fill={`url(#aura-${ids})`} />
          </Svg>
        </Animated.View>
      ) : null}

      <Animated.View
        style={[{ position: 'absolute', left: (width - plantSize) / 2, top: plantTopPx, width: plantSize, height: plantSize }, plantStyle]}
      >
        <PlantArt type={type} stage={s} color={color} size={plantSize} />
      </Animated.View>

      {theme.mode === 'dark' && !night ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,26,18,0.22)' }]} /> : null}

      <CareEffects effect={reduced ? null : effect} width={width} height={height} plantTop={artTop} groundY={groundY} />
      {children}
    </View>
  );
}
