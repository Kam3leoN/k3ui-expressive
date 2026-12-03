import { describe, expect, it } from 'vitest';
import { DOC_COMPONENTS } from '../../playground/catalog.js';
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

  it('form-field catalog keys resolve in EN and FR (nav must not show raw titleKey)', () => {
    const entry = DOC_COMPONENTS.find((c) => c.id === 'form-field');
    expect(entry, 'catalog entry form-field').toBeTruthy();
    expect(en[entry!.titleKey as keyof typeof en]).toMatch(/form field/i);
    expect(fr[entry!.titleKey as keyof typeof fr]).toMatch(/champ de formulaire/i);
    expect(en[entry!.blurbKey as keyof typeof en]).toBeTruthy();
    expect(fr[entry!.blurbKey as keyof typeof fr]).toBeTruthy();
    expect(en['doc.form-field.intro' as keyof typeof en]).toBeTruthy();
    expect(fr['doc.form-field.intro' as keyof typeof fr]).toBeTruthy();
  });

  it('a11y catalog keys resolve in EN and FR (nav must not show raw titleKey)', () => {
    const entry = DOC_COMPONENTS.find((c) => c.id === 'a11y');
    expect(entry, 'catalog entry a11y').toBeTruthy();
    expect(en[entry!.titleKey as keyof typeof en]).toMatch(/accessibility/i);
    expect(fr[entry!.titleKey as keyof typeof fr]).toMatch(/accessibilité/i);
    expect(en[entry!.blurbKey as keyof typeof en]).toBeTruthy();
    expect(fr[entry!.blurbKey as keyof typeof fr]).toBeTruthy();
  });
});
