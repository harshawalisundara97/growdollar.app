import React from 'react';
import PressableScale from './PressableScale';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

// Circular icon button with a 44pt+ touch target.
export default function IconButton({ icon, onPress, accessibilityLabel, variant = 'surface', size = 44, iconSize = 20, color, style }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const bg = {
    surface: c.surface,
    glass: c.glass,
    dark: 'rgba(8,26,18,0.45)',
    accent: c.accent,
    transparent: 'transparent',
  }[variant];
  const fg = color || (variant === 'dark' ? '#FFFFFF' : variant === 'accent' ? c.onAccent : c.text);
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      scaleTo={0.9}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: variant === 'glass' ? 1 : 0,
          borderColor: c.glassBorder,
        },
        variant === 'surface' && theme.shadow.sm,
        style,
      ]}
    >
      <Icon name={icon} size={iconSize} color={fg} />
    </PressableScale>
  );
}
