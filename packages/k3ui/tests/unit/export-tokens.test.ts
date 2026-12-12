import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
// @ts-expect-error — plain .mjs build helper (no types)
import { rootDeclarations } from '../../scripts/token-declarations.mjs';

type Decl = [string, string];
const parse = rootDeclarations as (src: string) => Decl[];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tokens = (file: string): Map<string, string> =>
  new Map(parse(readFileSync(path.join(root, 'src/tokens', file), 'utf8')));

describe('export-tokens — default :root values only', () => {
  it('ignores scheme, color-mode and @media overrides', () => {
    const decls = parse(`
      :root { --a: 1; --b: x
        y; }
      :root[data-k3-motion='standard'] { --a: 2; }
      @media (prefers-reduced-motion: reduce) { :root { --a: 0ms; --only-reduced: none; } }
      /* :root { --a: comment; } */
      :root { --c: linear(0, 0.5 50%, 1); }
      @mixin m { :root[data-x] & { --a: 3; } }
    `);
    expect(decls).toEqual([
      ['--a', '1'],
      ['--b', 'x y'],
      ['--c', 'linear(0, 0.5 50%, 1)'],
    ]);
  });

  it('motion durations are the defaults, not the reduced-motion zeros', () => {
    const motion = tokens('_motion.scss');
    expect(motion.get('--k3-sys-motion-duration-spatial-fast')).toBe('350ms');
    expect(motion.get('--k3-sys-motion-easing-spatial-fast')).not.toContain('fluid');
    const springs = tokens('_motion-springs.scss');
    expect(springs.get('--k3-sys-motion-spring-expressive-fast-spatial-duration')).toBe('420ms');
  });

  it('status tones export the light defaults', () => {
    const color = tokens('_color.scss');
    expect(color.get('--k3-status-tone-text-tint')).toBe('#000');
    expect(color.get('--k3-ref-typeface-plain')).toBeUndefined();
    expect(tokens('_type.scss').get('--k3-ref-typeface-plain')).toBe(
      "'Google Sans Flex', 'Google Sans', 'Google Sans Flex Fallback', system-ui, sans-serif",
    );
  });
});
