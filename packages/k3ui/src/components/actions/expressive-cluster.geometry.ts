/**
 * Shared Expressive Small cluster geometry — k3-button-grid + k3-button-pad.
 *
 * Cell 48 · gap 2 · outer-r 24 · inner-r 4 · icon 28.
 * Track = n×cell + (n−1)×gap (2×2 → 98 · 3×3 → 148).
 */

export const ExpressiveClusterCellDp = 48;
export const ExpressiveClusterGapDp = 2;
export const ExpressiveClusterOuterRadiusDp = 24;
export const ExpressiveClusterInnerRadiusDp = 4;
export const ExpressiveClusterIconDp = 28;

/** Track length in CSS px: n×cell + (n−1)×gapPx. */
export function expressiveClusterTrackPx(
  n: number,
  gapPx: number,
  cellDp: number = ExpressiveClusterCellDp,
): number {
  return n * cellDp + Math.max(0, n - 1) * gapPx;
}

/** 2×2 total (button-pad). */
export const ExpressiveCluster2x2Dp = expressiveClusterTrackPx(
  2,
  ExpressiveClusterGapDp,
);

/** 3×3 total (button-grid default count=9). */
export const ExpressiveCluster3x3Dp = expressiveClusterTrackPx(
  3,
  ExpressiveClusterGapDp,
);

/** Flat bag for pad-style consumers (`ButtonPadSizeDp`). */
export const ExpressiveClusterSizeDp = {
  cell: ExpressiveClusterCellDp,
  gap: ExpressiveClusterGapDp,
  outerRadius: ExpressiveClusterOuterRadiusDp,
  innerRadius: ExpressiveClusterInnerRadiusDp,
  icon: ExpressiveClusterIconDp,
  grid2x2: ExpressiveCluster2x2Dp,
  grid3x3: ExpressiveCluster3x3Dp,
} as const;
