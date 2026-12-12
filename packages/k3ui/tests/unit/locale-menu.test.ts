import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALE_CODES } from '../../src/i18n/index.js';
import {
  LOCALE_MENU,
  coercePlaygroundLocale,
  isPlaygroundLocale,
  localeFlagCode,
  playgroundToI18n,
} from '../../playground/locale-flags.js';

const root = path.resolve(__dirname, '../..');

describe('playground locale menu', () => {
  it('lists English (default) and Français only', () => {
    const codes = LOCALE_MENU.map((e) => e.code);
    expect(codes).toEqual(['en', 'fr']);
    expect(codes).toEqual([...new Set(codes)]);
    expect(LOCALE_MENU[0]?.isDefault).toBe(true);
    expect(LOCALE_MENU[1]?.isDefault).toBeFalsy();
    for (const entry of LOCALE_MENU) {
      expect(entry.label.trim().length).toBeGreaterThan(0);
      expect(entry.flag.trim().length).toBe(2);
      expect(LOCALE_CODES).toContain(entry.i18n);
      expect(playgroundToI18n(entry.code)).toBe(entry.i18n);
      expect(localeFlagCode(entry.code)).toBe(entry.flag);
    }
  });

  it('covers English · Français labels and flags', () => {
    expect(LOCALE_MENU.map((e) => e.label)).toEqual(['English', 'Français']);
    const flags = new Set(LOCALE_MENU.map((e) => e.flag));
    expect(flags.has('gb')).toBe(true);
    expect(flags.has('fr')).toBe(true);
  });

  it('rejects removed playground locales', () => {
    expect(isPlaygroundLocale('nl-BE')).toBe(false);
    expect(isPlaygroundLocale('de')).toBe(false);
    expect(isPlaygroundLocale('it')).toBe(false);
    expect(isPlaygroundLocale('es')).toBe(false);
    expect(isPlaygroundLocale('pt')).toBe(false);
    expect(isPlaygroundLocale('ja')).toBe(false);
    expect(isPlaygroundLocale('xx')).toBe(false);
  });

  it('coerces legacy / removed tags to English (default) or Français', () => {
    expect(coercePlaygroundLocale('de-AT')).toBe('en');
    expect(coercePlaygroundLocale('de')).toBe('en');
    expect(coercePlaygroundLocale('es')).toBe('en');
    expect(coercePlaygroundLocale('pt-BR')).toBe('en');
    expect(coercePlaygroundLocale('nl-BE')).toBe('fr');
    expect(coercePlaygroundLocale('fr')).toBe('fr');
    expect(coercePlaygroundLocale('en')).toBe('en');
    expect(coercePlaygroundLocale('xx')).toBeNull();
  });

  it('wires Settings · Languages chips (not an app-bar split menu)', () => {
    const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
    expect(html).not.toMatch(/id="locale-menu"/);
    expect(html).toMatch(/id="settings-tab-lang"/);
    expect(html).toMatch(/data-settings-locale="en"/);
    expect(html).toMatch(/data-settings-locale="fr"/);
    const items = [...html.matchAll(/data-settings-locale="([a-z-]+)"/g)].map((m) => m[1]);
    expect(items).toEqual(['en', 'fr']);
    expect(html).toMatch(/id="btn-settings"[\s\S]*?class="rail-settings"/);
    expect(html).toMatch(/class="rail-foot"[\s\S]*?id="btn-settings"/);
  });

  it('wires Settings · Background (pattern, scrim, app bar) without preview pane', () => {
    const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
    expect(html).toMatch(/id="settings-tab-background"/);
    expect(html).toMatch(/data-settings-bg="none"/);
    expect(html).toMatch(/data-settings-bg="tires"/);
    expect(html).toMatch(/data-settings-scrim-style="solid"/);
    expect(html).toMatch(/data-settings-scrim-style="blur-dark"/);
    expect(html).toMatch(/data-settings-scrim-style="blur-light"/);
    expect(html).toMatch(/id="settings-scrim-opacity"/);
    expect(html).toMatch(/data-settings-appbar-fill="solid"/);
    expect(html).toMatch(/data-settings-appbar-fill="blur"/);
    expect(html).toMatch(/id="settings-appbar-blur-opacity"/);
    expect(html).toMatch(/id="settings-appbar-shadow"/);
    expect(html).toMatch(/data-k3-surface-pattern="tires"/);
    expect(html).not.toMatch(/settings-hub__pane--preview/);
    const app = fs.readFileSync(path.join(root, 'playground/app.ts'), 'utf8');
    expect(app).toMatch(/'background'/);
    expect(app).toMatch(/DocKeys\.uiBackground/);
    expect(app).toMatch(/DocKeys\.uiScrimOpacity/);
    expect(app).toMatch(/applySurfacePattern/);
    expect(app).toMatch(/applyScrimChrome/);
    expect(app).toMatch(/applyAppbarChrome/);
  });
});
