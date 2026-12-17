import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { focusRingEscapeStyles, focusRingStyles } from '../../src/core/focus-ring.js';

describe('focus-ring', () => {
  it('exports ring + escape style sheets with shared tokens', () => {
    const ring = focusRingStyles.cssText;
    const escape = focusRingEscapeStyles.cssText;
    expect(ring).toContain('.k3-focus-ring');
    expect(ring).toContain('--k3-focus-ring-width: 3px');
    expect(ring).toContain('--k3-focus-ring-offset: 2px');
    expect(ring).toContain('[data-k3-focus]');
    expect(ring).toContain('.k3-focus-ring--inset');
    expect(escape).toContain('--k3-focus-ring-outset');
    expect(escape).toContain('.k3-focus-escape');
    expect(escape).toMatch(/\.k3-focus-escape:focus-within\s*\{[\s\S]*overflow:\s*visible/);
    expect(escape).toMatch(/:host\(:focus-within\)\s*\{[\s\S]*z-index:\s*5/);
  });

  it('is re-exported from core/index and base (public API)', () => {
    const core = readFileSync(resolve(__dirname, '../../src/core/index.ts'), 'utf8');
    const base = readFileSync(resolve(__dirname, '../../src/base.ts'), 'utf8');
    expect(core).toContain('focusRingStyles');
    expect(core).toContain('focusRingEscapeStyles');
    expect(base).toMatch(/focusRingStyles,\s*focusRingEscapeStyles/);
  });
});
