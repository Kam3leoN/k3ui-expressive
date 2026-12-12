import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = fs.readFileSync(
  path.resolve(__dirname, '../../playground/playground.css'),
  'utf8',
);

describe('doc sticky tabs — stuck chrome contract', () => {
  it('motion tokens animate both ways; standard snaps to 0ms', () => {
    expect(css).toContain('--doc-tabs-stuck-duration');
    expect(css).toContain('--k3-sys-motion-duration-spatial-default');
    expect(css).toContain('--k3-sys-motion-easing-spatial');
    expect(css).toMatch(
      /html\[data-k3-motion='standard'\]\s*\{[^}]*--doc-tabs-stuck-duration:\s*0ms/s,
    );
    expect(css).toMatch(
      /html\[data-k3-motion='standard'\]\s*\{[^}]*--doc-tabs-stuck-duration-effects:\s*0ms/s,
    );
  });

  it('inner max-width stays a length so shrink interpolates both ways', () => {
    expect(css).toMatch(/\.doc-page-tabs-inner\s*\{[^}]*max-width:\s*100%/s);
    expect(css).not.toMatch(/\.doc-page-tabs-inner\s*\{[^}]*max-width:\s*none/s);
    expect(css).toMatch(
      /\.doc-page-tabs-inner[\s\S]*?transition:\s*[\s\S]*?max-width var\(--doc-tabs-stuck-duration\)/,
    );
  });

  it('cut = sticky-gap + upper half of tabs; gap via padding-block-start', () => {
    expect(css).toMatch(
      /--doc-tabs-stuck-cut-h:\s*calc\(\s*var\(--doc-tabs-sticky-gap[^)]*\)\s*\+\s*var\(--doc-sticky-tabs-h[^)]*\)\s*\/\s*2\s*\)/s,
    );
    expect(css).toMatch(
      /\.doc-page-tabs-sticky\[data-stuck\]\s*\{[^}]*padding-block-start:\s*var\(--doc-tabs-sticky-gap/s,
    );
    /* The band above the pill's middle is masked out of .shell-scroll
       (shell-tabs-cut.ts); ::before paints nothing, it only keeps clicks. */
    expect(css).toMatch(
      /\.doc-page-tabs-sticky\[data-stuck\]::before\s*\{[^}]*height:\s*var\(--doc-tabs-stuck-cut-h/s,
    );
    expect(css).toMatch(/\.doc-page-tabs-sticky::before\s*\{[^}]*top:\s*0/s);
    expect(css).not.toMatch(/\.doc-page-tabs-sticky::before\s*\{[^}]*background/s);
    expect(css).toMatch(/\.shell-scroll\[data-tabs-cut='pill'\]\s*\{[^}]*mask-image:/s);
  });

  it('stuck pill uses nav-rail elevation (level1)', () => {
    expect(css).toMatch(
      /\.doc-page-tabs-sticky\[data-stuck\] k3-tabs\.doc-page-tabs\s*\{[^}]*box-shadow:\s*var\(--k3-nav-rail-elevation/s,
    );
    expect(css).toContain('--k3-sys-elevation-level1');
  });

  it('stuck width aligns to toc-layout band (not body-max in breakout)', () => {
    expect(css).toContain('--doc-tabs-stuck-width');
    expect(css).toContain('--doc-tabs-stuck-margin-start');
    expect(css).toMatch(
      /\.main\.k3-container \.doc-page-tabs-sticky\[data-stuck\] \.doc-page-tabs-inner\s*\{[^}]*width:\s*var\(--doc-tabs-stuck-width/s,
    );
    expect(css).not.toMatch(
      /\.main\.k3-container \.doc-page-tabs-sticky\[data-stuck\] \.doc-page-tabs-inner\s*\{[^}]*max-width:\s*var\(--k3-layout-body-max/s,
    );
  });

  it('TOC / anchor chrome share --doc-tabs-stuck-band', () => {
    expect(css).toContain('--doc-tabs-stuck-band');
    expect(css).toMatch(/--doc-toc-sticky-top:\s*var\(--doc-tabs-stuck-band\)/);
    expect(css).toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group,\s*#page-navigation-drawer,\s*#page-toolbar,\s*\[data-doc-m3-auto\]\)\s*\{[^}]*--doc-sticky-chrome:\s*calc\(var\(--doc-appbar-h[^)]*\)\s*\+\s*var\(--doc-tabs-stuck-band\)\)/s,
    );
  });

  it('after-tabs gap is larger than appbar gap (m3.io breathing room)', () => {
    expect(css).toContain('--doc-tabs-after-gap');
    /* 100dp breathing room (no space1000 token) */
    expect(css).toMatch(/--doc-tabs-after-gap:\s*6\.25rem/);
    expect(css).toMatch(
      /\.doc-page-tabs-sticky[\s\S]*?margin-block-end:\s*var\(--doc-tabs-after-gap/,
    );
  });
});
