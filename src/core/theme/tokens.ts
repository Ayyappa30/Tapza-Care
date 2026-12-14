import { ColorSchemePreference, FestivalConfig, LayoutConfig } from '@shared/types';
import { hexWithAlpha, mixHexColors, pickReadableTextColor } from '@shared/utils';

export interface ThemeTokens {
  isDark: boolean;
  festival?: FestivalConfig;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    surfaceAlt: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    onPrimary: string;
    onSecondary: string;
    onAccent: string;
    border: string;
    success: string;
    successSurface: string;
    warning: string;
    warningSurface: string;
    error: string;
    errorSurface: string;
    skeletonBase: string;
    skeletonHighlight: string;
    scrim: string;
    tabBarBg: string;
    cardShadow: string;
  };
  spacing: {
    xxs: number;
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    pill: number;
  };
  typography: {
    hero: number;
    h1: number;
    h2: number;
    h3: number;
    body: number;
    caption: number;
    micro: number;
  };
  touchTarget: {
    min: number;
  };
}

const CONTRAST_LIGHT = '#FFFFFF';
const CONTRAST_DARK = '#111817';
const SEMANTIC_SUCCESS = '#15803D';
const SEMANTIC_WARNING = '#B45309';
const SEMANTIC_ERROR = '#B91C1C';
const DARK_FALLBACK_BG = '#0E1716';
const DARK_FALLBACK_SURFACE = '#182422';
const DARK_FALLBACK_TEXT = '#F2FAF8';
const DARK_FALLBACK_MUTED = '#A8BDB9';

export function buildThemeTokens(
  config: LayoutConfig,
  scheme: ColorSchemePreference
): ThemeTokens {
  const isDark = scheme === 'dark';
  const activePalette = isDark
    ? config.darkTheme ?? {
        primary: mixHexColors(config.theme.primary, CONTRAST_LIGHT, 0.25),
        secondary: mixHexColors(config.theme.secondary, CONTRAST_LIGHT, 0.2),
        background: DARK_FALLBACK_BG,
        surface: DARK_FALLBACK_SURFACE,
        textPrimary: DARK_FALLBACK_TEXT,
        textSecondary: DARK_FALLBACK_MUTED,
        accent: mixHexColors(config.theme.accent, CONTRAST_LIGHT, 0.2),
      }
    : config.theme;

  const surfaceAlt = isDark
    ? mixHexColors(activePalette.surface, activePalette.primary, 0.14)
    : mixHexColors(activePalette.surface, activePalette.primary, 0.06);

  const border = hexWithAlpha(activePalette.textSecondary, isDark ? 0.24 : 0.18);
  const success = isDark
    ? mixHexColors(SEMANTIC_SUCCESS, CONTRAST_LIGHT, 0.35)
    : SEMANTIC_SUCCESS;
  const warning = isDark
    ? mixHexColors(SEMANTIC_WARNING, CONTRAST_LIGHT, 0.35)
    : SEMANTIC_WARNING;
  const error = isDark
    ? mixHexColors(SEMANTIC_ERROR, CONTRAST_LIGHT, 0.35)
    : SEMANTIC_ERROR;

  const skeletonBase = isDark
    ? mixHexColors(activePalette.surface, activePalette.textSecondary, 0.14)
    : mixHexColors(activePalette.background, activePalette.textSecondary, 0.14);
  const skeletonHighlight = isDark
    ? mixHexColors(activePalette.surface, activePalette.textSecondary, 0.28)
    : mixHexColors(activePalette.surface, activePalette.background, 0.5);

  return {
    isDark,
    ...(config.theme.festival ? { festival: config.theme.festival } : {}),
    colors: {
      primary: activePalette.primary,
      secondary: activePalette.secondary,
      background: activePalette.background,
      surface: activePalette.surface,
      surfaceAlt,
      textPrimary: activePalette.textPrimary,
      textSecondary: activePalette.textSecondary,
      accent: activePalette.accent,
      onPrimary: pickReadableTextColor(activePalette.primary, CONTRAST_LIGHT, CONTRAST_DARK),
      onSecondary: pickReadableTextColor(activePalette.secondary, CONTRAST_LIGHT, CONTRAST_DARK),
      onAccent: pickReadableTextColor(activePalette.accent, CONTRAST_LIGHT, CONTRAST_DARK),
      border,
      success,
      successSurface: hexWithAlpha(success, isDark ? 0.2 : 0.12),
      warning,
      warningSurface: hexWithAlpha(warning, isDark ? 0.22 : 0.12),
      error,
      errorSurface: hexWithAlpha(error, isDark ? 0.22 : 0.12),
      skeletonBase,
      skeletonHighlight,
      scrim: hexWithAlpha(CONTRAST_DARK, 0.55),
      tabBarBg: activePalette.surface,
      cardShadow: hexWithAlpha(CONTRAST_DARK, isDark ? 0.4 : 0.08),
    },
    spacing: {
      xxs: 4,
      xs: 8,
      sm: 12,
      md: 16,
      lg: 20,
      xl: 24,
      xxl: 32,
    },
    radius: {
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      pill: 999,
    },
    typography: {
      hero: 26,
      h1: 22,
      h2: 18,
      h3: 16,
      body: 15,
      caption: 13,
      micro: 11,
    },
    touchTarget: {
      min: 48,
    },
  };
}
