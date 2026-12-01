import { describe, expect, it } from 'vitest';
import { formatMaskValue, normalizeMaskPreset } from '../../src/core/input-mask.js';

describe('input-mask', () => {
  it('normalizes preset names', () => {
    expect(normalizeMaskPreset('SIRET')).toBe('siret');
    expect(normalizeMaskPreset('nope')).toBeNull();
  });

  it('formats card and siret', () => {
    expect(formatMaskValue('card', '1234567890123456')).toBe('1234 5678 9012 3456');
    expect(formatMaskValue('siret', '12345678900012')).toBe('123 456 789 00012');
  });
});