import React from 'react';
import { View } from 'react-native';
import ProgressRing from '../ui/ProgressRing';
import AppText from '../ui/AppText';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

const META = {
  water: { label: 'Water', icon: 'droplet' },
  sunlight: { label: 'Sunlight', icon: 'sun' },
  care: { label: 'Care', icon: 'heart' },
};

// Ring for one health metric (water / sunlight / care).
export default function HealthIndicator({ metric, value, size = 64 }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const color = { water: c.water, sunlight: c.sunlight, care: c.care }[metric];
  const low = value < 50;
  return (
    <View style={{ alignItems: 'center' }}>
      <ProgressRing
        progress={value / 100}
        size={size}
        strokeWidth={6}
        colors={[color, color]}
        accessibilityLabel={`${META[metric].label} ${Math.round(value)} percent`}
      >
        <Icon name={META[metric].icon} size={size * 0.32} color={color} />
      </ProgressRing>
      <AppText variant="bodyStrong" style={{ marginTop: 6 }} color={low ? c.danger : c.text}>
        {Math.round(value)}%
      </AppText>
      <AppText variant="caption" tone="muted">
        {META[metric].label}
      </AppText>
    </View>
  );
}

// Compact dots for cards: one dot per metric, coloured by level.
export function HealthDots({ health }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const color = (v) => (v >= 80 ? c.success : v >= 50 ? c.sunlight : c.danger);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }} accessible accessibilityLabel={`Water ${Math.round(health.water)}%, sunlight ${Math.round(health.sunlight)}%, care ${Math.round(health.care)}%`}>
      {['water', 'sunlight', 'care'].map((m) => (
        <View key={m} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
          <Icon name={META[m].icon} size={12} color={color(health[m])} />
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color(health[m]), marginLeft: 2 }} />
        </View>
      ))}
    </View>
  );
}
