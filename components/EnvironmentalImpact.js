import React from 'react';
import { View } from 'react-native';
import AppText from './ui/AppText';
import Surface from './ui/Surface';
import StatTile from './ui/StatTile';
import Icon from './icons/Icon';
import { useTheme } from '../context/ThemeContext';
import {
  computeEnvironmentalImpact,
  computeFullGrowthImpact,
  isFullyGrown,
  OXYGEN_FACTOR,
  KG_CO2_PER_TREE,
  getCatalogEntry,
  DEFAULT_CARBON_PER_STAGE,
} from '../utils/plantMath';

/**
 * Estimated impact of this virtual plant, using the app's existing formula
 * (carbon = base × stage / 10). These are in-game estimates, not measured
 * real-world offsets, and the copy says so.
 */
export default function EnvironmentalImpact({ plant }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const now = computeEnvironmentalImpact(plant.type, plant.growthStage ?? 0);
  const full = computeFullGrowthImpact(plant.type);
  const base = getCatalogEntry(plant.type)?.carbonPerStage ?? DEFAULT_CARBON_PER_STAGE;

  return (
    <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <Icon name="globe" size={20} color={c.accentStrong} />
        <AppText variant="h3" style={{ marginLeft: 8 }} accessibilityRole="header">
          Estimated impact
        </AppText>
      </View>
      <AppText variant="caption" tone="muted" style={{ marginBottom: theme.space.base }}>
        In-game estimate for this virtual plant at its current stage.
      </AppText>

      <View style={{ flexDirection: 'row' }}>
        <StatTile compact icon="cloud" value={now.carbonOffset} decimals={2} unit="kg" label="CO₂ offset" style={{ marginRight: 8 }} />
        <StatTile compact icon="wind" iconColor={c.waterText} value={now.oxygenProduced} decimals={2} unit="kg" label="Oxygen" style={{ marginRight: 8 }} />
        <StatTile compact icon="tree" value={now.treesEquivalent} decimals={3} label="Tree equiv." />
      </View>

      {!isFullyGrown(plant) ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: theme.space.base, padding: 12, borderRadius: theme.radius.md, backgroundColor: c.surfaceAlt }}>
          <Icon name="sprout" size={18} color={c.accentStrong} />
          <AppText variant="callout" style={{ marginLeft: 8, flex: 1 }}>
            At full growth: {full.carbonOffset.toFixed(2)} kg CO₂ · {full.oxygenProduced.toFixed(2)} kg oxygen
          </AppText>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: theme.space.base }}>
        <Icon name="info" size={16} color={c.textMuted} />
        <AppText variant="caption" tone="muted" style={{ marginLeft: 8, flex: 1 }}>
          How it's calculated: CO₂ = {base} kg ({plant.type}) × stage ÷ 10. Oxygen = CO₂ × {OXYGEN_FACTOR}. One tree ≈ {KG_CO2_PER_TREE} kg CO₂ a year.
        </AppText>
      </View>
    </Surface>
  );
}
