import React from 'react';
import { View } from 'react-native';
import AppText from './AppText';
import Icon from '../icons/Icon';
import useCountUp from '../../hooks/useCountUp';
import { useTheme } from '../../context/ThemeContext';

// Number + label tile (ImpactStat). Animates count-up; `decimals` controls format.
export default function StatTile({ icon, iconColor, value, decimals = 0, unit, label, tone = 'surface', style, compact = false }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const animated = useCountUp(Number(value) || 0);
  const onDark = tone === 'dark';
  const display = animated.toFixed(decimals);
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${Number(value || 0).toFixed(decimals)}${unit ? ` ${unit}` : ''}`}
      style={[
        {
          flex: 1,
          borderRadius: theme.radius.lg,
          padding: compact ? 12 : 16,
          backgroundColor: onDark ? 'rgba(255,255,255,0.08)' : c.elevated,
          borderWidth: onDark || theme.mode === 'dark' ? 1 : 0,
          borderColor: onDark ? 'rgba(183,228,161,0.18)' : c.border,
        },
        !onDark && theme.shadow.sm,
        style,
      ]}
    >
      {icon ? (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: onDark ? 'rgba(183,228,161,0.16)' : c.surfaceAlt,
            marginBottom: 10,
          }}
        >
          <Icon name={icon} size={17} color={iconColor || (onDark ? '#B7E4A1' : c.accentStrong)} />
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <AppText variant={compact ? 'statSmall' : 'stat'} color={onDark ? '#FFFFFF' : c.text}>
          {display}
        </AppText>
        {unit ? (
          <AppText variant="caption" color={onDark ? 'rgba(255,255,255,0.7)' : c.textMuted} style={{ marginLeft: 4 }}>
            {unit}
          </AppText>
        ) : null}
      </View>
      <AppText variant="caption" color={onDark ? 'rgba(255,255,255,0.75)' : c.textMuted} style={{ marginTop: 2 }} numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
}
