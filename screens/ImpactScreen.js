import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { usePlants } from '../context/PlantContext';
import { useTheme } from '../context/ThemeContext';
import AppScreen from '../components/ui/AppScreen';
import AppText from '../components/ui/AppText';
import Surface from '../components/ui/Surface';
import StatTile from '../components/ui/StatTile';
import ProgressBar from '../components/ui/ProgressBar';
import SectionHeader from '../components/ui/SectionHeader';
import EmptyState from '../components/ui/EmptyState';
import PressableScale from '../components/ui/PressableScale';
import { SkeletonBlock } from '../components/ui/Skeleton';
import Icon from '../components/icons/Icon';
import PlantArt from '../components/plants/PlantArt';
import useCountUp from '../hooks/useCountUp';
import {
  summarizeGarden,
  computeFullGrowthImpact,
  PLANT_CATALOG,
  OXYGEN_FACTOR,
  KG_CO2_PER_TREE,
  MAX_STAGE,
  getStageName,
} from '../utils/plantMath';

// Group the stored per-plant estimates by plant type.
export const impactByType = (plants) => {
  const groups = {};
  (plants || []).forEach((p) => {
    const g = (groups[p.type] = groups[p.type] || { type: p.type, color: p.color, count: 0, carbonOffset: 0 });
    g.count += 1;
    g.carbonOffset += p.environmentalImpact?.carbonOffset || 0;
  });
  return Object.values(groups).sort((a, b) => b.carbonOffset - a.carbonOffset);
};

function HeroTotal({ value }) {
  const animated = useCountUp(value, { duration: 900 });
  return (
    <AppText variant="hero" color="#FFFFFF">
      {animated.toFixed(2)}
      <AppText variant="h3" color="rgba(255,255,255,0.75)">
        {' '}kg CO₂
      </AppText>
    </AppText>
  );
}

