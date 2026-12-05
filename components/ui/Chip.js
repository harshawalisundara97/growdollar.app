import React from 'react';
import { View } from 'react-native';
import AppText from './AppText';
import Icon from '../icons/Icon';
import PressableScale from './PressableScale';
import { useTheme } from '../../context/ThemeContext';

// Small pill label. Pass onPress to make it a selectable filter chip.
export default function Chip({ label, icon, selected = false, onPress, tone = 'default', style }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const tones = {
    default: { bg: c.chip, fg: c.onChip },
    glass: { bg: 'rgba(255,255,255,0.18)', fg: '#FFFFFF' },
    lime: { bg: c.accent, fg: c.onAccent },
    warning: { bg: theme.mode === 'dark' ? 'rgba(232,176,75,0.16)' : '#FBEBCB', fg: c.sunText },
    danger: { bg: theme.mode === 'dark' ? 'rgba(255,138,115,0.16)' : '#F7DCD5', fg: c.danger },
  };
  const t = selected ? { bg: c.primary, fg: c.onPrimary } : tones[tone];
  const body = (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: t.bg,
          borderRadius: theme.radius.pill,
          paddingHorizontal: 12,
          paddingVertical: onPress ? 9 : 5,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={14} color={t.fg} style={{ marginRight: 6 }} /> : null}
      <AppText variant={onPress ? 'callout' : 'caption'} color={t.fg} style={{ fontFamily: theme.fontFamily.bodySemiBold }}>
        {label}
      </AppText>
    </View>
  );
  if (!onPress) return body;
  return (
    <PressableScale onPress={onPress} accessibilityState={{ selected }} accessibilityLabel={label} hitSlop={{ top: 4, bottom: 4 }}>
      {body}
    </PressableScale>
  );
}
