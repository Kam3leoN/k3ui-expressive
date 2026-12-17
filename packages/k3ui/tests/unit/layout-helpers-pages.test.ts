import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOC_COMPONENTS, DOC_CATEGORIES } from '../../playground/catalog.js';
import { destinationForPage, NAV_DESTINATIONS } from '../../playground/nav-destinations.js';

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
const en = JSON.parse(
  fs.readFileSync(path.join(root, 'playground/i18n/en.json'), 'utf8'),
) as Record<string, string>;
const fr = JSON.parse(
  fs.readFileSync(path.join(root, 'playground/i18n/fr.json'), 'utf8'),
) as Record<string, string>;

const LAYOUT_IDS = [
  'breakpoints',
  'containers',
  'grid',
  'columns',
  'gutters',
  'z-index',
] as const;

const HELPERS_IDS = [
  'a11y',
  'clearfix',
  'focus',
  'layout-utilities',
  'truncate',
  'ratio',
  'visually-hidden',
] as const;

const STYLES_IDS = [
  'color-roles',
  'color-palettes',
  'color-extras',
  'elevation',
  'icons',
  'motion',
  'shapes',
  'spacing',
  'typography',
] as const;

describe('Layout + Helpers catalog hubs', () => {
  it('registers Layout and Helpers categories', () => {
    expect(DOC_CATEGORIES).toContain('Layout');
    expect(DOC_CATEGORIES).toContain('Helpers');
    expect(NAV_DESTINATIONS.some((d) => d.id === 'layout')).toBe(true);
    expect(NAV_DESTINATIONS.some((d) => d.id === 'helpers')).toBe(true);
  });

  it('keeps Layout structural; Helpers owns a11y + display utilities', () => {
    for (const id of LAYOUT_IDS) {
      const entry = DOC_COMPONENTS.find((c) => c.id === id);
      expect(entry?.category).toBe('Layout');
      expect(html).toMatch(new RegExp(`data-page="${id}"`));
      expect(destinationForPage(id, () => 'Layout')?.id).toBe('layout');
    }
    for (const id of HELPERS_IDS) {
      const entry = DOC_COMPONENTS.find((c) => c.id === id);
      expect(entry?.category).toBe('Helpers');
      expect(html).toMatch(new RegExp(`data-page="${id}"`));
      expect(destinationForPage(id, () => 'Helpers')?.id).toBe('helpers');
    }
    for (const id of STYLES_IDS) {
      expect(DOC_COMPONENTS.find((c) => c.id === id)?.category).toBe('Styles');
    }
    expect(DOC_COMPONENTS.some((c) => c.id === 'helpers')).toBe(false);
    expect(html).not.toMatch(/data-page="helpers"/);
    expect(en['doc.layout-utilities.title']).toBe('Display');
    expect(fr['doc.layout-utilities.title']).toBe('Display');
  });

  it('has i18n titles for layout + helpers pages', () => {
    const keys = [
      'doc.nav.layout',
      'doc.nav.helpers',
      'doc.breakpoints.title',
      'doc.containers.title',
      'doc.columns.title',
      'doc.gutters.title',
      'doc.layout-utilities.title',
      'doc.z-index.title',
      'doc.a11y.title',
      'doc.clearfix.title',
      'doc.focus.title',
      'doc.truncate.title',
      'doc.ratio.title',
      'doc.visually-hidden.title',
    ];
    for (const key of keys) {
      expect(en[key]).toBeTruthy();
      expect(fr[key]).toBeTruthy();
    }
  });
});
