import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DOC_BUTTONS_GRID_CONTRACT,
  DOC_BUTTONS_CONTRACT,
} from '../../playground/doc-m3-shell.js';
import {
  DOC_TABBED_PAGE_TABS,
  docPageTabsFor,
  docRouteHash,
  parseDocRoute,
} from '../../playground/doc-route.js';

const root = resolve(__dirname, '../..');
const html = readFileSync(resolve(root, 'playground/index.html'), 'utf8');
const shell = readFileSync(resolve(root, 'playground/doc-buttons-grid-shell.ts'), 'utf8');
const app = readFileSync(resolve(root, 'playground/app.ts'), 'utf8');
const css = readFileSync(resolve(root, 'playground/playground.css'), 'utf8');
const catalog = readFileSync(resolve(root, 'playground/catalog.ts'), 'utf8');

describe('Buttons Grid — route tabs', () => {
  it('matches Buttons full md3 tab set', () => {
    expect(DOC_TABBED_PAGE_TABS.buttons).toEqual([
      'overview',
      'specs',
      'guidelines',
      'accessibility',
    ]);
    expect(docPageTabsFor('buttons-grid')).toEqual([
      'overview',
      'specs',
      'guidelines',
      'accessibility',
    ]);
    expect(DOC_BUTTONS_CONTRACT.tabs).toContain('guidelines');
    expect(DOC_BUTTONS_GRID_CONTRACT.tabs).toContain('guidelines');
  });

  it('parses guidelines + specs deep links', () => {
    expect(parseDocRoute('buttons-grid')).toEqual({
      pageId: 'buttons-grid',
      tab: 'overview',
    });
    expect(parseDocRoute('buttons-grid/specs')).toEqual({
      pageId: 'buttons-grid',
      tab: 'specs',
    });
    expect(parseDocRoute('buttons-grid/guidelines')).toEqual({
      pageId: 'buttons-grid',
      tab: 'guidelines',
    });
    expect(parseDocRoute('buttons-grid/accessibility')).toEqual({
      pageId: 'buttons-grid',
      tab: 'accessibility',
    });
    expect(docRouteHash('buttons-grid', 'guidelines')).toBe('#/buttons-grid/guidelines');
    expect(docRouteHash('buttons-grid', 'specs')).toBe('#/buttons-grid/specs');
  });
});

describe('Buttons Grid — shell contract + markup', () => {
  it('exports stable contract IDs', () => {
    expect(DOC_BUTTONS_GRID_CONTRACT.pageId).toBe('buttons-grid');
    expect(DOC_BUTTONS_GRID_CONTRACT.pageElId).toBe('page-buttons-grid');
    expect(DOC_BUTTONS_GRID_CONTRACT.tabAttr).toBe('data-bg-tab');
    expect(DOC_BUTTONS_GRID_CONTRACT.heroThemeId).toBe('bg-hero-theme');
    expect(DOC_BUTTONS_GRID_CONTRACT.tabs).toEqual([
      'overview',
      'specs',
      'guidelines',
      'accessibility',
    ]);
    expect(DOC_BUTTONS_GRID_CONTRACT.overviewLiveKinds).toEqual([
      'variant',
      'trigger',
      'count',
      'orientation',
      'order',
    ]);
  });

  it('HTML has hero ribbon + four panes including Guidelines', () => {
    expect(html).toContain('id="page-buttons-grid"');
    expect(html).toContain('data-doc-m3-shell="buttons-grid"');
    expect(html).toContain('class="doc-hero__badges"');
    expect(html).toMatch(
      /data-page="buttons-grid"[\s\S]*?data-i18n="doc\.badge\.custom"[\s\S]*?data-i18n="doc\.badge\.expressive"/,
    );
    expect(html).toContain('data-bg-tab="overview"');
    expect(html).toContain('data-bg-tab="specs"');
    expect(html).toContain('data-bg-tab="guidelines"');
    expect(html).toContain('data-bg-tab="accessibility"');
    expect(html).toContain('id="bg-guidelines-limits"');
    expect(html).toMatch(
      /id="buttons-grid-doc-toc"[\s\S]*?scroll-root="\.shell-scroll"[\s\S]*?items="\[\]"/,
    );
  });

  it('shell wires sticky / theme / overview live + app release', () => {
    expect(shell).toContain("from './doc-m3-shell.js'");
    expect(shell).toContain('DOC_BUTTONS_GRID_CONTRACT');
    expect(shell).toContain('wireDocM3StickyTabs');
    expect(shell).toContain('wireButtonsGridOverviewLive');
    expect(shell).toContain('releaseButtonsGridDocShell');
    expect(app).toContain('wireButtonsGridDocShell');
    expect(app).toMatch(/resolvedId !== 'buttons-grid'\)\s*releaseButtonsGridDocShell/);
  });

  it('catalog marks buttons-grid as custom + CSS defines hero badges', () => {
    expect(catalog).toMatch(/id:\s*'buttons-grid'[\s\S]*?custom:\s*true/);
    expect(css).toContain('.doc-hero__badges');
    expect(css).toContain('.doc-hero-badge--tonal');
  });
});
