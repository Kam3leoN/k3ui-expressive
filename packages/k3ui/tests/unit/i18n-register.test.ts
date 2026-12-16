import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/locales/en.json';
import fr from '../../src/i18n/locales/fr.json';

describe('UX i18n catalogs (absorbed from k3ux)', () => {
  it('ships confetti / countdown keys in EN + FR lib locales', () => {
    expect(en['confetti.ariaLabel']).toEqual(expect.any(String));
    expect(fr['confetti.ariaLabel']).toEqual(expect.any(String));
    expect(en['countdown.ariaLabel']).toEqual(expect.any(String));
    expect(fr['countdown.ariaLabel']).toEqual(expect.any(String));
  });
});
