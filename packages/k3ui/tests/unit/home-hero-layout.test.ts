import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');

describe('home hero layout grid', () => {
  it('places copy + morph on k3-layout-grid spans (not 1fr/1fr)', () => {
    const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
    expect(html).toMatch(
      /class="home-hero-banner k3-layout-grid"/,
    );
    expect(html).toMatch(
      /class="home-hero-banner__copy k3-col-span-6"/,
    );
    expect(html).toMatch(
      /class="home-hero-banner__visual k3-col-span-6"/,
    );
  });

  it('CSS keeps hero on layout gutter and stacks full-width under 905', () => {
    const css = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
    expect(css).not.toContain('grid-template-columns: minmax(0, 1.05fr)');
    expect(css).not.toMatch(/\.home-hero-banner\s*\{[^}]*gap:\s*3rem/s);
    expect(css).toContain('@media (width < 905px)');
    expect(css).toMatch(
      /\.home-hero-banner__copy,\s*\n\s*\.home-hero-banner__visual\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s,
    );
  });

  it('copy block is a frosted secondary-container card (blur 8)', () => {
    const css = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
    expect(css).toMatch(
      /\.home-hero-banner__copy\s*\{[\s\S]*?secondary-container[\s\S]*?backdrop-filter:\s*blur\(8px\)/,
    );
  });
});
