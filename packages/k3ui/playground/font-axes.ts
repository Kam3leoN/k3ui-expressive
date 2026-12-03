/**
 * Playground Google Sans Flex axes — live font-variation-settings on <html>.
 * Axis ranges match googlefonts/googlesans-flex (wght / wdth / opsz / slnt / GRAD / ROND).
 */

import { docStore } from './doc-store.js';

export const FONT_AXES_STORE_KEY = 'theme.fontAxes';

export type FontAxisId = 'wght' | 'wdth' | 'opsz' | 'slnt' | 'GRAD' | 'ROND';

export interface FontAxes {
  wght: number;
  wdth: number;
  opsz: number;
  slnt: number;
  GRAD: number;
  ROND: number;
}

export const DEFAULT_FONT_AXES: Readonly<FontAxes> = {
  wght: 400,
  wdth: 100,
  opsz: 18,
  slnt: 0,
  GRAD: 0,
  ROND: 0,
};

export const FONT_AXIS_META: ReadonlyArray<{
  id: FontAxisId;
  tag: string;
  min: number;
  max: number;
  step: number;
  labelKey: string;
}> = [
  {
    id: 'wght',
    tag: 'wght',
    min: 1,
    max: 1000,
    step: 1,
    labelKey: 'playground.ctrl.settings.font.wght',
  },
  {
    id: 'wdth',
    tag: 'wdth',
    min: 25,
    max: 151,
    step: 1,
    labelKey: 'playground.ctrl.settings.font.wdth',
  },
  {
    id: 'opsz',
    tag: 'opsz',
    min: 1,
    max: 144,
    step: 1,
    labelKey: 'playground.ctrl.settings.font.opsz',
  },
  {
    id: 'slnt',
    tag: 'slnt',
    min: -10,
    max: 0,
    step: 0.1,
    labelKey: 'playground.ctrl.settings.font.slnt',
  },
  {
    id: 'GRAD',
    tag: 'GRAD',
    min: 0,
    max: 100,
    step: 1,
    labelKey: 'playground.ctrl.settings.font.GRAD',
  },
  {
    id: 'ROND',
    tag: 'ROND',
    min: 0,
    max: 100,
    step: 1,
    labelKey: 'playground.ctrl.settings.font.ROND',
  },
];

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function normalizeFontAxes(raw: unknown): FontAxes {
  const src =
    raw && typeof raw === 'object' ? (raw as Partial<Record<FontAxisId, unknown>>) : {};
  const out = { ...DEFAULT_FONT_AXES };
  for (const meta of FONT_AXIS_META) {
    const v = src[meta.id];
    const n = typeof v === 'number' ? v : Number(v);
    if (Number.isFinite(n)) out[meta.id] = clamp(n, meta.min, meta.max);
  }
  return out;
}

export function fontAxesEqual(a: FontAxes, b: FontAxes): boolean {
  return FONT_AXIS_META.every((m) => a[m.id] === b[m.id]);
}

export function isFontAxesAwayFromDefaults(axes: FontAxes): boolean {
  return !fontAxesEqual(axes, DEFAULT_FONT_AXES);
}

/** Build font-variation-settings. Omit wght at 400 so typescale font-weight still maps. */
export function fontVariationSettings(axes: FontAxes): string {
  const parts: string[] = [];
  if (axes.wght !== DEFAULT_FONT_AXES.wght) {
    parts.push(`'wght' ${axes.wght}`);
  }
  parts.push(`'wdth' ${axes.wdth}`);
  parts.push(`'opsz' ${axes.opsz}`);
  parts.push(`'slnt' ${axes.slnt}`);
  parts.push(`'GRAD' ${axes.GRAD}`);
  parts.push(`'ROND' ${axes.ROND}`);
  return parts.join(', ');
}

export function applyFontAxes(axes: FontAxes, target: HTMLElement = document.documentElement): void {
  const next = normalizeFontAxes(axes);
  for (const meta of FONT_AXIS_META) {
    target.style.setProperty(`--k3-font-${meta.id}`, String(next[meta.id]));
  }
  target.style.fontVariationSettings = fontVariationSettings(next);
  target.dataset.k3FontFlex = '1';
}

export function loadStoredFontAxes(): FontAxes {
  return normalizeFontAxes(docStore.get<FontAxes | null>(FONT_AXES_STORE_KEY, null));
}

export function persistFontAxes(axes: FontAxes): void {
  const next = normalizeFontAxes(axes);
  if (fontAxesEqual(next, DEFAULT_FONT_AXES)) {
    docStore.remove(FONT_AXES_STORE_KEY);
  } else {
    docStore.set(FONT_AXES_STORE_KEY, next);
  }
}

export function resetFontAxes(): FontAxes {
  const next = { ...DEFAULT_FONT_AXES };
  persistFontAxes(next);
  applyFontAxes(next);
  return next;
}
