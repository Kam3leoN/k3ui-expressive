import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fontsDir = path.join(root, 'src/fonts');
const read = (rel: string): string => readFileSync(path.join(root, rel), 'utf8');

function urls(css: string): string[] {
  return [...css.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
}

describe('self-hosted Google Sans Flex', () => {
  it('fonts-ui.css: variable wght faces (latin + latin-ext) + metric fallback', () => {
    const css = read('src/fonts/fonts-ui.css');
    expect(css.match(/font-family: 'Google Sans Flex';/g)).toHaveLength(2);
    expect(css.match(/font-weight: 1 1000;/g)).toHaveLength(2);
    expect(css).toContain('unicode-range: U+0000-00FF');
    expect(css).toContain('unicode-range: U+0100-02BA');
    expect(css).toMatch(
      /font-family: 'Google Sans Flex Fallback';[\s\S]*?size-adjust: 101\.28%;[\s\S]*?ascent-override: 95\.38%;[\s\S]*?descent-override: 28\.24%;[\s\S]*?line-gap-override: 0%;/,
    );
    expect(css).not.toContain("'Google Sans';");
    for (const u of urls(css)) {
      expect(u).toMatch(/google-sans-flex-latin(-ext)?-wght-normal\.woff2$/);
    }
  });

  it('fonts-ui-opsz.css: same family on the opsz + wght files', () => {
    const css = read('src/fonts/fonts-ui-opsz.css');
    expect(css.match(/font-family: 'Google Sans Flex';/g)).toHaveLength(2);
    for (const u of urls(css)) {
      expect(u).toMatch(/google-sans-flex-latin(-ext)?-opsz-normal\.woff2$/);
    }
  });

  it('fonts-ui-google-sans.css keeps the former static faces', () => {
    const css = read('src/fonts/fonts-ui-google-sans.css');
    expect(css).toContain("font-family: 'Google Sans';");
    expect(urls(css).length).toBeGreaterThan(0);
  });

  it('every referenced file ships (woff2 magic) with the OFL license', () => {
    for (const file of ['fonts-ui.css', 'fonts-ui-opsz.css', 'fonts-ui-google-sans.css']) {
      for (const u of urls(read(`src/fonts/${file}`))) {
        const abs = path.join(fontsDir, u);
        expect(existsSync(abs), `${file} → ${u}`).toBe(true);
        expect(readFileSync(abs).subarray(0, 4).toString('latin1')).toBe('wOF2');
      }
    }
    expect(read('src/fonts/google-sans-flex/LICENSE')).toContain(
      'SIL Open Font License, Version 1.1',
    );
  });

  it('package exports the font stylesheets from dist/fonts', () => {
    const pkg = JSON.parse(read('package.json')) as { exports: Record<string, string> };
    expect(pkg.exports['./fonts-ui.css']).toBe('./dist/fonts/fonts-ui.css');
    expect(pkg.exports['./fonts-ui-opsz.css']).toBe('./dist/fonts/fonts-ui-opsz.css');
    expect(pkg.exports['./fonts-ui-google-sans.css']).toBe('./dist/fonts/fonts-ui-google-sans.css');
  });
});

describe('type scale (Compose TypeScaleTokens)', () => {
  const type = read('src/tokens/_type.scss');
  const token = (name: string): string | undefined =>
    type.match(new RegExp(`--k3-sys-typescale-${name}:\\s*([^;]+);`))?.[1].trim();

  it('regular tracking matches the Expressive scale', () => {
    expect(token('display-large-tracking')).toBe('-0.0125rem');
    expect(token('title-medium-tracking')).toBe('0.0125rem');
    expect(token('body-medium-tracking')).toBe('0.0125rem');
    expect(token('body-large-tracking')).toBe('0.03125rem');
    expect(token('label-large-tracking')).toBe('0.00625rem');
  });

  it('emphasized: medium for display / headline / body, bold for title-m/s + labels', () => {
    for (const s of ['display-large', 'display-medium', 'display-small', 'headline-small']) {
      expect(token(`${s}-emphasized-weight`), s).toBe('500');
    }
    for (const s of ['body-large', 'body-medium', 'body-small', 'title-large']) {
      expect(token(`${s}-emphasized-weight`), s).toBe('500');
    }
    for (const s of ['title-medium', 'title-small', 'label-large', 'label-medium', 'label-small']) {
      expect(token(`${s}-emphasized-weight`), s).toBe('700');
    }
    expect(token('body-large-emphasized-tracking')).toBe('0.009375rem');
    expect(token('body-medium-emphasized-tracking')).toBe('0.015625rem');
    expect(token('title-medium-emphasized-tracking')).toBe('0.009375rem');
    expect(token('label-small-emphasized-tracking')).toBe('0.03125rem');
  });

  it('state layers and elevation follow the current sys tokens', () => {
    const color = read('src/tokens/_color.scss');
    expect(color).toContain('--k3-sys-state-focus-opacity: 0.1;');
    expect(color).toContain('--k3-sys-state-pressed-opacity: 0.1;');
    expect(color).toContain('--k3-sys-state-hover-opacity: 0.08;');
    const elevation = read('src/tokens/_elevation.scss');
    expect(elevation).not.toContain('rgb(0 0 0');
    expect(
      elevation.match(/color-mix\(in srgb, var\(--k3-sys-color-shadow, #000\) 30%/g),
    ).toHaveLength(5);
  });
});
