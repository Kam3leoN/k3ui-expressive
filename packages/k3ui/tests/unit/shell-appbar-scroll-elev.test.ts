import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = fs.readFileSync(
  path.resolve(__dirname, '../../playground/playground.css'),
  'utf8',
);
const html = fs.readFileSync(
  path.resolve(__dirname, '../../playground/index.html'),
  'utf8',
);

describe('shell appbar scroll elevation', () => {
  it('tracks .shell-scroll via scroll-target (sibling, not findScrollParent)', () => {
    expect(html).toMatch(
      /id="shell-appbar"[\s\S]*?scroll-target="\.shell-scroll"/,
    );
  });

  it('fills with surface container on scroll — tonal, no shadow (Material 3 Expressive)', () => {
    /* Avoid [^}]* — shell-appbar block comments contain `}` (z-index note). */
    expect(css).toMatch(/k3-top-app-bar\.shell-appbar\s*\{[\s\S]*?box-shadow:\s*none/);
    /* No elevation cue and no forced surface: the component's scrolled fill applies. */
    expect(css).not.toMatch(/k3-top-app-bar\.shell-appbar\[scrolled\]\s*\{/);
    expect(css).not.toMatch(/shell-appbar\[scrolled\]::part\(container\)/);
    /* Stuck tabs never extend the bar: no skirt fill, the scrollport is cut
       at the pill's middle instead (shell-tabs-cut.ts). */
    expect(css).not.toMatch(
      /\.doc-page-tabs-sticky::before\s*\{[^}]*background-color:\s*var\(--k3-sys-color-surface-container/,
    );
  });

  it('has no shell doc-search in the app bar (component demos keep k3-search)', () => {
    expect(html).not.toMatch(/id="doc-search"/);
    expect(html).not.toMatch(/class="shell-search"/);
    expect(css).not.toMatch(/\.shell-search\s*\{/);
  });

  it('small app bar title with emphasized K3, visited page as subtitle (Home at boot)', () => {
    const bar = html.match(/<k3-top-app-bar\s+id="shell-appbar"[\s\S]*?<\/k3-top-app-bar>/)?.[0] ?? '';
    expect(bar).toMatch(/variant="small"/);
    expect(bar).toMatch(/class="shell-brand-title"/);
    expect(bar).toMatch(/class="shell-brand-k3"[^>]*>K3</);
    expect(bar).toMatch(/class="shell-brand-rest">\[ui\] Expressive</);
    expect(bar).toMatch(
      /<span slot="subtitle" id="shell-page-title" data-i18n="playground.rail.home">Home<\/span>/,
    );
    expect(css).toMatch(
      /\.shell-brand-k3\s*\{[\s\S]*?font-weight:\s*var\(--k3-sys-typescale-title-large-emphasized-weight/,
    );
  });

  it('full-surface tires pattern at 10% on-surface via mask (Settings Background)', () => {
    expect(fs.existsSync(path.resolve(__dirname, '../../playground/public/tires-pattern.svg'))).toBe(
      true,
    );
    expect(css).toMatch(
      /html\[data-k3-surface-pattern='tires'\] body::before\s*\{[\s\S]*?opacity:\s*0\.1/,
    );
    expect(css).toMatch(
      /html\[data-k3-surface-pattern='tires'\] body::before\s*\{[\s\S]*?background-color:\s*var\(--k3-sys-color-on-surface/,
    );
    expect(css).toMatch(/mask-image:\s*url\('\/tires-pattern\.svg'\)/);
    expect(css).toMatch(/mask-repeat:\s*repeat/);
    expect(css).not.toMatch(/settings-hub__pane--preview/);
  });

  it('shared scrim recipe + shell app bar fill/shadow prefs', () => {
    const color = fs.readFileSync(
      path.resolve(__dirname, '../../src/tokens/_color.scss'),
      'utf8',
    );
    expect(color).toMatch(/--k3-sys-scrim-opacity:\s*32%/);
    expect(color).toMatch(/--k3-sys-scrim-fill:/);
    expect(css).toMatch(/html\[data-k3-scrim-style='blur-dark'\]/);
    expect(css).toMatch(/html\[data-k3-scrim-style='blur-light'\]/);
    expect(css).toMatch(
      /html\[data-k3-appbar-shadow='on'\] k3-top-app-bar\.shell-appbar\s*\{[\s\S]*?--k3-sys-elevation-level1/,
    );
    const dialog = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/containment/dialog.styles.ts'),
      'utf8',
    );
    expect(dialog).toMatch(/--k3-sys-scrim-fill/);
    const sheet = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/containment/sheet.styles.ts'),
      'utf8',
    );
    expect(sheet).toMatch(/--k3-sys-scrim-fill/);
    const drawer = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/navigation-drawer.styles.ts'),
      'utf8',
    );
    expect(drawer).toMatch(/--k3-sys-scrim-fill/);
  });

  it('rail shell: full-bleed fill; single start pad via component token (no ::part double)', () => {
    /* Playground must NOT re-pad ::part(container) — top-app-bar .bar already
       uses --k3-shell-rail-inline-size (double offset was non-conformant). */
    expect(css).not.toMatch(
      /\.shell-appbar::part\(container\)\s*\{[^}]*padding-inline-start:\s*var\(--k3-shell-rail-inline-size/,
    );
    const barStyles = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/top-app-bar.styles.ts'),
      'utf8',
    );
    expect(barStyles).toMatch(/--k3-shell-rail-inline-size/);
    /* The bar itself stays full-bleed under the overlay rail. */
    expect(css).toMatch(/k3-top-app-bar\.shell-appbar\s*\{[\s\S]*?inset-inline:\s*0;[\s\S]*?width:\s*100%;/);
  });
});
