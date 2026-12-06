import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../..');
const mountSrc = readFileSync(resolve(root, 'playground/mount-doc-page.ts'), 'utf8');
const html = readFileSync(resolve(root, 'playground/index.html'), 'utf8');

describe('mountDocPage — Buttons a11y split', () => {
  it('clears all doc-tables / data-doc-mount before remount (no keyboard/motion dupes)', () => {
    expect(mountSrc).toContain("querySelectorAll('.doc-tables");
    expect(mountSrc).toContain("[data-doc-mount]");
    expect(mountSrc).toContain('replaceChildren');
    expect(mountSrc).toContain('hasStaticKeyboard');
    expect(mountSrc).toContain('hasStaticMotion');
  });

  it('ships static Keyboard live frame + Motion once in accessibility HTML', () => {
    const a11y = html.slice(
      html.indexOf('data-buttons-tab="accessibility"'),
      html.indexOf('id="btn-a11y-labs"'),
    );
    expect(a11y).toContain('id="btn-a11y-keyboard"');
    expect(a11y).toContain('id="btn-a11y-keyboard-stage"');
    expect(a11y).toContain('btn-a11y-keyboard-row');
    expect(a11y).toContain('id="btn-a11y-motion"');
    expect(a11y).toContain('id="btn-a11y-focus"');
    expect(a11y).toContain('id="btn-a11y-focus-stage"');
    expect(a11y).toContain('btn-a11y-focus-row');
    expect(a11y).toContain('doc.button.a11yFocus.blurb');
    expect(a11y).toContain('doc.button.a11ySr.col.topic');
    /* Live focusable controls — no illustrated still attrs on the buttons */
    const focusSlice = a11y.slice(
      a11y.indexOf('id="btn-a11y-focus"'),
      a11y.indexOf('id="btn-a11y-motion"'),
    );
    expect(focusSlice).not.toContain('data-focus-demo');
    expect(focusSlice).not.toMatch(/k3-button[^>]*aria-hidden="true"/);
    expect(focusSlice).toContain('dir="ltr"');
    expect(focusSlice).toContain('dir="rtl"');
    /* Legend = ol.variant-guide + li (not loose spans) */
    expect(a11y).toMatch(
      /btn-a11y-focus[\s\S]*?<ol class="variant-guide"[\s\S]*?<li>[\s\S]*?pill-num[\s\S]*?a11yFocus\.guide\.ltr/,
    );
    /* Exactly one keyboard / motion section id in the a11y slice */
    expect(a11y.split('id="btn-a11y-keyboard"').length - 1).toBe(1);
    expect(a11y.split('id="btn-a11y-motion"').length - 1).toBe(1);
    expect(a11y).toMatch(/disabled[\s\S]*a11yKeyboard\.sample\.delete/);
    expect(a11y).toContain('toggle');
    expect(a11y).toContain('playground.btn.follow');
  });
});
