import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(__dirname, '../../playground/playground.css'), 'utf8');

describe('playground demo-frame (MaterialMe stage)', () => {
  it('keeps a transparent stage with soft circle dots on a 4dp grid', () => {
    expect(css).toMatch(/\.demo-frame\s*\{[^}]*--k3-demo-pattern-size:\s*0\.25rem/s);
    expect(css).toMatch(/\.demo-frame\s*\{[^}]*--k3-demo-dot-r:\s*0\.65px/s);
    expect(css).toMatch(/\.demo-frame\s*\{[^}]*--k3-demo-dot-soft:\s*1px/s);
    expect(css).toMatch(/\.demo-frame\s*\{[^}]*background-color:\s*transparent\s*!important/s);
    expect(css).toMatch(/radial-gradient\(\s*circle,/);
    expect(css).not.toMatch(/\.demo-frame\s*\{[^}]*background-color:\s*var\(--k3-sys-color-surface-container\)/s);
  });

  it('pads case frames 36→48dp flush with content (no full-gap breakout)', () => {
    expect(css).toMatch(
      /:is\(\.demo-frame--cases,\s*\.demo-frame--demo,\s*\.demo-frame--icon-button,\s*\.demo-frame--fab\)\s*\{[^}]*padding-block:\s*2\.25rem/s,
    );
    expect(css).toMatch(/@media\s*\(min-width:\s*1024px\)\s*\{[^}]*padding-block:\s*3rem/s);
    expect(css).toMatch(
      /:is\(\.demo-frame--cases,\s*\.demo-frame--demo,\s*\.demo-frame--icon-button,\s*\.demo-frame--fab\)\s*\{[^}]*margin-inline:\s*0/s,
    );
    expect(css).toMatch(
      /:is\(\.demo-frame--cases,\s*\.demo-frame--demo,\s*\.demo-frame--icon-button,\s*\.demo-frame--fab\)\s*\{[^}]*width:\s*100%/s,
    );
    expect(css).not.toMatch(
      /:is\(\.demo-frame--cases,\s*\.demo-frame--demo,\s*\.demo-frame--icon-button,\s*\.demo-frame--fab\)\s*\{[^}]*margin-inline:\s*calc\(-1 \* var\(--k3-layout-full-gap/s,
    );
  });

  it('softens dots in dark mode without restoring an opaque fill', () => {
    expect(css).toMatch(
      /html\[data-k3-color-mode='dark'\]\s*\.demo-frame[\s\S]*?\{[^}]*--k3-demo-dot:\s*color-mix\([^;]*28%/s,
    );
    const darkBlock = css.match(
      /html\[data-k3-color-mode='dark'\]\s*\.demo-frame[\s\S]*?:root\.dark\s*\.demo-frame\s*\{([^}]+)\}/,
    );
    expect(darkBlock?.[1] ?? '').not.toMatch(/background-color\s*:/);
  });
});
