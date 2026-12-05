// GrowDollar design tokens — single source for the visual language.
// Colours that change between light/dark live in ./colors.js; everything
// else (scale, type, motion) is theme-independent and lives here.

export const palette = {
  forest950: '#081A12',
  forest900: '#10291E', // Forest Green (brand primary)
  forest800: '#163826',
  forest700: '#1D4932', // Deep Green (brand secondary)
  moss600: '#2F6B43',
  moss500: '#3E7F52',
  lime300: '#B7E4A1', // Nature Lime (accent)
  lime200: '#CFEDBF',
  lime100: '#E5F5DC',
  cream100: '#F2F0E6', // Natural Cream (light background)
  cream50: '#F8F7F1',
  sage200: '#DCE8D7', // Soft Sage
  sage300: '#C6D8BF',
  white: '#FFFFFF',
  ink: '#10291E',
  inkMuted: '#4A6455',
  mist: '#9FB8A8',
  water: '#4FA8D8',
  waterDeep: '#1F6E9C',
  sun: '#E8B04B',
  sunDeep: '#A86F0E',
  bloom: '#F08CA8',
  coral: '#FF8A73',
  clay: '#B4432F',
  soil: '#5B3F2A',
  soilDark: '#3B2817',
  gold: '#F4C95D',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 56,
};

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 36,
  pill: 999,
};

export const iconSize = {
  xs: 14,
  sm: 18,
  md: 22,
  lg: 26,
  xl: 32,
};

// Font family names registered in theme/fonts.js. One family per weight:
// Android ignores fontWeight for custom fonts.
export const fontFamily = {
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  displayItalic: 'Fraunces_400Regular_Italic',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
};

// Type scale. `family` refers to keys of fontFamily.
export const typography = {
  hero: { family: 'displayBold', fontSize: 38, lineHeight: 44, letterSpacing: -0.6 },
  h1: { family: 'display', fontSize: 30, lineHeight: 36, letterSpacing: -0.4 },
  h2: { family: 'display', fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  h3: { family: 'bodySemiBold', fontSize: 18, lineHeight: 24, letterSpacing: -0.1 },
  title: { family: 'bodySemiBold', fontSize: 16, lineHeight: 22 },
  body: { family: 'body', fontSize: 15, lineHeight: 22 },
  bodyStrong: { family: 'bodySemiBold', fontSize: 15, lineHeight: 22 },
  callout: { family: 'bodyMedium', fontSize: 14, lineHeight: 20 },
  caption: { family: 'body', fontSize: 13, lineHeight: 18 },
  overline: { family: 'bodySemiBold', fontSize: 11, lineHeight: 14, letterSpacing: 1.2, textTransform: 'uppercase' },
  button: { family: 'bodySemiBold', fontSize: 16, lineHeight: 20, letterSpacing: 0.1 },
  stat: { family: 'displayBold', fontSize: 28, lineHeight: 32, letterSpacing: -0.5 },
  statSmall: { family: 'bodyBold', fontSize: 18, lineHeight: 22 },
  italic: { family: 'displayItalic', fontSize: 16, lineHeight: 22 },
};

export const motion = {
  duration: {
    instant: 120,
    fast: 200,
    base: 320,
    slow: 600,
    slower: 1200,
  },
  spring: {
    gentle: { damping: 18, stiffness: 160 },
    snappy: { damping: 15, stiffness: 260 },
    bouncy: { damping: 10, stiffness: 180 },
  },
  pressScale: 0.97,
  stagger: 60,
};

// Minimum touch target (Apple HIG 44pt, Material 48dp → use 48).
export const touchTarget = 48;
