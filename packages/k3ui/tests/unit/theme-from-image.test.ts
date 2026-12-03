import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('theme from image', () => {
  it('ships MCU-backed extractor and settings From an image control', () => {
    const util = fs.readFileSync(
      path.resolve(__dirname, '../../playground/theme-from-image.ts'),
      'utf8',
    );
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    const app = fs.readFileSync(
      path.resolve(__dirname, '../../playground/app.ts'),
      'utf8',
    );
    expect(util).toMatch(/QuantizerCelebi/);
    expect(util).toMatch(/Score\.score/);
    expect(util).toMatch(/themeSeedsFromImage/);
    expect(util).toMatch(/thumbnail/);
    expect(html).toMatch(/id=["']settings-seed-from-image["']/);
    expect(html).toMatch(/settings-seed-image-input/);
    expect(html).toMatch(/id=["']settings-seed-hex["']/);
    expect(html).toMatch(/id=["']settings-seed-swatch["']/);
    expect(html).toMatch(/data-i18n=["']playground\.ctrl\.settings\.fromImage["']/);
    expect(html).toMatch(/data-settings-sample=["']primary["']/);
    expect(html).toMatch(/data-settings-sample=["']secondary["']/);
    expect(html).toMatch(/data-settings-sample=["']tertiary["']/);
    expect(html).toMatch(/\/theme-samples\/primary\.png/);
    expect(app).toMatch(/wireSettingsFromImage/);
    expect(app).toMatch(/theme-from-image/);
    expect(app).toMatch(/themeFromImage/);
    expect(app).toMatch(/settings-seed-from-image__thumb/);
    expect(app).toMatch(/data-settings-from-image-clear/);
    expect(app).toMatch(/clearFromImage|docStore\.remove\(DocKeys\.themeFromImage\)/);
    expect(app).toMatch(/clearSettingsFromImage/);
    expect(app).toMatch(/setActiveSample/);
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(/settings-seed-from-image__clear[\s\S]*--k3-sys-color-error/);
    expect(css).toMatch(/settings-seed-from-image__sample/);
    expect(css).toMatch(/settings-seed-from-image__sample[\s\S]*height:\s*4rem/);
    expect(css).toMatch(/settings-seed-from-image__sample-media[\s\S]*border-radius:\s*9999px/);
    expect(css).toMatch(
      /settings-seed-from-image__sample\.is-active[\s\S]*settings-sample-ring-pulse/,
    );
    expect(css).toMatch(/@keyframes settings-sample-ring-pulse/);
    for (const name of ['primary.png', 'secondary.png', 'tertiary.png']) {
      expect(
        fs.existsSync(
          path.resolve(__dirname, `../../playground/public/theme-samples/${name}`),
        ),
      ).toBe(true);
    }
  });

  it('has EN/FR copy for from-image + custom hex', () => {
    const en = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../playground/i18n/en.json'), 'utf8'),
    ) as Record<string, string>;
    const fr = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../playground/i18n/fr.json'), 'utf8'),
    ) as Record<string, string>;
    for (const key of [
      'playground.ctrl.settings.fromImage',
      'playground.ctrl.settings.fromImage.reading',
      'playground.ctrl.settings.fromImage.done',
      'playground.ctrl.settings.fromImage.error',
      'playground.ctrl.settings.fromImage.thumb',
      'playground.ctrl.settings.fromImage.clear',
      'playground.ctrl.settings.fromImage.samples',
      'playground.ctrl.settings.fromImage.sample.primary',
      'playground.ctrl.settings.fromImage.sample.secondary',
      'playground.ctrl.settings.fromImage.sample.tertiary',
      'playground.ctrl.settings.customHexHint',
    ]) {
      expect(en[key]).toBeTruthy();
      expect(fr[key]).toBeTruthy();
    }
  });
});
