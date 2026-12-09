import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOC_BUTTONS_GROUP_CONTRACT } from '../../playground/doc-m3-shell.js';
import {
  DOC_TABBED_PAGE_TABS,
  docPageTabsFor,
  docRouteHash,
  parseDocRoute,
} from '../../playground/doc-route.js';

const root = resolve(__dirname, '../..');
const html = readFileSync(resolve(root, 'playground/index.html'), 'utf8');
const shell = readFileSync(resolve(root, 'playground/doc-buttons-group-shell.ts'), 'utf8');
const app = readFileSync(resolve(root, 'playground/app.ts'), 'utf8');
const css = readFileSync(resolve(root, 'playground/playground.css'), 'utf8');

describe('Buttons Group — route tabs', () => {
  it('matches full md3 tab set', () => {
    expect(DOC_TABBED_PAGE_TABS['buttons-group']).toEqual([
      'overview',
      'specs',
      'guidelines',
      'accessibility',
    ]);
    expect(docPageTabsFor('buttons-group')).toEqual(DOC_BUTTONS_GROUP_CONTRACT.tabs);
  });

  it('parses guidelines + specs deep links', () => {
    expect(parseDocRoute('buttons-group')).toEqual({
      pageId: 'buttons-group',
      tab: 'overview',
    });
    expect(parseDocRoute('buttons-group/specs')).toEqual({
      pageId: 'buttons-group',
      tab: 'specs',
    });
    expect(parseDocRoute('buttons-group/guidelines')).toEqual({
      pageId: 'buttons-group',
      tab: 'guidelines',
    });
    expect(docRouteHash('buttons-group', 'guidelines')).toBe('#/buttons-group/guidelines');
  });
});

describe('Buttons Group — shell contract + markup', () => {
  it('exports stable contract IDs', () => {
    expect(DOC_BUTTONS_GROUP_CONTRACT.pageId).toBe('buttons-group');
    expect(DOC_BUTTONS_GROUP_CONTRACT.pageElId).toBe('page-buttons-group');
    expect(DOC_BUTTONS_GROUP_CONTRACT.tabAttr).toBe('data-bgrp-tab');
    expect(DOC_BUTTONS_GROUP_CONTRACT.heroThemeId).toBe('bgrp-hero-theme');
    expect(DOC_BUTTONS_GROUP_CONTRACT.overviewLiveKinds).toEqual([
      'variant',
      'selection',
      'shape',
      'size',
      'orientation',
      'labels',
    ]);
  });

  it('HTML has hero badges + four panes', () => {
    expect(html).toContain('id="page-buttons-group"');
    expect(html).toContain('data-doc-m3-shell="buttons-group"');
    expect(html).toContain('data-doc-mount-prefix="bgrp"');
    expect(html).toMatch(
      /data-page="buttons-group"[\s\S]*?data-i18n="doc\.badge\.official"[\s\S]*?data-i18n="doc\.badge\.expressive"/,
    );
    expect(html).toContain('data-bgrp-tab="overview"');
    expect(html).toContain('data-bgrp-tab="specs"');
    expect(html).toContain('data-bgrp-tab="guidelines"');
    expect(html).toContain('data-bgrp-tab="accessibility"');
    expect(html).toContain('id="bgrp-guidelines-when"');
    expect(html).toContain('id="bgrp-guidelines-behavior"');
    expect(html).toContain('id="bgrp-guidelines-shape"');
    expect(html).toContain('id="bgrp-guidelines-adaptive"');
    expect(html).toContain('id="bgrp-specs-motion"');
    expect(html).toContain('id="bgrp-arrow-val"');
    expect(shell).toContain("href: '#bgrp-specs-motion'");
    expect(shell).toContain("href: '#bgrp-guidelines-behavior'");
    expect(html).toMatch(
      /id="buttons-group-doc-toc"[\s\S]*?scroll-root="\.shell-scroll"[\s\S]*?items="\[\]"/,
    );
  });

  it('hero blurb is short + feature list matches M3 overview', () => {
    expect(html).toMatch(
      /data-i18n="doc\.button-group\.intro">\s*Button groups organize buttons/,
    );
    expect(html).toContain('data-i18n-html="doc.button-group.overview.b1"');
    expect(html).toContain('data-i18n-html="doc.button-group.overview.b5"');
    expect(html).toContain('href="#/buttons-segmented"');
  });

  it('CSS themes overview demo frames for buttons-group', () => {
    expect(css).toContain(
      "#page-buttons-group [data-bgrp-tab='overview'] .demo-frame--themed",
    );
    expect(css).toContain('#bgrp-hero-theme');
  });

  it('shell wires sticky / theme / overview live + app release', () => {
    expect(shell).toContain("from './doc-m3-shell.js'");
    expect(shell).toContain('DOC_BUTTONS_GROUP_CONTRACT');
    expect(shell).toContain('wireDocM3StickyTabs');
    expect(shell).toContain('wireButtonsGroupOverviewLive');
    expect(shell).toContain('releaseButtonsGroupDocShell');
    expect(app).toContain('wireButtonsGroupDocShell');
    expect(app).toMatch(/resolvedId !== 'buttons-group'\)\s*releaseButtonsGroupDocShell/);
  });

  it('CSS shares md3 hero chrome with buttons-group', () => {
    expect(css).toContain('#page-buttons-group');
    expect(css).toContain(
      ':is(#page-buttons, #page-buttons-grid, #page-buttons-group, #page-navigation-drawer, #page-toolbar, [data-doc-m3-auto])',
    );
  });
});
