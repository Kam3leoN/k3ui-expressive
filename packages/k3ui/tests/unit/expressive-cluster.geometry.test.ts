import { describe, it, expect } from 'vitest';
import {
  ExpressiveCluster2x2Dp,
  ExpressiveCluster3x3Dp,
  ExpressiveClusterCellDp,
  ExpressiveClusterGapDp,
  ExpressiveClusterIconDp,
  ExpressiveClusterInnerRadiusDp,
  ExpressiveClusterOuterRadiusDp,
  ExpressiveClusterSizeDp,
  expressiveClusterTrackPx,
} from '../../src/components/actions/expressive-cluster.geometry.js';
import {
  ButtonGridCellDp,
  ButtonGridGapDp,
  ButtonGridIconDp,
  ButtonGridInnerRadiusDp,
  ButtonGridOuterRadiusDp,
  ButtonGridSizeDp,
  buttonGridTrackPx,
} from '../../src/components/actions/button-grid.specs.js';
import { ButtonPadSizeDp } from '../../src/components/actions/button-pad.specs.js';

describe('expressive-cluster.geometry', () => {
  it('defines Expressive Small cluster tokens', () => {
    expect(ExpressiveClusterCellDp).toBe(48);
    expect(ExpressiveClusterGapDp).toBe(2);
    expect(ExpressiveClusterOuterRadiusDp).toBe(24);
    expect(ExpressiveClusterInnerRadiusDp).toBe(4);
    expect(ExpressiveClusterIconDp).toBe(28);
    expect(ExpressiveCluster2x2Dp).toBe(98);
    expect(ExpressiveCluster3x3Dp).toBe(148);
  });

  it('computes track lengths', () => {
    expect(expressiveClusterTrackPx(2, 2)).toBe(98);
    expect(expressiveClusterTrackPx(3, 2)).toBe(148);
    expect(expressiveClusterTrackPx(1, 99)).toBe(48);
    expect(expressiveClusterTrackPx(4, 3)).toBe(4 * 48 + 3 * 3);
  });

  it('is the single source for button-grid + button-pad geometry', () => {
    expect(ButtonGridCellDp).toBe(ExpressiveClusterCellDp);
    expect(ButtonGridGapDp).toBe(ExpressiveClusterGapDp);
    expect(ButtonGridOuterRadiusDp).toBe(ExpressiveClusterOuterRadiusDp);
    expect(ButtonGridInnerRadiusDp).toBe(ExpressiveClusterInnerRadiusDp);
    expect(ButtonGridIconDp).toBe(ExpressiveClusterIconDp);
    expect(ButtonGridSizeDp).toBe(ExpressiveCluster3x3Dp);
    expect(buttonGridTrackPx(5, 4)).toBe(expressiveClusterTrackPx(5, 4));

    expect(ButtonPadSizeDp.cell).toBe(ExpressiveClusterSizeDp.cell);
    expect(ButtonPadSizeDp.gap).toBe(ExpressiveClusterSizeDp.gap);
    expect(ButtonPadSizeDp.grid).toBe(ExpressiveCluster2x2Dp);
    expect(ButtonPadSizeDp.outerRadius).toBe(ExpressiveClusterSizeDp.outerRadius);
    expect(ButtonPadSizeDp.innerRadius).toBe(ExpressiveClusterSizeDp.innerRadius);
    expect(ButtonPadSizeDp.icon).toBe(ExpressiveClusterSizeDp.icon);
  });
});
