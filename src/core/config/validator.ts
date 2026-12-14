import {
  ConfigTab,
  DarkThemeOverrides,
  FestivalConfig,
  LayoutConfig,
  LayoutSection,
  SectionBackground,
  TabScreen,
  ThemeColors,
} from '@shared/types';
import { parseHexColor } from '@shared/utils';

export type ValidationResult<T> =
  | { ok: true; data: T; warnings: string[] }
  | { ok: false; errors: string[] };

const VALID_SCREENS = new Set<TabScreen>(['home', 'bookings', 'prescriptions', 'profile']);
const VALID_BG_KINDS = new Set<SectionBackground['kind']>(['color', 'gradient', 'image']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidColorString(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;
  return parseHexColor(value) !== null;
}

function validateFestival(raw: unknown): FestivalConfig | null {
  if (!isRecord(raw)) return null;
  if (!isNonEmptyString(raw.name) || !isNonEmptyString(raw.greeting)) {
    return null;
  }
  const bannerImageUrl = typeof raw.bannerImageUrl === 'string' ? raw.bannerImageUrl : '';
  return {
    name: raw.name.trim(),
    greeting: raw.greeting.trim(),
    bannerImageUrl,
  };
}

function validateThemeColors(raw: unknown, errors: string[], prefix = 'theme'): ThemeColors | null {
  if (!isRecord(raw)) {
    errors.push(`${prefix} must be an object`);
    return null;
  }

  const requiredKeys = [
    'primary',
    'secondary',
    'background',
    'surface',
    'textPrimary',
    'textSecondary',
    'accent',
  ] as const;

  for (const key of requiredKeys) {
    if (!isValidColorString(raw[key])) {
      errors.push(`${prefix}.${key} must be a valid hex color`);
    }
  }

  if (errors.length > 0) return null;

  let festival: FestivalConfig | undefined;
  if (raw.festival !== undefined) {
    const parsedFestival = validateFestival(raw.festival);
    if (!parsedFestival) {
      errors.push(`${prefix}.festival must have non-empty name and greeting`);
      return null;
    }
    festival = parsedFestival;
  }

  return {
    primary: (raw.primary as string).trim(),
    secondary: (raw.secondary as string).trim(),
    background: (raw.background as string).trim(),
    surface: (raw.surface as string).trim(),
    textPrimary: (raw.textPrimary as string).trim(),
    textSecondary: (raw.textSecondary as string).trim(),
    accent: (raw.accent as string).trim(),
    ...(festival ? { festival } : {}),
  };
}

function validateDarkTheme(raw: unknown, warnings: string[]): DarkThemeOverrides | undefined {
  if (raw === undefined) return undefined;
  const errors: string[] = [];
  const parsed = validateThemeColors(raw, errors, 'darkTheme');
  if (!parsed) {
    warnings.push(`Ignored invalid darkTheme (${errors.join('; ')})`);
    return undefined;
  }
  return {
    primary: parsed.primary,
    secondary: parsed.secondary,
    background: parsed.background,
    surface: parsed.surface,
    textPrimary: parsed.textPrimary,
    textSecondary: parsed.textSecondary,
    accent: parsed.accent,
  };
}

function validateTab(raw: unknown, index: number, errors: string[]): ConfigTab | null {
  if (!isRecord(raw)) {
    errors.push(`tabs[${index}] must be an object`);
    return null;
  }
  if (!isNonEmptyString(raw.id)) {
    errors.push(`tabs[${index}].id must be a non-empty string`);
    return null;
  }
  if (!isNonEmptyString(raw.label)) {
    errors.push(`tabs[${index}].label must be a non-empty string`);
    return null;
  }
  if (!isNonEmptyString(raw.icon)) {
    errors.push(`tabs[${index}].icon must be a non-empty string`);
    return null;
  }
  if (!isNonEmptyString(raw.screen) || !VALID_SCREENS.has(raw.screen as TabScreen)) {
    errors.push(`tabs[${index}].screen must be one of home|bookings|prescriptions|profile`);
    return null;
  }
  return {
    id: raw.id.trim(),
    label: raw.label.trim(),
    icon: raw.icon.trim(),
    screen: raw.screen as TabScreen,
  };
}

function validateSection(
  raw: unknown,
  index: number,
  warnings: string[]
): LayoutSection | null {
  if (!isRecord(raw)) {
    warnings.push(`Skipped malformed section at index ${index}`);
    return null;
  }
  if (!isNonEmptyString(raw.id) || !isNonEmptyString(raw.type)) {
    warnings.push(`Skipped section at index ${index}: missing id or type`);
    return null;
  }
  if (!isRecord(raw.background) || !isNonEmptyString(raw.background.kind)) {
    warnings.push(`Skipped section "${raw.id}": invalid background`);
    return null;
  }
  if (!VALID_BG_KINDS.has(raw.background.kind as SectionBackground['kind'])) {
    warnings.push(`Skipped section "${raw.id}": unknown background kind`);
    return null;
  }
  if (!isNonEmptyString(raw.background.value)) {
    warnings.push(`Skipped section "${raw.id}": empty background value`);
    return null;
  }

  const items = Array.isArray(raw.items) ? raw.items : [];
  const title = isNonEmptyString(raw.title) ? raw.title.trim() : undefined;

  // Unknown section.type is intentionally preserved so the UI renderer can safely return null.
  return {
    id: raw.id.trim(),
    type: raw.type.trim(),
    background: {
      kind: raw.background.kind as SectionBackground['kind'],
      value: raw.background.value.trim(),
    },
    ...(title ? { title } : {}),
    items,
  };
}

export function validateLayoutConfig(raw: unknown): ValidationResult<LayoutConfig> {
  if (!isRecord(raw)) {
    return { ok: false, errors: ['Config payload must be a JSON object'] };
  }

  const errors: string[] = [];
  const warnings: string[] = [];

  if (typeof raw.version !== 'number' || !Number.isFinite(raw.version) || raw.version <= 0) {
    errors.push('version must be a positive finite number');
  }

  const theme = validateThemeColors(raw.theme, errors, 'theme');

  if (!Array.isArray(raw.tabs) || raw.tabs.length === 0) {
    errors.push('tabs must be a non-empty array');
  }

  if (!Array.isArray(raw.sections)) {
    errors.push('sections must be an array');
  }

  if (errors.length > 0 || !theme) {
    return { ok: false, errors };
  }

  const tabs: ConfigTab[] = [];
  (raw.tabs as unknown[]).forEach((tabRaw, idx) => {
    const parsed = validateTab(tabRaw, idx, errors);
    if (parsed) tabs.push(parsed);
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const sections: LayoutSection[] = [];
  (raw.sections as unknown[]).forEach((secRaw, idx) => {
    const parsed = validateSection(secRaw, idx, warnings);
    if (parsed) sections.push(parsed);
  });

  const darkTheme = validateDarkTheme(raw.darkTheme, warnings);

  return {
    ok: true,
    data: {
      version: raw.version as number,
      theme,
      ...(darkTheme ? { darkTheme } : {}),
      tabs,
      sections,
    },
    warnings,
  };
}
