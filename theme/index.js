import { Platform } from 'react-native';
import { lightColors, darkColors } from './colors';
import {
  palette,
  spacing,
  radius,
  iconSize,
  fontFamily,
  typography as typeScale,
  motion,
  touchTarget,
} from './tokens';

// Resolve the type scale into ready-to-spread RN text styles.
const resolveTypography = () => {
  const out = {};
  Object.entries(typeScale).forEach(([key, { family, ...rest }]) => {
    out[key] = { fontFamily: fontFamily[family], ...rest };
  });
  return out;
};

export const typography = resolveTypography();

export const shadow = (colors) => {
  const dark = colors.mode === 'dark';
  const base = (y, blur, opacity, elevation) =>
    Platform.select({
      android: { elevation },
      default: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: y },
        shadowOpacity: dark ? Math.min(opacity * 2.5, 0.6) : opacity,
        shadowRadius: blur,
      },
    });
  return {
    none: {},
    sm: base(2, 6, 0.06, 2),
    md: base(6, 16, 0.1, 5),
    lg: base(14, 30, 0.16, 10),
  };
};

export function buildTheme(mode) {
  const colors = mode === 'dark' ? darkColors : lightColors;
  return {
    mode,
    colors,
    palette,
    spacing: {
      ...spacing,
      // legacy aliases used by older screens
      md: spacing.base,
      lg: spacing.xl,
      xl: spacing.xxl,
    },
    space: spacing,
    radius,
    iconSize,
    fontFamily,
    typography,
    motion,
    touchTarget,
    shadow: shadow(colors),
  };
}

export { lightColors, darkColors, palette };
