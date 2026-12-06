/**
 * Button Grid — Material 3 Expressive pad / FAB reveal.
 *
 * Allowed counts: 4 · 6 · 8 · 9 (default) · 10.
 * Duo (2) → use k3-button-group, not this grid.
 *
 * Geometry (Small): shared with button-pad via expressive-cluster.geometry.
 *
 * @see ./expressive-cluster.geometry.ts
 * @see https://m3.material.io/components/buttons/overview
 */

import {
  ExpressiveCluster3x3Dp,
  ExpressiveClusterCellDp,
  ExpressiveClusterGapDp,
  ExpressiveClusterIconDp,
  ExpressiveClusterInnerRadiusDp,
  ExpressiveClusterOuterRadiusDp,
  expressiveClusterTrackPx,
} from './expressive-cluster.geometry.js';

export type ButtonGridVariant = 'filled' | 'tonal' | 'outlined';
export type ButtonGridOrientation = 'horizontal' | 'vertical';
export type ButtonGridOrder = 'sequential' | 'shuffle';

/** Allowed color styles (no elevated — dense 2dp cluster). */
export const BUTTON_GRID_VARIANTS = ['filled', 'tonal', 'outlined'] as const;

/** Allowed cell counts (2 → Button Group; odds except 9 out of scope). */
export const BUTTON_GRID_ALLOWED_COUNTS = [4, 6, 8, 9, 10] as const;
export type ButtonGridCount = (typeof BUTTON_GRID_ALLOWED_COUNTS)[number];

/** @deprecated Prefer row/col edge flags — kept for 3×3 backward-compat exports. */
export type ButtonGridPosition =
  | 'tl'
  | 'tc'
  | 'tr'
  | 'ml'
  | 'mc'
  | 'mr'
  | 'bl'
  | 'bc'
  | 'br';

/** Cell metadata for layout + Expressive stagger / corners. */
export interface ButtonGridCellDef {
  index: number;
  row: number;
  col: number;
  /** 0 = centre-ish, 1 = mid ring, 2 = outer */
  staggerDistance: 0 | 1 | 2;
  edgeTop: boolean;
  edgeBottom: boolean;
  edgeStart: boolean;
  edgeEnd: boolean;
  /** Legacy 3×3 position token when cols=rows=3; else empty. */
  position?: ButtonGridPosition;
}

export const BUTTON_GRID_DEFAULT_LABELS: string[] = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
];

/** Cell size (dp) — shared Expressive Small cluster. */
export const ButtonGridCellDp = ExpressiveClusterCellDp;
/** CSS gap between cells (dp). */
export const ButtonGridGapDp = ExpressiveClusterGapDp;
/** Total 3×3 grid size — default count=9. */
export const ButtonGridSizeDp = ExpressiveCluster3x3Dp;
/** Outer corner radius (dp). */
export const ButtonGridOuterRadiusDp = ExpressiveClusterOuterRadiusDp;
/** Inner / seam corner radius (dp). */
export const ButtonGridInnerRadiusDp = ExpressiveClusterInnerRadiusDp;
/** FAB Material Symbol size (dp). */
export const ButtonGridIconDp = ExpressiveClusterIconDp;

/** Stagger open delays (ms) — centre → edges → corners. */
export const ButtonGridStaggerMs = {
  0: 40,
  1: 110,
  2: 180,
} as const;

/** Horizontal (default) cols×rows per count. Vertical swaps. */
const SHAPE_HORIZONTAL: Record<ButtonGridCount, { cols: number; rows: number }> = {
  4: { cols: 2, rows: 2 },
  6: { cols: 3, rows: 2 },
  8: { cols: 4, rows: 2 },
  9: { cols: 3, rows: 3 },
  10: { cols: 5, rows: 2 },
};

const POS_3X3: ButtonGridPosition[] = [
  'tl',
  'tc',
  'tr',
  'ml',
  'mc',
  'mr',
  'bl',
  'bc',
  'br',
];

export function isButtonGridCount(value: unknown): value is ButtonGridCount {
  return (
    typeof value === 'number' &&
    (BUTTON_GRID_ALLOWED_COUNTS as readonly number[]).includes(value)
  );
}

/** Invalid / 2 / odds → 9 (duo belongs on Button Group). */
export function normalizeButtonGridCount(value: unknown): ButtonGridCount {
  const n = typeof value === 'number' ? value : Number(value);
  if (isButtonGridCount(n)) return n;
  return 9;
}

export function normalizeButtonGridOrientation(
  value: unknown,
): ButtonGridOrientation {
  return value === 'vertical' ? 'vertical' : 'horizontal';
}

export function normalizeButtonGridOrder(value: unknown): ButtonGridOrder {
  return value === 'shuffle' ? 'shuffle' : 'sequential';
}

export function normalizeButtonGridVariant(value: unknown): ButtonGridVariant {
  return (BUTTON_GRID_VARIANTS as readonly string[]).includes(value as string)
    ? (value as ButtonGridVariant)
    : 'filled';
}

