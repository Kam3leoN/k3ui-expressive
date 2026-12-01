import { describe, expect, it } from 'vitest';
import {
  matchesDefaultScheme,
  themeCssVars,
  themeCssVarsAsync,
  DEFAULT_SEED,
} from '../../src/theme/apply.js';
import defaultSchemes from '../../src/theme/default-schemes.json';

describe('theme lazy MCU / default JSON', () => {
  it('matchesDefaultScheme accepts indigo tonalspot 2025 default', () => {
    expect(matchesDefaultScheme({})).toBe(true);
    expect(matchesDefaultScheme({ seed: DEFAULT_SEED })).toBe(true);
    expect(matchesDefaultScheme({ seed: '#3f51b5' })).toBe(true);
    expect(matchesDefaultScheme({ secondarySeed: DEFAULT_SEED })).toBe(true);
  });

  it('matchesDefaultScheme rejects custom seed / variant / contrast / spec / secondary', () => {
    expect(matchesDefaultScheme({ seed: '#6750A4' })).toBe(false);
    expect(matchesDefaultScheme({ variant: 'expressive' })).toBe(false);
    expect(matchesDefaultScheme({ contrast: 'high' })).toBe(false);
    expect(matchesDefaultScheme({ specVersion: '2021' })).toBe(false);
    expect(matchesDefaultScheme({ specVersion: '2026' })).toBe(false);
    expect(matchesDefaultScheme({ secondarySeed: '#8B1A4A' })).toBe(false);
    expect(matchesDefaultScheme({ variant: 'cmf', specVersion: '2026' })).toBe(false);
  });

  it('themeCssVars default matches precomputed JSON (no MCU needed)', () => {
    expect(themeCssVars()).toEqual(defaultSchemes.light);
    expect(themeCssVars({ dark: true })).toEqual(defaultSchemes.dark);
    expect(themeCssVars({ dark: true, amoled: true })).toEqual(defaultSchemes.amoled);
  });

  it('themeCssVarsAsync resolves custom seeds', async () => {
    const vars = await themeCssVarsAsync({ seed: '#6750A4', dark: false, variant: 'expressive' });
    expect(vars['--k3-sys-color-primary']).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
