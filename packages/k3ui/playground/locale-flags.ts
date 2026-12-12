/**
 * Country flags via `flag-icons` (lipis) — playground only.
 * - `1x1` → icon slots (square + 4dp radius)
 * - `4x3` → wider surfaces elsewhere
 *
 * Settings · Languages: English (default) + Français only.
 */
/// <reference types="vite/client" />

import type { LocaleCode } from '../src/i18n/index.js';

import en1x1 from 'flag-icons/flags/1x1/gb.svg?raw';
import en4x3 from 'flag-icons/flags/4x3/gb.svg?raw';
import fr1x1 from 'flag-icons/flags/1x1/fr.svg?raw';
import fr4x3 from 'flag-icons/flags/4x3/fr.svg?raw';

export type FlagRatio = '1x1' | '4x3';

/** Playground language choice — English (default) · Français. */
export type PlaygroundLocale = 'en' | 'fr';

export type LocaleMenuEntry = {
  /** `data-locale` / storage key */
  code: PlaygroundLocale;
  /** flag-icons ISO 3166-1 alpha-2 (gb for English) */
  flag: string;
  /** Native endonym */
  label: string;
  /** Bundled i18n catalog */
  i18n: LocaleCode;
  /** BCP 47 for `<html lang>` */
  htmlLang: string;
  /** Shown as the default option in Settings · Languages */
  isDefault?: boolean;
};

/** Ordered Settings · Languages options — English first (default). */
export const LOCALE_MENU: readonly LocaleMenuEntry[] = [
  { code: 'en', flag: 'gb', label: 'English', i18n: 'en', htmlLang: 'en', isDefault: true },
  { code: 'fr', flag: 'fr', label: 'Français', i18n: 'fr', htmlLang: 'fr' },
] as const;

const MENU_BY_CODE: Record<PlaygroundLocale, LocaleMenuEntry> = Object.fromEntries(
  LOCALE_MENU.map((e) => [e.code, e]),
) as Record<PlaygroundLocale, LocaleMenuEntry>;

/** Old / removed tags → English (default) or Français. */
const LEGACY_LOCALE: Record<string, PlaygroundLocale> = {
  'de-at': 'en',
  'de-ch': 'en',
  de: 'en',
  it: 'en',
  es: 'en',
  pt: 'en',
  'pt-br': 'en',
  'nl-be': 'fr',
  nl: 'fr',
  sv: 'en',
  fi: 'en',
  pl: 'en',
  cs: 'en',
  ro: 'en',
  hu: 'en',
  el: 'en',
  uk: 'en',
  tr: 'en',
  he: 'en',
  zh: 'en',
  ja: 'en',
};

const FLAG_SVG: Record<FlagRatio, Record<string, string>> = {
  '1x1': {
    fr: fr1x1,
    gb: en1x1,
  },
  '4x3': {
    fr: fr4x3,
    gb: en4x3,
  },
};

export function isPlaygroundLocale(value: string): value is PlaygroundLocale {
  return value === 'en' || value === 'fr';
}

/** Resolve a stored / legacy tag to a playground locale (or null). */
export function coercePlaygroundLocale(value: string): PlaygroundLocale | null {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  if (isPlaygroundLocale(raw)) return raw;
  const key = raw.toLowerCase();
  if (Object.hasOwn(LEGACY_LOCALE, key)) return LEGACY_LOCALE[key]!;
  const lang = key.split(/[-_]/)[0] ?? '';
  if (isPlaygroundLocale(lang)) return lang;
  if (Object.hasOwn(LEGACY_LOCALE, lang)) return LEGACY_LOCALE[lang]!;
  return null;
}

export function localeMenuEntry(locale: PlaygroundLocale): LocaleMenuEntry {
  return MENU_BY_CODE[locale];
}

/** Map a playground selection to its i18n catalog code. */
export function playgroundToI18n(locale: PlaygroundLocale): LocaleCode {
  return MENU_BY_CODE[locale].i18n;
}

/** Flag ISO code for a playground locale. */
export function localeFlagCode(locale: PlaygroundLocale): string {
  return MENU_BY_CODE[locale].flag;
}

/** Raw SVG markup for a flag ISO code + ratio. */
export function flagSvg(flag: string, ratio: FlagRatio = '1x1'): string {
  return FLAG_SVG[ratio][flag] ?? FLAG_SVG[ratio].gb;
}

/** Raw SVG markup for a locale + ratio. */
export function localeFlagSvg(locale: PlaygroundLocale, ratio: FlagRatio = '1x1'): string {
  return flagSvg(localeFlagCode(locale), ratio);
}

/** Data-URI (img / CSS background) for a locale + ratio. */
export function localeFlagDataUri(
  locale: PlaygroundLocale,
  ratio: FlagRatio = '1x1',
): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(localeFlagSvg(locale, ratio))}`;
}

/** Paint a host element with an inline SVG flag (slot-safe, no broken `<img>`). */
export function setLocaleFlagEl(
  el: HTMLElement | null,
  localeOrFlag: PlaygroundLocale | string,
  ratio: FlagRatio = '1x1',
): void {
  if (!el) return;
  const flag = isPlaygroundLocale(localeOrFlag)
    ? localeFlagCode(localeOrFlag)
    : localeOrFlag;
  el.classList.add('flag-icon', `flag-icon--${ratio}`);
  el.classList.remove(ratio === '1x1' ? 'flag-icon--4x3' : 'flag-icon--1x1');
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('translate', 'no');
  /* Trusted package SVG — inline so slotted styles cannot break URL loads */
  el.innerHTML = flagSvg(flag, ratio);
}

function localeFlagHosts(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-locale-flag]')];
}

/** Wire Settings · Languages flag hosts. */
export function mountLocaleFlags(locale: PlaygroundLocale): void {
  for (const el of localeFlagHosts()) {
    const code = el.getAttribute('data-locale-flag');
    if (!code) continue;
    const ratioAttr = el.getAttribute('data-flag-ratio');
    const ratio: FlagRatio = ratioAttr === '4x3' ? '4x3' : '1x1';
    setLocaleFlagEl(el, code, ratio);
  }
  void locale;
}
