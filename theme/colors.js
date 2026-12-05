import { palette } from './tokens';

// Every key that existed before the redesign is kept (screens rely on them);
// new semantic keys are added below each block.

export const lightColors = {
  mode: 'light',

  primary: palette.forest700,
  primaryDark: palette.forest900,
  primaryLight: palette.lime300,
  accent: palette.lime300,

  background: palette.cream100,
  surface: palette.white,
  surfaceAlt: palette.sage200,
  card: palette.white,

  text: palette.ink,
  textSecondary: '#2E4A3B',
  textMuted: palette.inkMuted,
  textInverse: palette.white,

  border: 'rgba(16,41,30,0.10)',
  divider: 'rgba(16,41,30,0.08)',
  overlay: 'rgba(8,26,18,0.55)',

  success: palette.moss600,
  warning: palette.sunDeep,
  danger: palette.clay,
  info: palette.waterDeep,

  water: palette.water,
  sunlight: palette.sun,
  care: palette.bloom,

  skyDay: ['#CFE7F0', '#EAF3E6'],
  skyNight: ['#1B2F3A', '#2B4636'],

  // --- new semantic tokens -------------------------------------------------
  onPrimary: palette.white,
  accentStrong: palette.moss600, // accent used as text on light surfaces
  onAccent: palette.forest900,
  elevated: palette.white,
  sunken: palette.cream50,
  track: 'rgba(16,41,30,0.08)',
  glass: 'rgba(255,255,255,0.72)',
  glassBorder: 'rgba(255,255,255,0.9)',
  glassOnDark: 'rgba(16,41,30,0.42)',
  heroGradient: [palette.forest700, palette.forest900],
  sceneGround: [palette.moss500, palette.forest700],
  chip: palette.sage200,
  onChip: palette.forest900,
  shadow: '#10291E',
  tabBar: 'rgba(255,255,255,0.96)',
  waterText: palette.waterDeep,
  sunText: palette.sunDeep,
  careText: '#A23C5E',
};

export const darkColors = {
  mode: 'dark',

  primary: palette.lime300,
  primaryDark: palette.forest900,
  primaryLight: palette.lime200,
  accent: palette.lime300,

  background: '#0B1F16',
  surface: palette.forest900,
  surfaceAlt: palette.forest800,
  card: '#132F22',

  text: '#EEF3EC',
  textSecondary: '#C9D8CE',
  textMuted: palette.mist,
  textInverse: palette.forest900,

  border: 'rgba(183,228,161,0.14)',
  divider: 'rgba(183,228,161,0.10)',
  overlay: 'rgba(0,0,0,0.65)',

  success: palette.lime300,
  warning: palette.sun,
  danger: palette.coral,
  info: '#7CC4E8',

  water: '#7CC4E8',
  sunlight: palette.sun,
  care: palette.bloom,

  skyDay: ['#2A4A57', '#1D3A2C'],
  skyNight: ['#071119', '#10291E'],

  onPrimary: palette.forest900,
  accentStrong: palette.lime300,
  onAccent: palette.forest900,
  elevated: '#173828',
  sunken: '#0E241A',
  track: 'rgba(183,228,161,0.12)',
  glass: 'rgba(22,56,38,0.72)',
  glassBorder: 'rgba(183,228,161,0.18)',
  glassOnDark: 'rgba(8,26,18,0.5)',
  heroGradient: [palette.forest800, palette.forest950],
  sceneGround: [palette.forest700, palette.forest950],
  chip: palette.forest800,
  onChip: palette.lime200,
  shadow: '#000000',
  tabBar: 'rgba(16,41,30,0.96)',
  waterText: '#7CC4E8',
  sunText: palette.sun,
  careText: '#F4A6BD',
};