export default function ImpactScreen({ navigation }) {
  const { plants, isLoading } = usePlants();
  const { theme } = useTheme();
  const c = theme.colors;
  const summary = useMemo(() => summarizeGarden(plants), [plants]);
  const byType = useMemo(() => impactByType(plants), [plants]);
  const potential = useMemo(() => plants.reduce((sum, p) => sum + computeFullGrowthImpact(p.type).carbonOffset, 0), [plants]);
  const maxType = Math.max(0.0001, ...byType.map((t) => t.carbonOffset));
  const sortedPlants = useMemo(
    () => [...plants].sort((a, b) => (b.environmentalImpact?.carbonOffset || 0) - (a.environmentalImpact?.carbonOffset || 0)),
    [plants]
  );

  return (
    <AppScreen withTabBar>
      <AppText variant="overline" tone="accent" style={{ marginTop: theme.space.base }}>
        Impact
      </AppText>
      <AppText variant="h1" accessibilityRole="header" style={{ marginTop: 4 }}>
        Your garden's footprint
      </AppText>
      <AppText variant="body" tone="secondary" style={{ marginTop: 6 }}>
        Estimates from the growth stage of each virtual plant.
      </AppText>

      {isLoading ? (
        <View style={{ marginTop: theme.space.xl }}>
          <SkeletonBlock height={180} radius={theme.radius.xxl} />
          <SkeletonBlock height={110} radius={theme.radius.lg} style={{ marginTop: 12 }} />
        </View>
      ) : plants.length === 0 ? (
        <EmptyState
          style={{ marginTop: theme.space.xxl }}
          illustration={<Icon name="globe" size={56} color={c.accentStrong} />}
          title="No impact yet"
          message="Plant a seed and its estimated CO₂ and oxygen figures will appear here as it grows."
          actionLabel="Plant a seed"
          actionIcon="sprout"
          onAction={() => navigation.navigate('Purchase')}
        />
      ) : (
        <>
          <Animated.View entering={FadeInDown.duration(400)}>
            <LinearGradient colors={c.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { borderRadius: theme.radius.xxl, marginTop: theme.space.xl }, theme.mode === 'dark' && styles.heroDark]}>
              <AppText variant="overline" color="#B7E4A1">
                Estimated CO₂ offset
              </AppText>
              <HeroTotal value={summary.carbonOffset} />
              <AppText variant="callout" color="rgba(255,255,255,0.8)" style={{ marginTop: 4 }}>
                Across {summary.total} {summary.total === 1 ? 'plant' : 'plants'} · up to {potential.toFixed(2)} kg once all are fully grown
              </AppText>
              <ProgressBar
                progress={potential > 0 ? summary.carbonOffset / potential : 0}
                height={8}
                color="#B7E4A1"
                trackColor="rgba(255,255,255,0.15)"
                style={{ marginTop: theme.space.base }}
                accessibilityLabel="Share of full-growth estimate reached"
              />
            </LinearGradient>
          </Animated.View>

          <View style={{ flexDirection: 'row', marginTop: theme.space.md }}>
            <StatTile icon="wind" iconColor={c.waterText} value={summary.oxygenProduced} decimals={2} unit="kg" label="Oxygen (est.)" style={{ marginRight: theme.space.md }} />
            <StatTile icon="tree" value={summary.treesEquivalent} decimals={3} label="Tree-years equivalent" />
          </View>

          <SectionHeader title="By plant type" style={{ marginTop: theme.space.xxl }} />
          <Surface padding="lg" radius="xl">
            {byType.map((t, i) => {
              const entry = PLANT_CATALOG.find((p) => p.name === t.type);
              return (
                <View key={t.type} style={[styles.typeRow, i > 0 && { marginTop: theme.space.base }]}>
                  <View style={[styles.typeArt, { backgroundColor: c.surfaceAlt }]}>
                    <PlantArt type={t.type} stage={MAX_STAGE} color={entry?.color || t.color} size={34} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={styles.between}>
                      <AppText variant="title">
                        {t.type} <AppText variant="caption" tone="muted">× {t.count}</AppText>
                      </AppText>
                      <AppText variant="callout" tone="secondary">
                        {t.carbonOffset.toFixed(2)} kg
                      </AppText>
                    </View>
                    <ProgressBar progress={t.carbonOffset / maxType} height={6} style={{ marginTop: 6 }} accessibilityLabel={`${t.type} share`} />
                  </View>
                </View>
              );
            })}
          </Surface>

          <SectionHeader title="Per plant" style={{ marginTop: theme.space.xxl }} />
          <Surface padding="sm" radius="xl">
            {sortedPlants.map((p, i) => (
              <PressableScale
                key={p.id}
                onPress={() => navigation.navigate('PlantDetail', { plant: p })}
                accessibilityLabel={`${p.name}, ${(p.environmentalImpact?.carbonOffset || 0).toFixed(2)} kilograms CO2`}
                accessibilityHint="Opens plant details"
                style={[styles.plantRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.divider }]}
              >
                <View style={{ flex: 1 }}>
                  <AppText variant="title" numberOfLines={1}>
                    {p.name}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {getStageName(p.growthStage)} · stage {p.growthStage}/{MAX_STAGE}
                  </AppText>
                </View>
                <AppText variant="bodyStrong">{(p.environmentalImpact?.carbonOffset || 0).toFixed(2)} kg</AppText>
                <Icon name="chevronRight" size={18} color={c.textMuted} style={{ marginLeft: 6 }} />
              </PressableScale>
            ))}
          </Surface>

          <Surface tone="sunken" padding="lg" radius="xl" shadow="none" style={{ marginTop: theme.space.xxl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Icon name="info" size={18} color={c.accentStrong} />
              <AppText variant="title" style={{ marginLeft: 8 }}>
                How we estimate
              </AppText>
            </View>
            <AppText variant="callout" tone="secondary">
              Each type has a CO₂ figure that scales with its growth stage (stage ÷ 10). Oxygen is CO₂ × {OXYGEN_FACTOR}, and tree-years divide CO₂ by {KG_CO2_PER_TREE} kg, roughly what one tree absorbs in a year.
            </AppText>
            <AppText variant="caption" tone="muted" style={{ marginTop: 10 }}>
              GrowDollar plants are virtual. These numbers are illustrative in-game estimates, not measured carbon offsets, and no real trees are planted.
            </AppText>
          </Surface>
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: { padding: 22 },
  heroDark: { borderWidth: 1, borderColor: 'rgba(183,228,161,0.18)' },
  typeRow: { flexDirection: 'row', alignItems: 'center' },
  typeArt: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  plantRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 12, minHeight: 56 },
});
