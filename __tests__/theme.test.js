import { buildTheme } from '../theme';
import { palette } from '../theme/tokens';

// WCAG relative luminance contrast.
const lum = (hex) => {
  const v = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe.each(['light', 'dark'])('%s theme', (mode) => {
  const theme = buildTheme(mode);
  const c = theme.colors;

  it('keeps legacy colour keys used by older code', () => {
    ['primary', 'background', 'surface', 'text', 'textSecondary', 'textMuted', 'border', 'danger', 'water', 'sunlight', 'care'].forEach((k) =>
      expect(c[k]).toBeTruthy()
    );
    expect(theme.spacing.md).toBeDefined();
    expect(theme.space.base).toBe(16);
  });

  it('meets WCAG AA (4.5:1) for body and secondary text', () => {
    expect(contrast(c.text, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.textSecondary, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.text, c.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it('meets 3:1 for muted captions and the primary accent', () => {
    expect(contrast(c.textMuted, c.background)).toBeGreaterThanOrEqual(3);
    expect(contrast(c.accentStrong, c.background)).toBeGreaterThanOrEqual(3);
  });

  it('uses Fraunces for display and Inter for body text', () => {
    expect(theme.typography.h1.fontFamily).toMatch(/^Fraunces/);
    expect(theme.typography.body.fontFamily).toMatch(/^Inter/);
  });
});

it('uses the approved brand palette', () => {
  expect(palette.forest900.toUpperCase()).toBe('#10291E');
  expect(palette.forest700.toUpperCase()).toBe('#1D4932');
  expect(palette.lime300.toUpperCase()).toBe('#B7E4A1');
  expect(palette.cream100.toUpperCase()).toBe('#F2F0E6');
});
