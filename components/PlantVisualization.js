import React from 'react';
import { View } from 'react-native';
import PlantArt from './plants/PlantArt';

// Backwards-compatible wrapper around the redesigned PlantArt.
// Prefer <PlantScene> for full environments.
export default function PlantVisualization({ plantType, growthStage, color, size = 200 }) {
  return (
    <View style={{ width: size, height: size }}>
      <PlantArt type={plantType} stage={growthStage} color={color} size={size} />
    </View>
  );
}
