import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();
const THEME_KEY = 'siwa-theme-preference';

const palettes = {
  light: {
    mode: 'light',
    background: '#F8F8F8',
    surface: '#fff',
    text: '#000',
    muted: '#555',
  },
  dark: {
    mode: 'dark',
    background: '#111827',
    surface: '#1F2937',
    text: '#F9FAFB',
    muted: '#D1D5DB',
  },
};

export function ThemeProvider({ children }) {
  const deviceScheme = useColorScheme();
  const [preference, setPreferenceState] = useState('system');

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((saved) => {
      if (['system', 'light', 'dark'].includes(saved)) {
        setPreferenceState(saved);
      }
    });
  }, []);

  const mode = preference === 'system' ? deviceScheme || 'light' : preference;

  const setPreference = async (nextPreference) => {
    setPreferenceState(nextPreference);
    await AsyncStorage.setItem(THEME_KEY, nextPreference);
  };

  const value = useMemo(
    () => ({
      preference,
      setPreference,
      colors: palettes[mode] || palettes.light,
      isDark: mode === 'dark',
    }),
    [mode, preference]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
