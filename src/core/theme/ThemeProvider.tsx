import React, { createContext, useContext, useMemo } from 'react';
import { ColorSchemePreference, LayoutConfig } from '@shared/types';
import { buildThemeTokens, ThemeTokens } from './tokens';

const ThemeContext = createContext<ThemeTokens | null>(null);

interface ThemeProviderProps {
  config: LayoutConfig;
  colorScheme: ColorSchemePreference;
  children: React.ReactNode;
}

export function ThemeProvider({ config, colorScheme, children }: ThemeProviderProps) {
  const tokens = useMemo(
    () => buildThemeTokens(config, colorScheme),
    [config, colorScheme]
  );

  return <ThemeContext.Provider value={tokens}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeTokens {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
