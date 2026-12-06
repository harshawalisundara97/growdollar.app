import React, { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildTheme } from '../theme';

const THEME_STORAGE_KEY = '@growdollar_theme_mode';
export const THEME_PREFERENCES = ['light', 'dark', 'system'];

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const systemMode = () => (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light');

export const ThemeProvider = ({ children }) => {
  // preference: what the user chose; mode: what is actually rendered
  const [preference, setPreference] = useState('system');
  const [systemScheme, setSystemScheme] = useState(systemMode());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (THEME_PREFERENCES.includes(saved)) {
          setPreference(saved);
        }
      } catch (e) {
        // fall back to system preference
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme === 'dark' ? 'dark' : 'light');
    });
    return () => sub?.remove?.();
  }, []);

  const mode = preference === 'system' ? systemScheme : preference;

  const setThemePreference = useCallback(async (next) => {
    if (!THEME_PREFERENCES.includes(next)) return;
    setPreference(next);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (e) {
      // non-fatal: preference applies for this session
    }
  }, []);

  // Back-compat API used by existing code.
  const setThemeMode = setThemePreference;
  const toggleTheme = useCallback(() => {
    setThemePreference(mode === 'dark' ? 'light' : 'dark');
  }, [mode, setThemePreference]);

  const theme = useMemo(() => buildTheme(mode), [mode]);

  const value = useMemo(
    () => ({ theme, mode, preference, setThemePreference, setThemeMode, toggleTheme, isLoaded }),
    [theme, mode, preference, setThemePreference, setThemeMode, toggleTheme, isLoaded]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
