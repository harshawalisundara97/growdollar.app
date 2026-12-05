import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

// Rounded content surface. `tone`: elevated | sunken | alt | glass | outline
export default function Surface({ tone = 'elevated', padding = 'base', radius = 'lg', shadow = 'sm', style, children, ...rest }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const bg = { elevated: c.elevated, sunken: c.sunken, alt: c.surfaceAlt, glass: c.glass, outline: 'transparent' }[tone];
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: bg,
          borderRadius: theme.radius[radius],
          padding: theme.space[padding] ?? padding,
        },
        (tone === 'glass' || tone === 'outline' || theme.mode === 'dark') && { borderWidth: 1, borderColor: tone === 'glass' ? c.glassBorder : c.border },
        tone === 'elevated' && theme.shadow[shadow],
        style,
      ]}
    >
      {children}
    </View>
  );
}
