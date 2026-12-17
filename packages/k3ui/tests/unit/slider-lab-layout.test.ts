import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const css = readFileSync(join(root, 'playground/playground.css'), 'utf8');

describe('slider lab layout', () => {
  it('sizes the horizontal track via descendant selectors (not compound #id.class)', () => {
    /* #slider-lab is the demo-block; stages are descendants — compound selectors never matched. */
    expect(css).toMatch(/#slider-lab \.slider-lab-stage--h #slider-lab-h\s*\{[^}]*width:\s*min\(100%,\s*20rem\)/s);
    expect(css).toMatch(/#slider-lab \.slider-lab-stage--h #slider-lab-h\s*\{[^}]*min-width:\s*12rem/s);
    expect(css).not.toMatch(/#slider-lab\.slider-lab-stage/);
  });
});