/** Default labels for a count — count 10 ends with 0 (PIN pad). */
export function defaultLabelsFor(count: ButtonGridCount): string[] {
  if (count === 9) return [...BUTTON_GRID_DEFAULT_LABELS];
  if (count === 10) {
    return ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  }
  return Array.from({ length: count }, (_, i) => String(i + 1));
}

export function resolveGridShape(
  count: ButtonGridCount,
  orientation: ButtonGridOrientation = 'horizontal',
): { cols: number; rows: number } {
  const base = SHAPE_HORIZONTAL[count];
  if (orientation === 'vertical') {
    return { cols: base.rows, rows: base.cols };
  }
  return { cols: base.cols, rows: base.rows };
}

/** Track length in CSS px: n×cell + (n-1)×gapPx. */
export function buttonGridTrackPx(n: number, gapPx: number): number {
  return expressiveClusterTrackPx(n, gapPx);
}

/**
 * FAB open stagger origin — cells grow toward the grid centre.
 * Returns a CSS `transform-origin` value (`"ox oy"`).
 */
export function buttonGridTransformOrigin(
  row: number,
  col: number,
  rows: number,
  cols: number,
): string {
  const cr = (rows - 1) / 2;
  const cc = (cols - 1) / 2;
  const ox = col < cc ? '100%' : col > cc ? '0%' : '50%';
  const oy = row < cr ? '100%' : row > cr ? '0%' : '50%';
  return `${ox} ${oy}`;
}

function staggerFor(row: number, col: number, rows: number, cols: number): 0 | 1 | 2 {
  const cr = (rows - 1) / 2;
  const cc = (cols - 1) / 2;
  const d = Math.max(Math.abs(row - cr), Math.abs(col - cc));
  if (d < 0.5) return 0;
  if (d < 1.5) return 1;
  return 2;
}

/** Build cell meta for an N×M grid (reading order). */
export function buildButtonGridCells(
  count: ButtonGridCount,
  orientation: ButtonGridOrientation = 'horizontal',
): ButtonGridCellDef[] {
  const { cols, rows } = resolveGridShape(count, orientation);
  const legacy3 = cols === 3 && rows === 3;
  const cells: ButtonGridCellDef[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    cells.push({
      index: i,
      row,
      col,
      staggerDistance: staggerFor(row, col, rows, cols),
      edgeTop: row === 0,
      edgeBottom: row === rows - 1,
      edgeStart: col === 0,
      edgeEnd: col === cols - 1,
      position: legacy3 ? POS_3X3[i] : undefined,
    });
  }
  return cells;
}

/** Legacy 3×3 cell table (default layout). */
export const BUTTON_GRID_CELLS: ButtonGridCellDef[] = buildButtonGridCells(9, 'horizontal');

export const ButtonGridSpecs = {
  defaultVariant: 'filled' as ButtonGridVariant,
  defaultTriggerFab: true,
  defaultCount: 9 as ButtonGridCount,
  defaultOrientation: 'horizontal' as ButtonGridOrientation,
  defaultOrder: 'sequential' as ButtonGridOrder,
  allowedCounts: BUTTON_GRID_ALLOWED_COUNTS,
  cellCount: 9,
  cellDp: ButtonGridCellDp,
  gapDp: ButtonGridGapDp,
  sizeDp: ButtonGridSizeDp,
  outerRadiusDp: ButtonGridOuterRadiusDp,
  innerRadiusDp: ButtonGridInnerRadiusDp,
  iconDp: ButtonGridIconDp,
  staggerMs: ButtonGridStaggerMs,
  cells: BUTTON_GRID_CELLS,
  defaultLabels: BUTTON_GRID_DEFAULT_LABELS,
  accessibility: {
    role: 'group',
    fabLabel: 'Open grid',
    autoPadForReducedMotion: true,
  },
  animations: {
    openMs: 500,
    closeMs: 420,
    /** Hold selected circle morph before shuffle / FAB collapse (= spatial-fast). */
    selectMorphMs: 350,
  },
} as const;

/**
 * Normalize labels to exactly `count` entries (pad / truncate from defaults).
 * Empty / missing → full defaults for that count.
 */
export function normalizeButtonGridLabels(
  labels: string[] | null | undefined,
  count: ButtonGridCount = 9,
): string[] {
  const base = defaultLabelsFor(count);
  if (!labels?.length) return base;
  for (let i = 0; i < count; i++) {
    const v = labels[i];
    if (v != null && String(v).trim()) base[i] = String(v).trim();
  }
  return base;
}

/** Parse CSV 'labels' attribute → raw parts (normalize later with count). */
export function parseButtonGridLabelsAttr(raw: string | null): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Fisher–Yates shuffle (mutates copy). Optional RNG for tests. */
export function shuffleLabels(
  labels: readonly string[],
  random: () => number = Math.random,
): string[] {
  const out = [...labels];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}
