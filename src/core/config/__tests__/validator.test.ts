import { FESTIVAL_DAY_CONFIG, NORMAL_DAY_CONFIG, validateLayoutConfig } from '../index';

describe('validateLayoutConfig', () => {
  it('accepts NORMAL_DAY_CONFIG and FESTIVAL_DAY_CONFIG without errors', () => {
    const normalResult = validateLayoutConfig(NORMAL_DAY_CONFIG);
    const festivalResult = validateLayoutConfig(FESTIVAL_DAY_CONFIG);

    expect(normalResult.ok).toBe(true);
    expect(festivalResult.ok).toBe(true);
    if (festivalResult.ok) {
      expect(festivalResult.data.theme.festival?.name).toBe('Sankranti Health Utsav');
    }
  });

  it('rejects non-object payloads and invalid versions', () => {
    expect(validateLayoutConfig(null).ok).toBe(false);
    expect(validateLayoutConfig({ ...NORMAL_DAY_CONFIG, version: -1 }).ok).toBe(false);
    expect(validateLayoutConfig({ ...NORMAL_DAY_CONFIG, version: 'abc' }).ok).toBe(false);
  });

  it('rejects missing or invalid hex colors in theme', () => {
    const badTheme = {
      ...NORMAL_DAY_CONFIG,
      theme: {
        ...NORMAL_DAY_CONFIG.theme,
        primary: 'not-a-color',
      },
    };
    const res = validateLayoutConfig(badTheme);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes('theme.primary'))).toBe(true);
    }
  });

  it('rejects empty tabs or unsupported tab screen targets', () => {
    const emptyTabs = { ...NORMAL_DAY_CONFIG, tabs: [] };
    expect(validateLayoutConfig(emptyTabs).ok).toBe(false);

    const badTabScreen = {
      ...NORMAL_DAY_CONFIG,
      tabs: [{ id: 't1', label: 'X', icon: 'home', screen: 'unknown_screen' }],
    };
    expect(validateLayoutConfig(badTabScreen).ok).toBe(false);
  });

  it('preserves unknown section.type values so UI can safely skip them', () => {
    const withUnknown = {
      ...NORMAL_DAY_CONFIG,
      sections: [
        ...NORMAL_DAY_CONFIG.sections,
        {
          id: 'future-widget',
          type: 'ai_symptom_checker_v9',
          background: { kind: 'color', value: '#FFFFFF' },
          items: [{ foo: 'bar' }],
        },
      ],
    };

    const res = validateLayoutConfig(withUnknown);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.sections.some((s) => s.type === 'ai_symptom_checker_v9')).toBe(true);
    }
  });

  it('filters out malformed sections while emitting warnings', () => {
    const withMalformed = {
      ...NORMAL_DAY_CONFIG,
      sections: [
        { bad: true },
        {
          id: 'valid-strip',
          type: 'offer_strip',
          background: { kind: 'color', value: '#FEF3C7' },
          items: [],
        },
      ],
    };

    const res = validateLayoutConfig(withMalformed);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.sections).toHaveLength(1);
      expect(res.warnings.length).toBeGreaterThan(0);
    }
  });
});
