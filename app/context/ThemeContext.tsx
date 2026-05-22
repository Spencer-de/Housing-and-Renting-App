// app/context/ThemeContext.tsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const lightColors = {
  bg: '#f1f5f9',
  surface: '#ffffff',
  surfaceAlt: '#f8fafc',
  text: '#0f172a',
  textSub: '#1e293b',
  textMuted: '#64748b',
  textFaint: '#94a3b8',
  border: '#f1f5f9',
  borderMid: '#e2e8f0',
  tabBg: '#ffffff',
  tabBorder: '#f1f5f9',
  statusBar: 'dark' as const,
  inputBg: '#f1f5f9',
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  bg: '#0f172a',
  surface: '#1e293b',
  surfaceAlt: '#162032',
  text: '#f8fafc',
  textSub: '#e2e8f0',
  textMuted: '#94a3b8',
  textFaint: '#64748b',
  border: '#263347',
  borderMid: '#334155',
  tabBg: '#1e293b',
  tabBorder: '#334155',
  statusBar: 'light' as const,
  inputBg: '#263347',
};

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('theme').then((val) => {
      if (val === 'dark') setIsDark(true);
    });
  }, []);

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem('theme', next ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors: isDark ? darkColors : lightColors }}>
      {children}
    </ThemeContext.Provider>
  );
};
