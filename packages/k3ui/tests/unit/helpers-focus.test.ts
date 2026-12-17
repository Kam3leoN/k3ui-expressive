import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');

describe('helpers focus ring (3→6→3)', () => {
  it('ships light-DOM focus tokens mirroring focus-ring.ts', () => {
    const scss = fs.readFileSync(path.join(root, 'src/tokens/_focus.scss'), 'utf8');
    const lit = fs.readFileSync(path.join(root, 'src/core/focus-ring.ts'), 'utf8');
    expect(scss).toMatch(/\.k3-focus-ring\b/);
    expect(scss).toMatch(/--k3-focus-ring-width:\s*3px/);
    expect(scss).toMatch(/--k3-focus-ring-active-width:\s*6px/);
    expect(scss).toMatch(/k3-focus-ring-grow-shrink/);
    expect(scss).toMatch(/\.k3-focus-escape/);
    expect(lit).toMatch(/--k3-focus-ring-width.*3px/);
    expect(lit).toMatch(/--k3-focus-ring-active-width.*6px/);
  });

  it('wires focus token sheet into k3ui.scss', () => {
    const css = fs.readFileSync(path.join(root, 'src/styles/k3ui.scss'), 'utf8');
    expect(css).toMatch(/@use '\.\.\/tokens\/focus'/);
  });
});
