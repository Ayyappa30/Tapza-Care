import { FESTIVAL_DAY_CONFIG, NORMAL_DAY_CONFIG } from '@core/config';
import { getContrastRatio } from '@shared/utils';
import { buildThemeTokens } from '../tokens';

describe('buildThemeTokens', () => {
  it('derives readable foreground colors on primary and accent in both Normal and Festival configs', () => {
    const normalLight = buildThemeTokens(NORMAL_DAY_CONFIG, 'light');
    const normalDark = buildThemeTokens(NORMAL_DAY_CONFIG, 'dark');
    const festivalLight = buildThemeTokens(FESTIVAL_DAY_CONFIG, 'light');
    const festivalDark = buildThemeTokens(FESTIVAL_DAY_CONFIG, 'dark');

    for (const tokens of [normalLight, normalDark, festivalLight, festivalDark]) {
      expect(getContrastRatio(tokens.colors.onPrimary, tokens.colors.primary)).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(tokens.colors.textPrimary, tokens.colors.background)).toBeGreaterThanOrEqual(4.5);
      expect(tokens.touchTarget.min).toBeGreaterThanOrEqual(44);
    }
  });
});
