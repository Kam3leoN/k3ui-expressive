import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { sanitizeHTML, sanitizeHTMLDetailed, sanitizeSVG } from '../../src/core/sanitize.js';

const sanitizeSrc = resolve(dirname(fileURLToPath(import.meta.url)), '../../src/core/sanitize.ts');

describe('sanitize — CSP / Trusted Types smoke', () => {
  it('strips script tags and content', () => {
    const box = document.createElement('div');
    box.append(sanitizeHTML('ok<script>alert(1)</script><b>safe</b>'));
    expect(box.querySelector('script')).toBeNull();
    expect(box.textContent).toBe('oksafe');
    expect(box.querySelector('b')?.textContent).toBe('safe');
  });

  it('reports tag:script in detailed result', () => {
    const { removed, fragment } = sanitizeHTMLDetailed('<p>x<script src="x.js"></script></p>');
    expect(removed).toContain('tag:script');
    const box = document.createElement('div');
    box.append(fragment);
    expect(box.querySelector('script')).toBeNull();
    expect(box.textContent).toBe('x');
  });

  it('sanitize module source has no eval / Function / innerHTML assignment', () => {
    const src = readFileSync(sanitizeSrc, 'utf8');
    expect(src).not.toMatch(/\beval\s*\(/);
    expect(src).not.toMatch(/\bnew\s+Function\s*\(/);
    expect(src).not.toMatch(/\.innerHTML\s*=/);
  });

  it('rebuilds via createElement (Trusted Types friendly path)', () => {
    const src = readFileSync(sanitizeSrc, 'utf8');
    expect(src).toMatch(/createElement/);
    expect(src).toMatch(/createTextNode/);
    expect(src).toMatch(/DOMParser/);
  });

  it('sanitizeSVG drops script-bearing foreign content', () => {
    const svg = sanitizeSVG(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><circle r="1"/></svg>',
    );
    expect(svg).not.toBeNull();
    expect(svg!.querySelector('script')).toBeNull();
    expect(svg!.querySelector('circle')).not.toBeNull();
  });

  it('Trusted Types createPolicy smoke (skip if API or policy path unavailable)', () => {
    const tt = (globalThis as { trustedTypes?: { createPolicy?: unknown } }).trustedTypes;
    if (typeof tt?.createPolicy !== 'function') {
      /* jsdom typically has no Trusted Types — document the expected consumer path. */
      expect(typeof sanitizeHTML).toBe('function');
      return;
    }
    /*
     * sanitize.ts does not register a TT policy itself; consumers may wrap
     * replaceChildren(sanitizeHTML(...)) under a createHTML that rejects raw strings.
     * Smoke: policy creation must not throw when the API exists.
     */
    const policy = (tt.createPolicy as (name: string, rules: object) => { createHTML: (s: string) => string })(
      `k3ui-sanitize-csp-${Math.random().toString(36).slice(2)}`,
      {
        createHTML: (input: string) => {
          const box = document.createElement('div');
          box.append(sanitizeHTML(input));
          return box.innerHTML;
        },
      },
    );
    const html = policy.createHTML('<b>ok</b><script>x</script>');
    expect(html).toContain('<b>ok</b>');
    expect(html).not.toMatch(/<script/i);
  });
});
