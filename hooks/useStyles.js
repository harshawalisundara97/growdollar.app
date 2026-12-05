import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

// Memoised theme-aware StyleSheet: `const styles = useStyles(createStyles)`.
// Rebuilds only when the theme changes instead of on every render.
export default function useStyles(factory, deps = []) {
  const { theme } = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => StyleSheet.create(factory(theme)), [theme, ...deps]);
}
