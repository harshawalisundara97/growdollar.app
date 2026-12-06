import React from 'react';
import { View } from 'react-native';
import ProgressRing from '../ui/ProgressRing';
import AppText from '../ui/AppText';
import { useTheme } from '../../context/ThemeContext';
import {
  MAX_STAGE,
  getStageName,
  stageProgress,
  msToNextStage,
  formatDuration,
  isFullyGrown,
} from '../../utils/plantMath';

// Live growth indicator: ring = progress within the current stage,
// centre = stage number, caption = countdown to the next stage.
export default function GrowthProgress({ plant, now, size = 132, showCaption = true }) {
  const { theme } = useTheme();
  const grown = isFullyGrown(plant);
  const progress = grown ? 1 : stageProgress(plant.purchasedAt, plant.growthStage, now);
  const remaining = msToNextStage(plant.purchasedAt, plant.growthStage, now);
  const nextName = grown ? null : getStageName(plant.growthStage + 1);
  return (
    <View style={{ alignItems: 'center' }}>
      <ProgressRing
        progress={progress}
        size={size}
        strokeWidth={size * 0.085}
        colors={grown ? ['#FFE08A', '#F4C95D'] : undefined}
        accessibilityLabel={
          grown ? 'Fully grown' : `Stage ${plant.growthStage} of ${MAX_STAGE}, next stage in ${formatDuration(remaining)}`
        }
      >
        <AppText variant="overline" tone="muted">
          Stage
        </AppText>
        <AppText variant="stat" style={{ fontSize: size * 0.26, lineHeight: size * 0.3 }}>
          {plant.growthStage}
          <AppText variant="title" tone="muted">
            /{MAX_STAGE}
          </AppText>
        </AppText>
      </ProgressRing>
      {showCaption ? (
        <View style={{ marginTop: theme.space.md, alignItems: 'center' }}>
          <AppText variant="title">{getStageName(plant.growthStage)}</AppText>
          <AppText variant="caption" tone="muted" style={{ marginTop: 2 }}>
            {grown ? 'Final stage reached' : remaining > 0 ? `${nextName} in ${formatDuration(remaining)}` : `${nextName} any moment now`}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
