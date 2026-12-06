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

  it('applies nav-rail elevation only when [scrolled]', () => {
    /* Avoid [^}]* — shell-appbar block comments contain `}` (z-index note). */
    expect(css).toMatch(/k3-top-app-bar\.shell-appbar\s*\{[\s\S]*?box-shadow:\s*none/);
    expect(css).toMatch(
      /k3-top-app-bar\.shell-appbar\[scrolled\]\s*\{[\s\S]*?box-shadow:\s*var\(--k3-nav-rail-elevation/,
    );
    expect(css).toContain('--k3-sys-elevation-level1');
  });
});
