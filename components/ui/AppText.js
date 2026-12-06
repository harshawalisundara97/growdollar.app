import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const TONE = (colors) => ({
  default: colors.text,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  inverse: colors.textInverse,
  accent: colors.accentStrong,
  danger: colors.danger,
  onPrimary: colors.onPrimary,
  light: '#FFFFFF',
  lime: '#B7E4A1',
});

// Typography primitive. `variant` maps to the type scale in theme/tokens.js.
export default function AppText({ variant = 'body', tone = 'default', color, align, style, children, ...rest }) {
  const { theme } = useTheme();
  const base = theme.typography[variant] || theme.typography.body;
  return (
    <Text
      {...rest}
      style={[base, { color: color || TONE(theme.colors)[tone] || theme.colors.text }, align && { textAlign: align }, style]}
    >
      {children}
    </Text>
  );
}
