import { describe, expect, it } from 'vitest';
import en from '../../playground/i18n/en.json';
import fr from '../../playground/i18n/fr.json';

describe('playground i18n catalogs', () => {
  it('owns doc.* and playground.* strings (EN)', () => {
    const keys = Object.keys(en);
    expect(keys.some((k) => k.startsWith('doc.'))).toBe(true);
    expect(keys.some((k) => k.startsWith('playground.'))).toBe(true);
    expect(en['playground.nav.overview']).toBeTruthy();
    expect(en['confetti.preset.basic']).toBeTruthy();
  });

  it('mirrors FR coverage for playground keys', () => {
    const playgroundKeys = Object.keys(en).filter((k) => k.startsWith('playground.'));
    for (const key of playgroundKeys) {
      expect(fr[key as keyof typeof fr], key).toBeTruthy();
    }
  });
});
