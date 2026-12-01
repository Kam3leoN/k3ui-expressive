import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(__dirname, '../../playground/playground.css'), 'utf8');

describe('color palette ramp (ColorBlendr-style expand)', () => {
  it('tone rows are flex ramps, not equal CSS grids', () => {
    expect(css).toMatch(/\.color-tone-row\s*\{[^}]*display:\s*flex/s);
    expect(css).not.toMatch(
      /\.color-tone-row\s*\{[^}]*grid-template-columns:\s*repeat\(13/s,
    );
  });

  it('swatches share flex space and expand on hover/focus', () => {
    expect(css).toMatch(/\.color-swatch\s*\{[^}]*flex:\s*1 1 0/s);
    expect(css).toMatch(
      /\.color-swatch:hover,\s*\n?\s*\.color-swatch:focus-visible\s*\{[^}]*flex-grow:\s*2\.6/s,
    );
    expect(css).toMatch(/\.color-swatch\s*\{[^}]*transition:\s*flex-grow/s);
  });

  it('honors reduced motion for the expand transition', () => {
    expect(css).toMatch(
      /prefers-reduced-motion:\s*reduce\)[\s\S]*?\.color-swatch\s*\{[^}]*transition:\s*none/s,
    );
    expect(css).toMatch(
      /html\[data-k3-reduce-motion\]\s*\.color-swatch\s*\{[^}]*transition:\s*none/s,
    );
  });

  it('M2 extras swatches share the same tone label typography as tonal palettes', () => {
    expect(css).not.toMatch(/\.color-m2-swatch\s+span\s*\{[^}]*font-size:\s*0\.5rem/s);
    expect(css).toMatch(
      /\.color-swatch\s*\{[^}]*font-family:\s*var\(--k3-ref-typeface-code/s,
    );
    expect(css).toMatch(
      /\.color-swatch\s*\{[^}]*font-size:\s*clamp\(0\.5625rem,\s*1vw,\s*0\.8125rem\)/s,
    );
  });
});
