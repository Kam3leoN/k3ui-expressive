import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ICON_AXES,
  iconAxesEqual,
  isIconAxesAwayFromDefaults,
  normalizeIconAxes,
} from '../../playground/icon-axes.js';

describe('icon-axes', () => {
  it('normalizeIconAxes clamps + forces FILL binary', () => {
    expect(normalizeIconAxes(null)).toEqual(DEFAULT_ICON_AXES);
    expect(normalizeIconAxes({ FILL: 0.7, wght: 900, opsz: 10 })).toEqual({
      ...DEFAULT_ICON_AXES,
      FILL: 1,
      wght: 700,
      opsz: 20,
    });
  });

  it('detects away-from-defaults', () => {
    expect(isIconAxesAwayFromDefaults(DEFAULT_ICON_AXES)).toBe(false);
    expect(isIconAxesAwayFromDefaults({ ...DEFAULT_ICON_AXES, GRAD: 40 })).toBe(true);
    expect(iconAxesEqual(DEFAULT_ICON_AXES, { ...DEFAULT_ICON_AXES })).toBe(true);
  });
});
