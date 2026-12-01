import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  COMPONENT_MENU_GROUPS,
  COMPONENTS_OVERVIEW_PAGE,
} from '../../playground/nav-destinations.js';
import { componentsInCategory } from '../../playground/catalog.js';

describe('components overview hub', () => {
  it('exposes Overview as the Composants leaf id', () => {
    expect(COMPONENTS_OVERVIEW_PAGE).toEqual({
      id: 'overview',
      icon: 'grid_view',
      labelKey: 'playground.nav.overview',
    });
  });

  it('keeps at least one component page per menu category', () => {
    for (const group of COMPONENT_MENU_GROUPS) {
      expect(
        componentsInCategory(group.category).length,
        `${group.category} should list components`,
      ).toBeGreaterThan(0);
    }
  });

  it('ships #page-overview markup in the playground shell', () => {
    const file = path.resolve(__dirname, '../../playground/index.html');
    const html = fs.readFileSync(file, 'utf8');
    expect(html).toMatch(/data-page=["']overview["']/);
    expect(html).toMatch(/id=["']components-overview-root["']/);
  });

  it('keeps Boutons as a real leaf — gap marker is a separate empty item', () => {
    const file = path.resolve(__dirname, '../../playground/app.ts');
    const src = fs.readFileSync(file, 'utf8');
    expect(src).toMatch(/divider',\s*'gap'/);
    /* Must not stamp divider=gap on category parents (that ate Boutons). */
    expect(src).not.toMatch(
      /if \(index === 0\) parent\.setAttribute\('divider',\s*'gap'\)/,
    );
    expect(src).toMatch(/setAttribute\('value',\s*`cat-\$\{group\.category\}`\)/);
  });
});
