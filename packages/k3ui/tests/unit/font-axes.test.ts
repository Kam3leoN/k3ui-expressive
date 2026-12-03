import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FONT_AXES,
  fontAxesEqual,
  fontVariationSettings,
  isFontAxesAwayFromDefaults,
  normalizeFontAxes,
} from '../../playground/font-axes.js';

describe('font-axes', () => {
  it('normalizeFontAxes clamps and fills defaults', () => {
    expect(normalizeFontAxes(null)).toEqual(DEFAULT_FONT_AXES);
    expect(normalizeFontAxes({ wght: 2000, wdth: 10, slnt: -99 })).toEqual({
      ...DEFAULT_FONT_AXES,
      wght: 1000,
      wdth: 25,
      slnt: -10,
    });
  });

  it('fontVariationSettings omits default wght so typescale weights still map', () => {
    expect(fontVariationSettings(DEFAULT_FONT_AXES)).toBe(
      "'wdth' 100, 'opsz' 18, 'slnt' 0, 'GRAD' 0, 'ROND' 0",
    );
    expect(fontVariationSettings({ ...DEFAULT_FONT_AXES, wght: 700 })).toContain("'wght' 700");
  });

  it('detects away-from-defaults', () => {
    expect(isFontAxesAwayFromDefaults(DEFAULT_FONT_AXES)).toBe(false);
    expect(isFontAxesAwayFromDefaults({ ...DEFAULT_FONT_AXES, ROND: 40 })).toBe(true);
    expect(fontAxesEqual(DEFAULT_FONT_AXES, { ...DEFAULT_FONT_AXES })).toBe(true);
  });
});
