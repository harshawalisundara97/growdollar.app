import React, { useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, useWindowDimensions, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { usePlants } from '../context/PlantContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AppScreen, { MAX_CONTENT_WIDTH } from '../components/ui/AppScreen';
import AppText from '../components/ui/AppText';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';
import SectionHeader from '../components/ui/SectionHeader';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import { PlantCardSkeleton, SkeletonBlock } from '../components/ui/Skeleton';
import Icon from '../components/icons/Icon';
import PlantCard from '../components/PlantCard';
import PlantScene from '../components/plants/PlantScene';
import PlantArt from '../components/plants/PlantArt';
import useCountUp from '../hooks/useCountUp';
import useNow from '../hooks/useNow';
import useReducedMotion from '../hooks/useReducedMotion';
import {
  summarizeGarden,
  computeHealth,
  needsCare,
  getStageName,
  msToNextStage,
  formatDuration,
  isFullyGrown,
  lifecycleProgress,
  MAX_STAGE,
} from '../utils/plantMath';

const greeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

// Picks the plant to feature: one that needs care, else the newest growing
// plant, else the newest plant.
export const pickFeaturedPlant = (plants, now = Date.now()) => {
  if (!plants?.length) return null;
  const byNewest = [...plants].sort((a, b) => (b.purchasedAt || 0) - (a.purchasedAt || 0));
  return byNewest.find((p) => needsCare(p, now)) || byNewest.find((p) => !isFullyGrown(p)) || byNewest[0];
};

const lowestMetric = (plant, now) => {
  const h = computeHealth(plant, now);
  return ['water', 'sunlight', 'care'].reduce((min, m) => (h[m] < h[min] ? m : min), 'water');
};
const METRIC_LABEL = { water: 'Water', sunlight: 'Sunlight', care: 'Care' };
const METRIC_ICON = { water: 'droplet', sunlight: 'sun', care: 'heart' };

function FeaturedPlant({ plant, now, width, onOpen }) {
  const { theme } = useTheme();
  const sceneH = Math.round(Math.min(width * 0.78, 320));
  const grown = isFullyGrown(plant);
  const remaining = msToNextStage(plant.purchasedAt, plant.growthStage, now);
  const progress = lifecycleProgress(plant.purchasedAt, now);
  return (
    <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Featured plant ${plant.name}, ${getStageName(plant.growthStage)}. Open details`}>
      <View style={[{ borderRadius: theme.radius.xxl, overflow: 'hidden', backgroundColor: '#10291E' }, theme.shadow.lg]}>
        <PlantScene type={plant.type} stage={plant.growthStage} color={plant.color} width={width} height={sceneH} variant="hero" />
        {/* soft blend from the scene's ground into the info band */}
        <LinearGradient colors={['rgba(16,41,30,0)', '#10291E']} style={[styles.featuredBlend, { top: sceneH - 56 }]} pointerEvents="none" />
        <View style={styles.featuredTop} pointerEvents="none">
          <View style={[styles.glassPill, { borderRadius: theme.radius.pill }]}>
            <Icon name="sparkle" size={13} color="#B7E4A1" />
            <AppText variant="overline" color="#FFFFFF" style={{ marginLeft: 6 }}>
              Featured
            </AppText>
          </View>
        </View>
        <View style={styles.featuredInfo}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="h2" color="#FFFFFF" numberOfLines={1}>
                {plant.name}
              </AppText>
              <AppText variant="callout" color="rgba(255,255,255,0.78)" numberOfLines={1} style={{ marginTop: 2 }}>
                {getStageName(plant.growthStage)} · Stage {plant.growthStage} of {MAX_STAGE}
              </AppText>
            </View>
            <View style={styles.openButton}>
              <Icon name="arrowRight" size={20} color="#10291E" />
            </View>
          </View>
          <ProgressBar progress={progress} height={6} color="#B7E4A1" trackColor="rgba(255,255,255,0.14)" style={{ marginTop: 14 }} accessibilityLabel="Growth progress" />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name={grown ? 'award' : 'clock'} size={14} color="#B7E4A1" />
              <AppText variant="caption" color="#B7E4A1" style={{ marginLeft: 6, fontFamily: theme.fontFamily.bodySemiBold }}>
                {grown ? 'Fully grown' : remaining > 0 ? `Next stage in ${formatDuration(remaining)}` : 'Next stage any moment'}
              </AppText>
            </View>
            <AppText variant="caption" color="rgba(255,255,255,0.7)">
              {Math.round(progress * 100)}% grown
            </AppText>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function StatCell({ value, decimals = 0, unit, label, divider }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const animated = useCountUp(Number(value) || 0);
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${Number(value || 0).toFixed(decimals)}${unit ? ` ${unit}` : ''}`}
      style={[styles.statCell, divider && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: c.border }]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <AppText variant="statSmall">{animated.toFixed(decimals)}</AppText>
        {unit ? (
          <AppText variant="caption" tone="muted" style={{ marginLeft: 2 }}>
            {unit}
          </AppText>
        ) : null}
      </View>
      <AppText variant="caption" tone="muted" numberOfLines={1} style={{ marginTop: 2 }}>
        {label}
      </AppText>
    </View>
  );
}

