/**
 * Chart specification tables — sizes in px, default roles and shape cycle.
 */

import type { MaterialShapeName } from '../../shapes/material-shapes-svg.js';

/** Semantic color roles accepted by series config. */
export const CHART_COLOR_ROLES = [
  'primary',
  'tertiary',
  'secondary',
  'error',
  'on-surface-variant',
] as const;

export type ChartColorRole = (typeof CHART_COLOR_ROLES)[number];

/** Default series color cycle (roles, then mixes). */
export const CHART_DEFAULT_COLORS: readonly string[] = [
  'var(--k3-sys-color-primary)',
  'var(--k3-sys-color-tertiary)',
  'var(--k3-sys-color-secondary)',
  'var(--k3-sys-color-error)',
  'color-mix(in srgb, var(--k3-sys-color-primary) 55%, var(--k3-sys-color-tertiary))',
  'color-mix(in srgb, var(--k3-sys-color-tertiary) 55%, var(--k3-sys-color-secondary))',
];

/** Default Material shape cycle for legend markers and point glyphs. */
export const CHART_DEFAULT_SHAPES: readonly MaterialShapeName[] = [
  'Circle',
  'Clover4Leaf',
  'Cookie4Sided',
  'Diamond',
  'Sunny',
  'Pill',
];

export const CHART_DEFAULT_HEIGHT = 260;
export const CHART_SPARKLINE_HEIGHT = 40;
export const CHART_DONUT_SIZE = 220;
export const CHART_DONUT_THICKNESS = 28;
export const CHART_PAD_ANGLE = 0;
export const CHART_CORNER_RADIUS = 6;
export const CHART_PIE_INNER_CORNER = 4;
export const CHART_PIE_HUB = 10;
export const CHART_SLICE_GAP = 2;
export const CHART_SLICE_EXPLODE = 6;
export const CHART_BAR_RADIUS = 8;
export const CHART_BAR_GAP = 4;
export const CHART_STACK_GAP = 2;
export const CHART_MARGIN = { top: 12, right: 12, bottom: 28, left: 40 } as const;
export const CHART_Y_TICKS = 4;
export const CHART_MARKER_SIZE = 10;
export const CHART_ACTIVE_HALO = 8;
export const CHART_HOVER_PAD = 6;
