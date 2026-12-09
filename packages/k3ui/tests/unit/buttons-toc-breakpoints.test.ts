import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = fs.readFileSync(
  path.resolve(__dirname, '../../playground/playground.css'),
  'utf8',
);

describe('buttons TOC breakpoints', () => {
  it('hides TOC below 1200px and expands content to full shell', () => {
    expect(css).toMatch(
      /@media\s*\(max-width:\s*1199px\)\s*\{[\s\S]*?:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group,\s*#page-navigation-drawer,\s*#page-toolbar,\s*\[data-doc-m3-auto\]\) \.k3-toc-layout__toc\s*\{[\s\S]*?display:\s*none/,
    );
    expect(css).toMatch(
      /@media\s*\(max-width:\s*1199px\)\s*\{[\s\S]*?:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group,\s*#page-navigation-drawer,\s*#page-toolbar,\s*\[data-doc-m3-auto\]\) \.k3-toc-layout__content\s*\{[\s\S]*?grid-column:\s*1\s*\/\s*-1/,
    );
  });

  it('from 1280px hangs TOC outboard of the reading container', () => {
    expect(css).toContain('--doc-toc-outboard-w');
    expect(css).toMatch(
      /@media\s*\(min-width:\s*1280px\)\s*\{[\s\S]*?:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group,\s*#page-navigation-drawer,\s*#page-toolbar,\s*\[data-doc-m3-auto\]\) \.doc-tab-shell\.k3-toc-layout\s*\{[\s\S]*?width:\s*var\(--k3-breakout-width/,
    );
    expect(css).toMatch(
      /@media\s*\(min-width:\s*1280px\)\s*\{[\s\S]*?minmax\(0,\s*var\(--doc-tabs-stuck-width/,
    );
    expect(css).toMatch(
      /@media\s*\(min-width:\s*1280px\)\s*\{[\s\S]*?:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group,\s*#page-navigation-drawer,\s*#page-toolbar,\s*\[data-doc-m3-auto\]\) \.k3-toc-layout__toc\s*\{[\s\S]*?grid-column:\s*4/,
    );
  });
});
