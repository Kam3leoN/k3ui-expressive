/**
 * Playground Material Symbols axes — FILL / wght / GRAD / opsz on <html> tokens.
 * @see https://m3.material.io/styles/icons/overview
 */

import { docStore } from './doc-store.js';

export const ICON_AXES_STORE_KEY = 'theme.iconAxes';

export type IconAxisId = 'FILL' | 'wght' | 'GRAD' | 'opsz';

export interface IconAxes {
  FILL: number;
  wght: number;
  GRAD: number;
  opsz: number;
}

export const DEFAULT_ICON_AXES: Readonly<IconAxes> = {
  FILL: 0,
  wght: 400,
  GRAD: 0,
  opsz: 24,
};

export const ICON_AXIS_META: ReadonlyArray<{
  id: IconAxisId;
  tag: string;
  min: number;
  max: number;
  step: number;
  labelKey: string;
  /** CSS custom property on :root (M3 icon tokens). */
  cssVar: string;
}> = [
  {
    id: 'FILL',
    tag: 'FILL',
    min: 0,
    max: 1,
    step: 1,
    labelKey: 'playground.ctrl.settings.icons.FILL',
    cssVar: '--k3-sys-icon-fill',
  },
  {
    id: 'wght',
    tag: 'wght',
    min: 100,
    max: 700,
    step: 1,
    labelKey: 'playground.ctrl.settings.icons.wght',
    cssVar: '--k3-sys-icon-weight',
  },
  {
    id: 'GRAD',
    tag: 'GRAD',
    min: -50,
    max: 200,
    step: 1,
    labelKey: 'playground.ctrl.settings.icons.GRAD',
    cssVar: '--k3-sys-icon-grade',
  },
  {
    id: 'opsz',
    tag: 'opsz',
    min: 20,
    max: 48,
    step: 1,
    labelKey: 'playground.ctrl.settings.icons.opsz',
    cssVar: '--k3-sys-icon-optical-size',
  },
];

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function normalizeIconAxes(raw: unknown): IconAxes {
  const src =
    raw && typeof raw === 'object' ? (raw as Partial<Record<IconAxisId, unknown>>) : {};
  const out = { ...DEFAULT_ICON_AXES };
  for (const meta of ICON_AXIS_META) {
    const v = src[meta.id];
    const n = typeof v === 'number' ? v : Number(v);
    if (!Number.isFinite(n)) continue;
    out[meta.id] = clamp(n, meta.min, meta.max);
  }
  /* FILL is binary in M3 Symbols. */
  out.FILL = out.FILL >= 0.5 ? 1 : 0;
  return out;
}

export function iconAxesEqual(a: IconAxes, b: IconAxes): boolean {
  return ICON_AXIS_META.every((m) => a[m.id] === b[m.id]);
}

export function isIconAxesAwayFromDefaults(axes: IconAxes): boolean {
  return !iconAxesEqual(axes, DEFAULT_ICON_AXES);
}

export function applyIconAxes(
  axes: IconAxes,
  target: HTMLElement = document.documentElement,
): void {
  const next = normalizeIconAxes(axes);
  for (const meta of ICON_AXIS_META) {
    target.style.setProperty(meta.cssVar, String(next[meta.id]));
    target.style.setProperty(`--k3-icon-${meta.id}`, String(next[meta.id]));
  }
  target.dataset.k3IconAxes = '1';
}

export function loadStoredIconAxes(): IconAxes {
  return normalizeIconAxes(docStore.get<IconAxes | null>(ICON_AXES_STORE_KEY, null));
}

export function persistIconAxes(axes: IconAxes): void {
  const next = normalizeIconAxes(axes);
  if (iconAxesEqual(next, DEFAULT_ICON_AXES)) {
    docStore.remove(ICON_AXES_STORE_KEY);
  } else {
    docStore.set(ICON_AXES_STORE_KEY, next);
  }
}

export function resetIconAxes(): IconAxes {
  const next = { ...DEFAULT_ICON_AXES };
  persistIconAxes(next);
  applyIconAxes(next);
  return next;
}
