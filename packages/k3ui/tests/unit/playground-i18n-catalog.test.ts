import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOC_COMPONENTS } from '../../playground/catalog.js';
import en from '../../playground/i18n/en.json';
import fr from '../../playground/i18n/fr.json';

const SKIP_PAGE_IDS = new Set([
  /* Start / meta hubs — not .comp-page articles */
  'home',
  'showcase',
]);

describe('playground i18n catalogs', () => {
  it('owns doc.* and playground.* strings (EN)', () => {
    const keys = Object.keys(en);
    expect(keys.some((k) => k.startsWith('doc.'))).toBe(true);
    expect(keys.some((k) => k.startsWith('playground.'))).toBe(true);
    expect(en['playground.nav.overview']).toBeTruthy();
    expect(en['playground.nav.actions']).toBeTruthy();
    expect(en['playground.nav.actions.credits']).toBeTruthy();
    expect(en['playground.credits.title']).toBeTruthy();
    expect(en['playground.nav.actions.githubRepo']).toBeTruthy();
    expect(en['playground.nav.actions.githubProfile']).toBeTruthy();
    expect(en['confetti.preset.basic']).toBeTruthy();
  });

  it('mirrors FR coverage for playground keys', () => {
    const playgroundKeys = Object.keys(en).filter((k) => k.startsWith('playground.'));
    for (const key of playgroundKeys) {
      expect(fr[key as keyof typeof fr], key).toBeTruthy();
    }
  });

  it('resolves every catalog titleKey + blurbKey in EN and FR (no raw keys in nav)', () => {
    const missing: string[] = [];
    for (const entry of DOC_COMPONENTS) {
      for (const key of [entry.titleKey, entry.blurbKey]) {
        if (!(key in en)) missing.push(`en:${key}`);
        if (!(key in fr)) missing.push(`fr:${key}`);
        else {
          const enVal = en[key as keyof typeof en];
          const frVal = fr[key as keyof typeof fr];
          if (!enVal || enVal === key) missing.push(`en-empty:${key}`);
          if (!frVal || frVal === key) missing.push(`fr-empty:${key}`);
        }
      }
    }
    expect(missing, missing.join('\n')).toEqual([]);
  });

  it('ships a .comp-page article for every catalog leaf (no silent home fallback)', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    const missing: string[] = [];
    for (const entry of DOC_COMPONENTS) {
      if (SKIP_PAGE_IDS.has(entry.id)) continue;
      const hasId = html.includes(`id="page-${entry.id}"`);
      const hasData = html.includes(`data-page="${entry.id}"`);
      if (!hasId || !hasData) missing.push(entry.id);
    }
    expect(missing, `missing pages:\n${missing.join('\n')}`).toEqual([]);
  });

  it('text-field catalog keys resolve in EN and FR (nav must not show raw titleKey)', () => {
    const entry = DOC_COMPONENTS.find((c) => c.id === 'text-field');
    expect(entry, 'catalog entry text-field').toBeTruthy();
    expect(en[entry!.titleKey as keyof typeof en]).toMatch(/text field/i);
    expect(fr[entry!.titleKey as keyof typeof fr]).toMatch(/champs texte/i);
    expect(en[entry!.blurbKey as keyof typeof en]).toBeTruthy();
    expect(fr[entry!.blurbKey as keyof typeof fr]).toBeTruthy();
    expect(en['doc.text-field.intro' as keyof typeof en]).toBeTruthy();
    expect(fr['doc.text-field.intro' as keyof typeof fr]).toBeTruthy();
    expect(en['doc.text-field.option.group' as keyof typeof en]).toBeTruthy();
    expect(fr['doc.text-field.option.group' as keyof typeof fr]).toBeTruthy();
    expect(DOC_COMPONENTS.some((c) => c.id === 'form-field')).toBe(false);
    expect(DOC_COMPONENTS.some((c) => c.id === 'field-group')).toBe(false);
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
