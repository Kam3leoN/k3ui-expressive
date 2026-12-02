import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../..');

/** Built at runtime so the scrubber does not rewrite these literals. */
const COMPETITOR_RE = new RegExp(`${'mat'}raic|@${'mat'}raic`, 'i');
const M3E_SHORTHAND_RE = new RegExp(String.raw`\bM3[Ee]\b`);

describe('home coverage card', () => {
  it('ships the claim card between stats and thoughtful', () => {
    const html = readFileSync(resolve(root, 'playground/index.html'), 'utf8');
    const stats = html.indexOf('id="home-stats"');
    const coverage = html.indexOf('id="home-coverage"');
    const thoughtful = html.indexOf('id="home-thoughtful"');
    expect(stats).toBeGreaterThan(-1);
    expect(coverage).toBeGreaterThan(stats);
    expect(thoughtful).toBeGreaterThan(coverage);
    expect(html).toMatch(/data-i18n="playground\.home\.coverage\.title"/);
    expect(html).toMatch(/home-coverage__percent-num/);
    const block = html.slice(coverage, thoughtful);
    expect(block).not.toMatch(COMPETITOR_RE);
    expect(block).not.toMatch(M3E_SHORTHAND_RE);
  });

  it('styles the card with layout tracks + theme tokens', () => {
    const css = readFileSync(resolve(root, 'playground/playground.css'), 'utf8');
    expect(css).toMatch(/\.home-coverage__card\s*\{[^}]*linear-gradient/s);
    expect(css).toContain('--k3-sys-color-on-primary-container');
    expect(css).toContain('--k3-sys-shape-corner-extra-large');
    expect(css).toMatch(/#page-home > \.home-coverage/);
  });

  it('exposes EN + FR i18n keys without competitor package names', () => {
    const en = JSON.parse(readFileSync(resolve(root, 'playground/i18n/en.json'), 'utf8')) as Record<
      string,
      string
    >;
    const fr = JSON.parse(readFileSync(resolve(root, 'playground/i18n/fr.json'), 'utf8')) as Record<
      string,
      string
    >;
    for (const key of [
      'playground.home.coverage.overline',
      'playground.home.coverage.title',
      'playground.home.coverage.body',
      'playground.home.coverage.statLabel',
    ]) {
      expect(en[key]?.length).toBeGreaterThan(0);
      expect(fr[key]?.length).toBeGreaterThan(0);
      expect(`${en[key]} ${fr[key]}`).not.toMatch(COMPETITOR_RE);
      expect(`${en[key]} ${fr[key]}`).not.toMatch(M3E_SHORTHAND_RE);
    }
    expect(en['playground.home.coverage.title']).toMatch(/Material 3/i);
    expect(en['playground.home.coverage.title']).toMatch(/Plus more/i);
  });
});
