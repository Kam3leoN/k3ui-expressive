import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');

describe('layout grid overlay', () => {
  it('inherits .main inline padding (modal rail clearance) — not hard-coded full-gap only', () => {
    const css = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
    /* Overlay must mirror rail-aware padding-inline-start on .main */
    expect(css).toMatch(
      /\.k3-layout-grid-overlay\s*\{[^}]*padding-inline:\s*inherit/s,
    );
    /* Regression — never pin overlay to full-gap alone (skips column 1 under modal rail) */
    expect(css).not.toContain(
      '.main.k3-container > .k3-layout-grid-overlay {\n  padding-inline: var(--k3-layout-full-gap',
    );
    expect(css).not.toContain(
      '.main.k3-container-none > .k3-layout-grid-overlay {\n  padding: var(--k3-layout-full-gap',
    );
  });

  it('modal rail clears content with padding-inline-start on .main', () => {
    const css = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
    expect(css).toMatch(
      /#nav-rail\[layout='modal'\]\) \.shell-scroll > \.main\s*\{[^}]*padding-inline-start:\s*max\(/s,
    );
  });
});
