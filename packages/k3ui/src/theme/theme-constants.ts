import type { ColorRoleKey } from './roles.js';

/** Default Theme Builder seed (Indigo) — matches 'default-schemes.json'. */
export const DEFAULT_SEED = '#3F51B5';

/**
 * Neutral-palette tones of the surface roles in AMOLED dark.
 * Standard M3 dark: 4 · 6 · 10 · 12 · 17 · 22 · 24. Here the base surface is
 * pure black (tone 0) and every container keeps a visible step above it, so
 * cards, menus and sheets still read as elevated.
 */
export const AMOLED_SURFACE_TONES = {
  background: 0,
  surface: 0,
  surfaceDim: 0,
  surfaceContainerLowest: 0,
  surfaceContainerLow: 4,
  surfaceContainer: 6,
  surfaceContainerHigh: 10,
  surfaceContainerHighest: 15,
  surfaceBright: 18,
} as const satisfies Partial<Record<ColorRoleKey, number>>;
