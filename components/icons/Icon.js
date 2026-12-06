import React from 'react';
import Svg, { Path, Circle, Rect, Line, Polyline } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';

// GrowDollar icon set: 24×24 grid, 1.8 stroke, round caps/joins.
// Authored for this app (no third-party icon font) so it renders the same
// on iOS and Android instead of platform emoji.
const ICONS = {
  garden: (p) => (
    <>
      <Path d="M12 21v-8" {...p} />
      <Path d="M12 13c0-4.4 3-7.6 7.5-8-0.2 4.6-3.2 8-7.5 8z" {...p} />
      <Path d="M12 15.5C12 12 9.6 9.4 5.5 9c0.1 3.8 2.6 6.5 6.5 6.5z" {...p} />
      <Path d="M5 21h14" {...p} />
    </>
  ),
  leaf: (p) => (
    <>
      <Path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15" {...p} />
      <Path d="M5 19l8-8" {...p} />
    </>
  ),
  sprout: (p) => (
    <>
      <Path d="M12 20v-7" {...p} />
      <Path d="M12 13c0-3.3-2.4-6-6.5-6 0 3.4 2.6 6 6.5 6z" {...p} />
      <Path d="M12 11c0-3.3 2.4-6 6.5-6 0 3.4-2.6 6-6.5 6z" {...p} />
      <Path d="M7 20h10" {...p} />
    </>
  ),
  globe: (p) => (
    <>
      <Circle cx="12" cy="12" r="9" {...p} />
      <Path d="M3 12h18" {...p} />
      <Path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" {...p} />
    </>
  ),
  scan: (p) => (
    <>
      <Path d="M4 8V6a2 2 0 0 1 2-2h2" {...p} />
      <Path d="M16 4h2a2 2 0 0 1 2 2v2" {...p} />
      <Path d="M20 16v2a2 2 0 0 1-2 2h-2" {...p} />
      <Path d="M8 20H6a2 2 0 0 1-2-2v-2" {...p} />
      <Path d="M12 16v-4" {...p} />
      <Path d="M12 12c0-2 1.4-3.5 3.5-3.5 0 2-1.4 3.5-3.5 3.5z" {...p} />
      <Path d="M12 13c0-1.7-1.2-3-3-3 0 1.7 1.2 3 3 3z" {...p} />
    </>
  ),
  user: (p) => (
    <>
      <Circle cx="12" cy="8" r="4" {...p} />
      <Path d="M4 20c1.3-3.5 4.4-5.5 8-5.5s6.7 2 8 5.5" {...p} />
    </>
  ),
  plus: (p) => (
    <>
      <Line x1="12" y1="5" x2="12" y2="19" {...p} />
      <Line x1="5" y1="12" x2="19" y2="12" {...p} />
    </>
  ),
  droplet: (p) => <Path d="M12 3.5c3.6 4.2 6 7.4 6 10.4a6 6 0 0 1-12 0c0-3 2.4-6.2 6-10.4z" {...p} />,
  sun: (p) => (
    <>
      <Circle cx="12" cy="12" r="4" {...p} />
      <Path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" {...p} />
    </>
  ),
  sparkle: (p) => (
    <>
      <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" {...p} />
      <Path d="M19 16l0.7 1.8 1.8 0.7-1.8 0.7L19 21l-0.7-1.8-1.8-0.7 1.8-0.7z" {...p} />
    </>
  ),
  heart: (p) => (
    <Path d="M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" {...p} />
  ),
  clock: (p) => (
    <>
      <Circle cx="12" cy="12" r="9" {...p} />
      <Polyline points="12 7 12 12 15.5 14" {...p} />
    </>
  ),
  chevronLeft: (p) => <Polyline points="15 5 8 12 15 19" {...p} />,
  chevronRight: (p) => <Polyline points="9 5 16 12 9 19" {...p} />,
  arrowRight: (p) => (
    <>
      <Line x1="5" y1="12" x2="19" y2="12" {...p} />
      <Polyline points="13 6 19 12 13 18" {...p} />
    </>
  ),
  close: (p) => (
    <>
      <Line x1="6" y1="6" x2="18" y2="18" {...p} />
      <Line x1="18" y1="6" x2="6" y2="18" {...p} />
    </>
  ),
  check: (p) => <Polyline points="5 12.5 10 17.5 19 7" {...p} />,
  checkCircle: (p) => (
    <>
      <Circle cx="12" cy="12" r="9" {...p} />
      <Polyline points="8 12.5 11 15.5 16.5 9.5" {...p} />
    </>
  ),
  eye: (p) => (
    <>
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" {...p} />
      <Circle cx="12" cy="12" r="3" {...p} />
    </>
  ),
  eyeOff: (p) => (
    <>
      <Path d="M9.9 5.7A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4" {...p} />
      <Path d="M14.1 14.2a3 3 0 0 1-4.2-4.3" {...p} />
      <Path d="M6.4 7.2C3.9 8.9 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.2-1" {...p} />
      <Line x1="3" y1="3" x2="21" y2="21" {...p} />
    </>
  ),
  mail: (p) => (
    <>
      <Rect x="3" y="5" width="18" height="14" rx="2.5" {...p} />
      <Polyline points="3.5 6.5 12 13 20.5 6.5" {...p} />
    </>
  ),
  lock: (p) => (
    <>
      <Rect x="4.5" y="10.5" width="15" height="10" rx="2.5" {...p} />
      <Path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" {...p} />
    </>
  ),
  logout: (p) => (
    <>
      <Path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14" {...p} />
      <Polyline points="9 8 5 12 9 16" {...p} />
      <Line x1="5" y1="12" x2="15" y2="12" {...p} />
    </>
  ),
  trash: (p) => (
    <>
      <Path d="M4 7h16" {...p} />
      <Path d="M9 7V4.5h6V7" {...p} />
      <Path d="M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7" {...p} />
    </>
  ),
  camera: (p) => (
    <>
      <Path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.5-2h4.6l1.5 2h1.7A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" {...p} />
      <Circle cx="12" cy="12.5" r="3.5" {...p} />
    </>
  ),
  image: (p) => (
    <>
      <Rect x="3.5" y="4.5" width="17" height="15" rx="2.5" {...p} />
      <Circle cx="9" cy="10" r="1.8" {...p} />
      <Polyline points="20.5 16 15.5 11 6 19.5" {...p} />
    </>
  ),
  mapPin: (p) => (
    <>
      <Path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" {...p} />
      <Circle cx="12" cy="10" r="2.5" {...p} />
    </>
  ),
  moon: (p) => <Path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" {...p} />,
  monitor: (p) => (
    <>
      <Rect x="5" y="2.5" width="14" height="19" rx="3" {...p} />
      <Line x1="10.5" y1="18.5" x2="13.5" y2="18.5" {...p} />
    </>
  ),
  alert: (p) => (
    <>
      <Path d="M10.3 4.3L2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z" {...p} />
      <Line x1="12" y1="9.5" x2="12" y2="13.5" {...p} />
      <Line x1="12" y1="17" x2="12.01" y2="17" {...p} />
    </>
  ),
  info: (p) => (
    <>
      <Circle cx="12" cy="12" r="9" {...p} />
      <Line x1="12" y1="11" x2="12" y2="16.5" {...p} />
      <Line x1="12" y1="7.8" x2="12.01" y2="7.8" {...p} />
    </>
  ),
  wind: (p) => (
    <>
      <Path d="M3 9h11a3 3 0 1 0-3-3" {...p} />
      <Path d="M3 14h15a3 3 0 1 1-3 3" {...p} />
      <Path d="M3 19h6" {...p} />
    </>
  ),
  tree: (p) => (
    <>
      <Path d="M12 21v-5" {...p} />
      <Path d="M12 3l5.5 7h-2.5l4 5H5l4-5H6.5z" {...p} />
    </>
  ),
  cloud: (p) => <Path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5 3.8 3.8 0 0 1-.5 7.5z" {...p} />,
  award: (p) => (
    <>
      <Circle cx="12" cy="9" r="5.5" {...p} />
      <Polyline points="8.5 13.5 7 21 12 18.5 17 21 15.5 13.5" {...p} />
    </>
  ),
  calendar: (p) => (
    <>
      <Rect x="3.5" y="5" width="17" height="15.5" rx="2.5" {...p} />
      <Line x1="3.5" y1="10" x2="20.5" y2="10" {...p} />
      <Line x1="8" y1="3" x2="8" y2="7" {...p} />
      <Line x1="16" y1="3" x2="16" y2="7" {...p} />
    </>
  ),
  filter: (p) => (
    <>
      <Line x1="4" y1="7" x2="20" y2="7" {...p} />
      <Line x1="7" y1="12" x2="17" y2="12" {...p} />
      <Line x1="10" y1="17" x2="14" y2="17" {...p} />
    </>
  ),
  refresh: (p) => (
    <>
      <Path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" {...p} />
      <Polyline points="4 3.5 4 8 8.5 8" {...p} />
      <Path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" {...p} />
      <Polyline points="20 20.5 20 16 15.5 16" {...p} />
    </>
  ),
  card: (p) => (
    <>
      <Rect x="3" y="5.5" width="18" height="13" rx="2.5" {...p} />
      <Line x1="3" y1="10" x2="21" y2="10" {...p} />
      <Line x1="7" y1="14.5" x2="10" y2="14.5" {...p} />
    </>
  ),
  shield: (p) => (
    <>
      <Path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z" {...p} />
      <Polyline points="9 12 11.2 14.2 15.5 9.8" {...p} />
    </>
  ),
};

export const ICON_NAMES = Object.keys(ICONS);

export default function Icon({ name, size = 22, color, strokeWidth = 1.8, fill = 'none', style, accessibilityLabel }) {
  const { theme } = useTheme();
  const render = ICONS[name];
  if (!render) return null;
  const stroke = color || theme.colors.text;
  const props = {
    stroke,
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill,
  };
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={[{ flexShrink: 0 }, style]}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
    >
      {render(props)}
    </Svg>
  );
}