function AttentionRow({ plant, now, onPress }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const metric = lowestMetric(plant, now);
  const value = computeHealth(plant, now)[metric];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${plant.name} needs ${METRIC_LABEL[metric].toLowerCase()}, ${Math.round(value)} percent`}
      style={({ pressed }) => [
        styles.attention,
        { backgroundColor: c.elevated, borderRadius: theme.radius.lg, borderColor: c.border, opacity: pressed ? 0.85 : 1 },
        theme.shadow.sm,
      ]}
    >
      <View style={[styles.attentionArt, { borderRadius: theme.radius.md }]}>
        <PlantScene type={plant.type} stage={plant.growthStage} color={plant.color} width={56} height={56} variant="card" animated={false} />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <AppText variant="title" numberOfLines={1}>
          {plant.name}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
          <Icon name={METRIC_ICON[metric]} size={13} color={c.danger} />
          <AppText variant="caption" tone="danger" style={{ marginLeft: 4 }}>
            {METRIC_LABEL[metric]} at {Math.round(value)}%
          </AppText>
        </View>
      </View>
      <Icon name="chevronRight" size={18} color={c.textMuted} />
    </Pressable>
  );
}

function GardenSkeleton({ cardWidth }) {
  const { theme } = useTheme();
  return (
    <View accessibilityLabel="Loading your garden">
      <SkeletonBlock width="55%" height={28} style={{ marginTop: theme.space.xl }} />
      <SkeletonBlock width="35%" height={14} style={{ marginTop: 10 }} />
      <SkeletonBlock height={300} radius={theme.radius.xxl} style={{ marginTop: theme.space.xl }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: theme.space.xl }}>
        <PlantCardSkeleton style={{ width: cardWidth }} />
        <PlantCardSkeleton style={{ width: cardWidth }} />
      </View>
    </View>
  );
}

function HowItWorks() {
  const { theme } = useTheme();
  const steps = [
    { icon: 'sprout', title: 'Plant a seed', text: 'Choose from six plant types.' },
    { icon: 'droplet', title: 'Care for it', text: 'Water, sunlight and care keep its health up.' },
    { icon: 'clock', title: 'Watch it grow', text: '11 stages over about 20 hours.' },
  ];
  return (
    <View style={{ marginTop: theme.space.xl }}>
      {steps.map((s, i) => (
        <View key={s.title} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.space.base }}>
          <View style={[styles.stepIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
            <Icon name={s.icon} size={20} color={theme.colors.accentStrong} />
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <AppText variant="title">
              {i + 1}. {s.title}
            </AppText>
            <AppText variant="caption" tone="muted">
              {s.text}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { plants, isLoading, refreshPlants } = usePlants();
  const { user } = useAuth();
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const now = useNow(30000);
  const { width } = useWindowDimensions();
  const [refreshing, setRefreshing] = useState(false);

  const contentWidth = Math.min(width - theme.space.lg * 2, MAX_CONTENT_WIDTH);
  const columns = contentWidth < 300 ? 1 : 2;
  const gap = theme.space.md;
  const cardWidth = columns === 1 ? contentWidth : (contentWidth - gap) / 2;

  const summary = useMemo(() => summarizeGarden(plants, now), [plants, now]);
  const featured = useMemo(() => pickFeaturedPlant(plants, now), [plants, now]);
  const attention = useMemo(() => plants.filter((p) => needsCare(p, now)).slice(0, 3), [plants, now]);
  const preview = useMemo(() => [...plants].sort((a, b) => (b.purchasedAt || 0) - (a.purchasedAt || 0)).slice(0, 4), [plants]);

  const firstName = (user?.name || '').split(' ')[0];
  const openPlant = useCallback((plant) => navigation.navigate('PlantDetail', { plant }), [navigation]);
  const plantSeed = useCallback(() => navigation.navigate('Purchase'), [navigation]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshPlants?.();
    } finally {
      setRefreshing(false);
    }
  }, [refreshPlants]);

  const enter = (i) => (reduced ? undefined : FadeInDown.delay(i * 70).springify().damping(18));

  return (
    <AppScreen withTabBar refreshing={refreshing} onRefresh={plants.length ? onRefresh : undefined}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="overline" tone="muted">
            {new Date(now).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          </AppText>
          <AppText variant="h1" style={{ marginTop: 4 }} accessibilityRole="header">
            {greeting(new Date(now))}
            {firstName && firstName !== 'User' ? `, ${firstName}` : ''}
          </AppText>
        </View>
        <IconButton icon="plus" variant="accent" onPress={plantSeed} accessibilityLabel="Plant a new seed" size={48} />
      </View>

      {isLoading ? (
        <GardenSkeleton cardWidth={cardWidth} />
      ) : plants.length === 0 ? (
        <Animated.View entering={enter(0)}>
          <View style={[{ borderRadius: theme.radius.xxl, overflow: 'hidden', marginTop: theme.space.base }, theme.shadow.md]}>
            <PlantScene type="Sunflower" stage={0} color="#FFD700" width={contentWidth} height={Math.min(contentWidth * 0.8, 300)} variant="preview" />
          </View>
          <EmptyState
            title="Your garden is waiting"
            message="Plant your first seed and watch it grow from a tiny seed into a masterpiece."
            actionLabel="Plant your first seed"
            actionIcon="sprout"
            onAction={plantSeed}
            style={{ paddingVertical: theme.space.xl }}
          />
          <HowItWorks />
        </Animated.View>
      ) : (
        <>
          {featured ? (
            <Animated.View entering={enter(0)} style={{ marginTop: theme.space.base }}>
              <FeaturedPlant plant={featured} now={now} width={contentWidth} onOpen={() => openPlant(featured)} />
            </Animated.View>
          ) : null}

          <Animated.View entering={enter(1)} style={{ marginTop: theme.space.xl }}>
            <View style={[styles.statsRow, { backgroundColor: theme.colors.elevated, borderRadius: theme.radius.lg, borderColor: theme.colors.border }, theme.shadow.sm]}>
              <StatCell label="Plants" value={summary.total} />
              <StatCell label="Growing" value={summary.growing} divider />
              <StatCell label="Grown" value={summary.grown} divider />
              <StatCell label="Est. CO₂" value={summary.carbonOffset} decimals={2} unit="kg" divider />
            </View>
          </Animated.View>

          <Animated.View entering={enter(2)} style={{ marginTop: theme.space.xxl }}>
            <SectionHeader eyebrow="Today" title="Needs attention" />
            {attention.length ? (
              attention.map((p) => <AttentionRow key={p.id} plant={p} now={now} onPress={() => openPlant(p)} />)
            ) : (
              <View style={[styles.allGood, { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg }]}>
                <Icon name="checkCircle" size={22} color={theme.colors.accentStrong} />
                <AppText variant="callout" tone="secondary" style={{ marginLeft: 10, flex: 1 }}>
                  Every plant is above 50% water, sunlight and care.
                </AppText>
              </View>
            )}
          </Animated.View>

          <Animated.View entering={enter(3)} style={{ marginTop: theme.space.xxl }}>
            <SectionHeader
              eyebrow={`${summary.total} plant${summary.total === 1 ? '' : 's'}`}
              title="Your collection"
              actionLabel={plants.length > 0 ? 'See all' : undefined}
              onAction={() => navigation.navigate('MyPlants')}
            />
            <View style={[styles.grid, { gap }]}>
              {preview.map((p, i) => (
                <PlantCard key={p.id} plant={p} onPress={openPlant} animIndex={i} width={cardWidth} now={now} />
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={enter(4)} style={{ marginTop: theme.space.xxl }}>
            <LinearGradient
              colors={['#1D4932', '#10291E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.cta, { borderRadius: theme.radius.xxl }]}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <AppText variant="h2" color="#FFFFFF">
                  Grow something new
                </AppText>
                <AppText variant="callout" color="rgba(255,255,255,0.75)" style={{ marginTop: 6, marginBottom: 16 }}>
                  Six plant types, each with its own look and estimated impact.
                </AppText>
                <Button title="Plant a seed" variant="accent" icon="sprout" size="md" fullWidth={false} onPress={plantSeed} />
              </View>
              <PlantArt type="Tulip" stage={8} color="#FF69B4" size={110} />
            </LinearGradient>
          </Animated.View>
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 16 },
  featuredTop: { position: 'absolute', top: 14, left: 14 },
  glassPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(8,26,18,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(183,228,161,0.25)',
  },
  featuredBlend: { position: 'absolute', left: 0, right: 0, height: 56 },
  featuredInfo: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 18 },
  statCell: { flex: 1, paddingVertical: 14, paddingHorizontal: 10 },
  openButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#B7E4A1', alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', borderWidth: StyleSheet.hairlineWidth },
  attention: { flexDirection: 'row', alignItems: 'center', padding: 10, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth, minHeight: 68 },
  attentionArt: { width: 56, height: 56, overflow: 'hidden' },
  allGood: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cta: { flexDirection: 'row', alignItems: 'center', padding: 22, overflow: 'hidden' },
  stepIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
