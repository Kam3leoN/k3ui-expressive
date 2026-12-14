/**
 * Extended semantic color roles (Success / Warning / Info / Note).
 * Not in core MCU MaterialDynamicColors.
 *
 * Precomputed tonal ladders for fixed brand seeds — no MCU import (keeps the
 * lazy base free of the color engine).
 */

import { sysColorCssVars } from './css-vars.js';

export type SemanticName = 'success' | 'warning' | 'info' | 'note';

/** Anchor hues — fixed brand semantics (not derived from primary seed). */
export const SEMANTIC_SEEDS: Record<SemanticName, string> = {
  success: '#146C2E',
  /** Material 2 Orange darken-1 (600) — bright fill; on* is dark (like note). */
  warning: '#FB8C00',
  info: '#0061A4',
  /** Material 2 Amber accent-1 (A100) */
  note: '#FFE57F',
};

export const SEMANTIC_COLOR_ROLES = [
  'success',
  'onSuccess',
  'successContainer',
  'onSuccessContainer',
  'warning',
  'onWarning',
  'warningContainer',
  'onWarningContainer',
  'info',
  'onInfo',
  'infoContainer',
  'onInfoContainer',
  'note',
  'onNote',
  'noteContainer',
  'onNoteContainer',
] as const;

/** Neutral ink when white fails AA on a mid/light brand color (M3 on-surface). */
const ON_DARK = '#1C1B1F';
const ON_LIGHT = '#FFFFFF';

type RoleMap = Record<(typeof SEMANTIC_COLOR_ROLES)[number], string>;

/** Frozen MCU tonal recipes for {@link SEMANTIC_SEEDS} (light / dark). */
const SEMANTIC_ROLES = {
  light: {
    success: '#146C2E',
    onSuccess: ON_LIGHT,
    successContainer: '#a1f6a8',
    onSuccessContainer: ON_DARK,
    warning: '#FB8C00',
    onWarning: ON_DARK,
    warningContainer: '#ffdcc2',
    onWarningContainer: ON_DARK,
    info: '#0061A4',
    onInfo: ON_LIGHT,
    infoContainer: '#d1e4ff',
    onInfoContainer: ON_DARK,
    note: '#FFE57F',
    onNote: ON_DARK,
    noteContainer: '#fff0c1',
    onNoteContainer: ON_DARK,
  },
  dark: {
    success: '#85d98e',
    onSuccess: ON_DARK,
    successContainer: '#00531e',
    onSuccessContainer: ON_LIGHT,
    warning: '#FB8C00',
    onWarning: ON_DARK,
    warningContainer: '#6d3a00',
    onWarningContainer: ON_LIGHT,
    info: '#9fcaff',
    onInfo: ON_DARK,
    infoContainer: '#00497d',
    onInfoContainer: ON_LIGHT,
    note: '#FFE57F',
    onNote: ON_DARK,
    noteContainer: '#544600',
    onNoteContainer: ON_LIGHT,
  },
} as const satisfies Record<'light' | 'dark', RoleMap>;

function normalizeSeed(hex: string): string {
  return hex.startsWith('#') ? hex.toUpperCase() : `#${hex.toUpperCase()}`;
}

function srgbChannel(c: number): number {
  const x = c / 255;
  return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m?.[1]) return 0;
  const n = Number.parseInt(m[1], 16);
  return (
    0.2126 * srgbChannel((n >> 16) & 0xff) +
    0.7152 * srgbChannel((n >> 8) & 0xff) +
    0.0722 * srgbChannel(n & 0xff)
  );
}

function contrastRatio(a: string, b: string): number {
  const L1 = relativeLuminance(a);
  const L2 = relativeLuminance(b);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Pick white or neutral dark for content on 'bg'.
 * Prefer white when it meets 'minRatio' (default AA 4.5:1); otherwise dark ink
 * (bright warning / note fills keep their seed and use dark on*).
 * Pass '7' for WCAG AAA normal text.
 */
export function onColorFor(bgHex: string, minRatio = 4.5): string {
  const bg = normalizeSeed(bgHex);
  const rWhite = contrastRatio(bg, ON_LIGHT);
  const rDark = contrastRatio(bg, ON_DARK);
  if (rWhite >= minRatio) return ON_LIGHT;
  if (rDark >= minRatio) return ON_DARK;
  return rWhite >= rDark ? ON_LIGHT : ON_DARK;
}

/** WCAG contrast ratio between two hex colors (1…21). */
export function contrastRatioHex(a: string, b: string): number {
  return contrastRatio(normalizeSeed(a), normalizeSeed(b));
}

/** CSS vars for success / warning / info / note (+ on* / *Container). */
export function buildSemanticCssVars(dark: boolean): Record<string, string> {
  const roles = dark ? SEMANTIC_ROLES.dark : SEMANTIC_ROLES.light;
  const vars: Record<string, string> = {};
  for (const [key, hex] of Object.entries(roles)) {
    Object.assign(vars, sysColorCssVars(key, hex));
  }
  return vars;
}
