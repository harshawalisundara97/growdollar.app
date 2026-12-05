import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Defs, RadialGradient, Stop, G, Line } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  Easing,
} from 'react-native-reanimated';

// One-shot visual effects layered over a PlantScene.
// They are purely visual feedback for the care action that was performed;
// they do not change growth (growth depends only on elapsed time).

function Droplet({ x, delay, fallTo, size }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 750, easing: Easing.in(Easing.quad) }));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.85 ? Math.min(1, t.value * 4) : (1 - t.value) * 6,
    transform: [{ translateY: -30 + t.value * fallTo }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: x - size / 2, top: 0 }, style]}>
      <Svg width={size} height={size * 1.35} viewBox="0 0 20 27">
        <Path d="M10 1 C 15 9 19 14 19 18 A 9 9 0 0 1 1 18 C 1 14 5 9 10 1 Z" fill="#5DB4E3" stroke="#2F86B8" strokeWidth={1} />
        <Path d="M6 17 A 4 4 0 0 0 9 22" stroke="#E6F6FF" strokeWidth={2} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

function Ripple({ x, y, delay }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) }));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value === 0 ? 0 : 1 - t.value,
    transform: [{ scaleX: 0.3 + t.value * 1.4 }, { scaleY: 0.3 + t.value * 0.6 }],
  }));
  return (
    <Animated.View
      style={[{ position: 'absolute', left: x - 60, top: y - 10, width: 120, height: 20, borderRadius: 60, borderWidth: 2.5, borderColor: '#7CC4E8' }, style]}
    />
  );
}

function WaterEffect({ width, plantTop, groundY }) {
  const drops = useMemo(
    () =>
      // Two staggered waves, like a watering can passing over the plant.
      Array.from({ length: 14 }).map((_, i) => ({
        x: width * 0.5 + ((i % 7) - 3) * (width * 0.06) + (i % 2 ? 8 : -6),
        delay: (i % 7) * 50 + Math.floor(i / 7) * 260 + (i % 3) * 30,
        size: 14 + (i % 3) * 4,
      })),
    [width]
  );
  return (
    <>
      {drops.map((d, i) => (
        <Droplet key={i} x={d.x} delay={d.delay} size={d.size} fallTo={Math.max(groundY - 8, plantTop + 40)} />
      ))}
      <Ripple x={width / 2} y={groundY} delay={650} />
      <Ripple x={width / 2} y={groundY} delay={900} />
    </>
  );
}

function SunEffect({ width, height }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withSequence(withTiming(1, { duration: 450, easing: Easing.out(Easing.quad) }), withDelay(500, withTiming(0, { duration: 700 })));
  }, [t]);
  const glow = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: 0.7 + t.value * 0.4 }] }));
  const rays = useAnimatedStyle(() => ({ opacity: t.value * 0.9, transform: [{ rotate: `${t.value * 25}deg` }] }));
  const size = Math.max(width, height) * 1.1;
  return (
    <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
      <Animated.View style={[{ position: 'absolute', width: size, height: size, top: -size * 0.35 }, glow]}>
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#FFE7A3" stopOpacity="0.95" />
              <Stop offset="0.45" stopColor="#F4C95D" stopOpacity="0.45" />
              <Stop offset="1" stopColor="#F4C95D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#sunGlow)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', width: size * 0.8, height: size * 0.8, top: -size * 0.25 }, rays]}>
        <Svg width={size * 0.8} height={size * 0.8} viewBox="-50 -50 100 100">
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            return (
              <Line
                key={i}
                x1={Math.cos(a) * 18}
                y1={Math.sin(a) * 18}
                x2={Math.cos(a) * 46}
                y2={Math.sin(a) * 46}
                stroke="#FFE7A3"
                strokeWidth={2.2}
                strokeLinecap="round"
                opacity={0.7}
              />
            );
          })}
        </Svg>
      </Animated.View>
    </View>
  );
}

function Sparkle({ x, y, delay, size, color }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withSequence(withTiming(1, { duration: 300, easing: Easing.out(Easing.back(2)) }), withTiming(0, { duration: 500 })));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ scale: t.value }, { rotate: `${t.value * 90}deg` }, { translateY: -t.value * 6 }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: x - size / 2, top: y - size / 2 }, style]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z" fill={color} />
      </Svg>
    </Animated.View>
  );
}

function CareSparkles({ width, plantTop, groundY, colors = ['#F08CA8', '#FFD166', '#9ED487', '#FFFFFF'], count = 12 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const rx = width * 0.26;
        const midY = (plantTop + groundY) / 2;
        const ry = Math.max(30, (groundY - plantTop) * 0.45);
        return { x: width / 2 + Math.cos(a) * rx, y: midY + Math.sin(a) * ry, delay: i * 55, size: 16 + (i % 3) * 7, color: colors[i % colors.length] };
      }),
    [width, plantTop, groundY, count, colors]
  );
  return items.map((s, i) => <Sparkle key={i} {...s} />);
}

function FlyingLeaf({ originX, originY, angle, distance, delay, color }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) }));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value === 0 ? 0 : 1 - t.value * t.value,
    transform: [
      { translateX: Math.cos(angle) * distance * t.value },
      { translateY: Math.sin(angle) * distance * t.value + t.value * t.value * 40 },
      { rotate: `${t.value * 300}deg` },
    ],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: originX - 7, top: originY - 7 }, style]}>
      <Svg width={14} height={14} viewBox="-7 -7 14 14">
        <G transform="rotate(35)">
          <Path d="M0 6 C 5 3 5 -3 0 -6 C -5 -3 -5 3 0 6 Z" fill={color} />
        </G>
      </Svg>
    </Animated.View>
  );
}

// Leaf burst for a new growth stage reached while watching.
function StageUpBurst({ width, plantTop, groundY }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        angle: -Math.PI / 2 + ((i - 7) / 7) * (Math.PI * 0.85),
        distance: 70 + (i % 4) * 22,
        delay: (i % 5) * 40,
        color: ['#B7E4A1', '#8CCB6E', '#F4C95D', '#CFEDBF'][i % 4],
      })),
    []
  );
  const oy = (plantTop + groundY) / 2;
  return (
    <>
      {leaves.map((l, i) => (
        <FlyingLeaf key={i} originX={width / 2} originY={oy} {...l} />
      ))}
      <CareSparkles width={width} plantTop={plantTop} groundY={groundY} colors={['#FFE08A', '#F4C95D', '#FFFFFF']} count={6} />
    </>
  );
}

export default function CareEffects({ effect, width, height, plantTop, groundY }) {
  if (!effect) return null;
  const props = { width, height, plantTop, groundY };
  return (
    <View key={effect.id} pointerEvents="none" style={StyleSheet.absoluteFill}>
      {effect.type === 'water' ? <WaterEffect {...props} /> : null}
      {effect.type === 'sunlight' ? <SunEffect {...props} /> : null}
      {effect.type === 'care' ? <CareSparkles {...props} /> : null}
      {effect.type === 'stageUp' ? <StageUpBurst {...props} /> : null}
    </View>
  );
}
