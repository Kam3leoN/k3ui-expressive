import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Regression — `.demo-frame--stack.demo-case-stage` (compound, no space)
 * matched nothing, so absolute-content demos (parallax) collapsed to width 0.
 */
describe('demo-frame--stack stage width', () => {
  it('targets stage as a descendant of .demo-case', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(
      /\.demo-frame--cases\.demo-frame--stack\s*>\s*\.demo-case\s*>\s*\.demo-case-stage\s*\{/,
    );
    expect(css).toMatch(
      /\.demo-frame--cases\.demo-frame--stack\s*>\s*\.demo-case\s*>\s*\.demo-case-stage\s*>\s*\*\s*\{[\s\S]*?width:\s*100%/,
    );
    expect(css).not.toMatch(
      /\.demo-frame--cases\.demo-frame--stack\.demo-case-stage\s*\{/,
    );
  });

  it('parallax demo uses layout grid full-width stage', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    const chunk = html.slice(
      html.indexOf('id="page-parallax"'),
      html.indexOf('id="page-text-bounce"'),
    );
    expect(chunk).toMatch(/k3-layout-grid/);
    expect(chunk).toMatch(/k3-col-full/);
    expect(chunk).toMatch(/k3-parallax/);
    expect(chunk).not.toMatch(/demo-frame--stack/);
  });
});
