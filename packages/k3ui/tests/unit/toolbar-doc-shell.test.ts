import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { DOC_TABBED_PAGE_TABS } from '../../playground/doc-route.js';
import { DOC_TOOLBAR_CONTRACT } from '../../playground/doc-m3-shell.js';

describe('toolbar doc M3 shell', () => {
  it('registers full Overview · Specs · Guidelines · Accessibility tabs', () => {
    expect(DOC_TABBED_PAGE_TABS.toolbar).toEqual([
      'overview',
      'specs',
      'guidelines',
      'accessibility',
    ]);
    expect(DOC_TOOLBAR_CONTRACT.pageId).toBe('toolbar');
    expect(DOC_TOOLBAR_CONTRACT.tabAttr).toBe('data-tb-tab');
    expect(DOC_TOOLBAR_CONTRACT.overviewLiveKinds).toEqual([
      'variant',
      'color',
      'orientation',
      'fab',
      'expanded',
      'arrangement',
      'placement',
      'scroll',
    ]);
  });

  it('ships page markup with scroll-root TOC, shell attr, and live FAB opts', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    expect(html).toMatch(/id=["']page-toolbar["']/);
    expect(html).toMatch(/data-doc-m3-shell=["']toolbar["']/);
    expect(html).toMatch(/id=["']toolbar-doc-toc["'][\s\S]*?scroll-root=["']\.shell-scroll["']/);
    expect(html).toMatch(/data-tb-live=["']fab["']/);
    expect(html).toMatch(/data-tb-live-opt[^>]*data-fab=["']start["']/);
    expect(html).toMatch(/data-tb-live-opt[^>]*data-fab=["']end["']/);
    expect(html).toMatch(
      /id=["']tb-hero-toolbar-classic["'][\s\S]*?format_bold[\s\S]*?format_underlined[\s\S]*?more_vert/,
    );
    expect(html).toMatch(
      /id=["']tb-hero-toolbar["'][\s\S]*?fab-position=["']start["'][\s\S]*?expanded/,
    );
    expect(html).toMatch(
      /<k3-fab[^>]*slot=["']fab["'][\s\S]*?slot=["']icon["'][\s\S]*?data-k3-icon=["']add["']/,
    );
  });

  it('ships connected live option groups for each overviewLiveKinds entry', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    const start = html.indexOf('id="page-toolbar"');
    const after = html.indexOf('class="comp-page"', start + 1);
    const chunk = html.slice(start, after > start ? after : start + 80_000);
    for (const kind of DOC_TOOLBAR_CONTRACT.overviewLiveKinds) {
      expect(chunk).toContain(`data-tb-live="${kind}"`);
    }
    expect(chunk).toMatch(/k3-button-group[\s\S]*?class="btn-live-opts"[\s\S]*?variant="connected"/);
    expect(chunk.match(/data-tb-live="/g)?.length).toBe(
      DOC_TOOLBAR_CONTRACT.overviewLiveKinds.length,
    );
  });

  it('wires shell module from app.ts', () => {
    const app = fs.readFileSync(path.resolve(__dirname, '../../playground/app.ts'), 'utf8');
    expect(app).toMatch(/wireToolbarDocShell/);
    expect(app).toMatch(/releaseToolbarDocShell/);
    expect(app).toMatch(/syncToolbarDocFromHash/);
  });

  it('centers FAB with the bar (not flex-end by default)', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/toolbar.styles.ts'),
      'utf8',
    );
    expect(css).toMatch(/\.shell\s*\{[\s\S]*?align-items:\s*center/);
    expect(css).not.toMatch(/:host\(\[panel\]\)/);
    expect(css).not.toMatch(/expand-surface/);
  });

  it('centers edge placements on the cross axis (m3epg)', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/toolbar.styles.ts'),
      'utf8',
    );
    expect(css).toMatch(
      /:host\(\[placement='top'\]\),\s*:host\(\[placement='bottom'\]\)\s*\{[\s\S]*?justify-content:\s*center/,
    );
    expect(css).toMatch(
      /:host\(\[placement='start'\]\),\s*:host\(\[placement='end'\]\)\s*\{[\s\S]*?justify-content:\s*center/,
    );
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    expect(html).toMatch(/data-placement=["']top["']/);
    expect(html).toMatch(/data-placement=["']bottom["']/);
    expect(html).toMatch(/data-placement=["']start["']/);
    expect(html).toMatch(/data-placement=["']end["']/);
  });

  it('mirrors FAB-end fold clip+translate for fab-position=start (icons travel with surface)', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/toolbar.styles.ts'),
      'utf8',
    );
    /* End (default): clip from end + translate toward FAB */
    expect(css).toMatch(
      /:host\(\[variant='floating'\]\[data-fab\]\)\s*\.bar\s*\{[\s\S]*?translate:\s*calc\(100%\s*\*\s*var\(--k3-toolbar-fold\)\)\s*0/,
    );
    /* Start: exact mirror — clip from start + translate toward FAB (negative) */
    expect(css).toMatch(
      /:host\(\[variant='floating'\]\[data-fab\]\[fab-position='start'\]\)\s*\.bar\s*\{[\s\S]*?translate:\s*calc\(-100%\s*\*\s*var\(--k3-toolbar-fold\)\)\s*0/,
    );
    expect(css).not.toMatch(
      /\[fab-position='start'\]\)\s*\.bar\s*\{[^}]*translate:\s*none/,
    );
  });

  it('pins scoped demo theme toggles bottom-start on all M3 shells', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(
      /\[data-doc-m3-shell\]\s+\.demo-frame__theme-toggle[\s\S]*?inset-block-end:/,
    );
    expect(css).toMatch(
      /\[data-doc-m3-shell\]\s+\.demo-frame__theme-toggle[\s\S]*?inset-inline-start:/,
    );
    expect(css).toMatch(
      /\[data-doc-m3-shell\]\s+\.demo-frame__theme-toggle[\s\S]*?width:\s*auto/,
    );
  });

  it('shares Buttons hero chrome tokens and overview stage pad with toolbar', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(
      /:is\([^)]*#page-toolbar[^)]*\)\s*\{[\s\S]*?--btn-hero-pad:/,
    );
    expect(css).toMatch(/#page-toolbar\s+\[data-tb-tab='overview'\]\s+\.demo-frame--cases/);
    expect(css).toMatch(/#tb-hero-theme/);
  });

  it('keeps toolbar hero intro short and wires overview-live module', () => {
    const en = fs.readFileSync(
      path.resolve(__dirname, '../../playground/i18n/en.json'),
      'utf8',
    );
    const fr = fs.readFileSync(
      path.resolve(__dirname, '../../playground/i18n/fr.json'),
      'utf8',
    );
    const live = fs.readFileSync(
      path.resolve(__dirname, '../../playground/doc-toolbar-overview-live.ts'),
      'utf8',
    );
    const enIntro = en.match(/"doc\.toolbar\.intro":\s*"([^"]+)"/)?.[1] ?? '';
    const frIntro = fr.match(/"doc\.toolbar\.intro":\s*"([^"]+)"/)?.[1] ?? '';
    expect(enIntro.length).toBeLessThan(120);
    expect(frIntro.length).toBeLessThan(130);
    expect(live).toMatch(/export function wireToolbarOverviewLive/);
    expect(live).toMatch(/k3-change/);
    expect(live).toMatch(/data-tb-live/);
  });
});
