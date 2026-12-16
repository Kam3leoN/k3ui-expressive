import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('surface / card reading size — body-large', () => {
  it('defaults document body to body-large (Google Sans Flex typeface)', () => {
    const scss = readFileSync(path.join(root, 'src/styles/k3ui.scss'), 'utf8');
    expect(scss).toMatch(
      /body\s*\{[\s\S]*?font-size:\s*var\(--k3-sys-typescale-body-large-size\)/,
    );
    expect(scss).toContain("var(--k3-ref-typeface-plain)");
    const type = readFileSync(path.join(root, 'src/tokens/_type.scss'), 'utf8');
    expect(type).toMatch(
      /--k3-ref-typeface-plain:\s*'Google Sans Flex', 'Google Sans', 'Google Sans Flex Fallback'/,
    );
  });

  it('k3-card supporting content uses body-large', () => {
    const styles = readFileSync(
      path.join(root, 'src/components/containment/card.styles.ts'),
      'utf8',
    );
    expect(styles).toMatch(
      /\.content\s*\{[\s\S]*?font-size:\s*var\(--k3-sys-typescale-body-large-size/,
    );
  });

  it('dialog + sheet surface body use body-large', () => {
    const dialog = readFileSync(
      path.join(root, 'src/components/containment/dialog.styles.ts'),
      'utf8',
    );
    const sheet = readFileSync(
      path.join(root, 'src/components/containment/sheet.styles.ts'),
      'utf8',
    );
    expect(dialog).toMatch(
      /\.body-inner\s*\{[\s\S]*?font-size:\s*var\(--k3-sys-typescale-body-large-size/,
    );
    expect(sheet).toMatch(
      /\.content\s*\{[\s\S]*?font-size:\s*var\(--k3-sys-typescale-body-large-size/,
    );
  });

  it('playground section blurbs and overview use body-large', () => {
    const css = readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
    expect(css).toMatch(
      /\.section-head p\s*\{[\s\S]*?font-size:\s*var\(--k3-sys-typescale-body-large-size/,
    );
    expect(css).toMatch(
      /\.comp-overview-section__blurb\s*\{[\s\S]*?font-size:\s*var\(--k3-sys-typescale-body-large-size/,
    );
  });
});
