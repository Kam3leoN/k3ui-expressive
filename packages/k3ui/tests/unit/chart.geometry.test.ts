import { describe, expect, it } from 'vitest';
import {
  arcSlices,
  areaPath,
  bandCenters,
  pointCenters,
  barRects,
  chartCategoryCenters,
  chartPlotBox,
  chartXLabelAnchor,
  donutStrokePath,
  hitPolarSlice,
  insetArcAngles,
  linePath,
  nearestIndex,
  niceTicks,
  polarPointerDeg,
  roundedRectPath,
  scaleLinear,
  sectorPath,
} from '../../src/components/containment/chart.geometry.js';

const plot = { x: 40, y: 12, w: 240, h: 160 };

describe('chart geometry', () => {
  it('scales linearly and builds nice ticks', () => {
    const s = scaleLinear([0, 100], [0, 50]);
    expect(s(50)).toBe(25);
    const ticks = niceTicks(0, 80, 4);
    expect(ticks[0]).toBeLessThanOrEqual(0);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(80);
  });

  it('builds linear, step and monotone paths', () => {
    const pts = [
      { x: 0, y: 10 },
      { x: 10, y: 0 },
      { x: 20, y: 8 },
    ];
    expect(linePath(pts, 'linear')).toContain('L 10 0');
    expect(linePath(pts, 'step')).toContain('L 10 10');
    expect(linePath(pts, 'monotone')).toContain('C ');
    expect(areaPath(pts, 20, 'linear')).toMatch(/Z$/);
  });

  it('mirrors category centers in RTL', () => {
    const ltr = bandCenters(3, 0, 90, false);
    const rtl = bandCenters(3, 0, 90, true);
    expect(ltr[0]).toBeLessThan(ltr[2]!);
    expect(rtl[0]).toBeGreaterThan(rtl[2]!);
  });

  it('places line / area points on the plot edges', () => {
    const ltr = pointCenters(4, 40, 240, false);
    expect(ltr[0]).toBe(40);
    expect(ltr[3]).toBe(280);
    expect(ltr[1]).toBe(120);
    const rtl = pointCenters(4, 40, 240, true);
    expect(rtl[0]).toBe(280);
    expect(rtl[3]).toBe(40);
    expect(pointCenters(1, 40, 240, false)).toEqual([160]);
  });

  it('lays out grouped and stacked bars in both orientations', () => {
    const values = [
      [4, 2],
      [3, 5],
    ];
    const groupedV = barRects({
      plot,
      categories: 2,
      seriesCount: 2,
      values,
      domain: [0, 8],
      layout: 'vertical',
      stacked: false,
      rtl: false,
    });
    const stackedV = barRects({
      plot,
      categories: 2,
      seriesCount: 2,
      values,
      domain: [0, 8],
      layout: 'vertical',
      stacked: true,
      rtl: false,
    });
    const groupedH = barRects({
      plot,
      categories: 2,
      seriesCount: 2,
      values,
      domain: [0, 8],
      layout: 'horizontal',
      stacked: false,
      rtl: false,
    });
    const stackedH = barRects({
      plot,
      categories: 2,
      seriesCount: 2,
      values,
      domain: [0, 8],
      layout: 'horizontal',
      stacked: true,
      rtl: false,
    });
    expect(groupedV).toHaveLength(4);
    expect(stackedV).toHaveLength(4);
    expect(groupedH).toHaveLength(4);
    expect(stackedH).toHaveLength(4);
    expect(groupedV[0]!.x).not.toBe(groupedV[1]!.x);
    expect(stackedV[0]!.x).toBe(stackedV[1]!.x);
    expect(groupedH[0]!.y).not.toBe(groupedH[1]!.y);
    expect(stackedH[0]!.y).toBe(stackedH[1]!.y);
    expect(stackedV[1]!.y).toBeLessThan(stackedV[0]!.y);
    const vGap = stackedV[0]!.y - (stackedV[1]!.y + stackedV[1]!.h);
    const hGap = stackedH[1]!.x - (stackedH[0]!.x + stackedH[0]!.w);
    expect(vGap).toBeGreaterThanOrEqual(1.5);
    expect(Math.abs(vGap - hGap)).toBeLessThan(0.6);
  });

  it('rounds rects and builds gapped arcs', () => {
    expect(roundedRectPath(0, 0, 20, 10, [4, 4, 0, 0])).toContain('Q');
    const slices = arcSlices([50, 30, 20], 4);
    expect(slices).toHaveLength(3);
    expect(slices[0]!.end).toBeGreaterThan(slices[0]!.start);
    expect(sectorPath(50, 50, 40, 24, slices[0]!.start, slices[0]!.end, 6, 2, 6)).toContain('A');
    const pie = sectorPath(50, 50, 40, 0, -90, 0, 6, 2, 3);
    expect(pie).toContain('Q');
    expect(pie).not.toContain('M 50 50');
    expect(donutStrokePath(50, 50, 32, slices[0]!.start, slices[0]!.end)).toContain('A');
    const inset = insetArcAngles(0, 90, 32, 8);
    expect(inset.start).toBeGreaterThan(0);
    expect(inset.end).toBeLessThan(90);
    expect(nearestIndex(12, [10, 20, 30])).toBe(0);
  });

  it('keeps line and area points on the plot edges', () => {
    const box = chartPlotBox('area', 'vertical', 320, 260, true, true);
    expect(box.x).toBe(40);
    const centers = chartCategoryCenters('area', 'area', 3, box.x, box.w, false);
    expect(centers[0]).toBe(box.x);
    expect(centers[centers.length - 1]).toBe(box.x + box.w);
    expect(chartCategoryCenters('bar', 'area', 2, 0, 100, false)).toEqual([25, 75]);
    expect(chartXLabelAnchor(0, 3, false, 'area')).toBe('start');
    expect(chartXLabelAnchor(2, 3, false, 'area')).toBe('end');
    expect(chartXLabelAnchor(0, 3, false, 'bar')).toBe('middle');
  });

  it('hits a polar slice from the pointer angle', () => {
    const slices = arcSlices([50, 50], 0);
    const deg = polarPointerDeg(100, 50, { left: 0, top: 0, width: 100, height: 100 });
    const hit = hitPolarSlice(deg, slices, [{ key: 'a' }, { key: 'b' }], []);
    expect(hit).toBeGreaterThanOrEqual(0);
    expect(hitPolarSlice(deg, slices, [{ key: 'a' }, { key: 'b' }], ['a', 'b'])).toBe(-1);
  });
});
