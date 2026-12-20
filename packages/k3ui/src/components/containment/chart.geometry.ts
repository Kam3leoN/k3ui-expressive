/**
 * Chart geometry — scales, ticks, curves, bars, arcs. Pure functions, no DOM.
 */

import type { ChartCurve, ChartLayout, ChartSparklineVariant, ChartType } from './chart.state.js';
import {
  CHART_BAR_GAP,
  CHART_BAR_RADIUS,
  CHART_MARGIN,
  CHART_PIE_HUB,
  CHART_STACK_GAP,
} from './chart.specs.js';

export interface PlotBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface Point2 {
  readonly x: number;
  readonly y: number;
}

export interface BarRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly r: readonly [number, number, number, number];
  readonly seriesIndex: number;
  readonly categoryIndex: number;
  readonly value: number;
}

export interface ArcSlice {
  readonly start: number;
  readonly end: number;
  readonly mid: number;
  readonly value: number;
  readonly index: number;
}

/**
 * Linear scale from domain to range.
 * @param domain - Input range [d0, d1].
 * @param range - Output range [r0, r1].
 */
export function scaleLinear(
  domain: readonly [number, number],
  range: readonly [number, number],
): (v: number) => number {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0);
}

/**
 * Nice tick values covering [min, max].
 * @param min - Domain min.
 * @param max - Domain max.
 * @param count - Target tick count.
 */
export function niceTicks(min: number, max: number, count: number): number[] {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const span = hi - lo || 1;
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step * 0.5; v += step) {
    ticks.push(Number(v.toPrecision(12)));
  }
  return ticks;
}

/**
 * Formats a tick for axis labels.
 * @param value - Numeric tick.
 */
export function formatTick(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  if (abs >= 1000) return `${(value / 1000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1);
}

/**
 * Builds an SVG path through points.
 * @param points - Pixel points in order.
 * @param curve - Interpolation.
 */
export function linePath(points: readonly Point2[], curve: ChartCurve): string {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`;
  if (curve === 'linear') {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }
  if (curve === 'step') {
    let d = `M ${points[0]!.x} ${points[0]!.y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]!;
      const cur = points[i]!;
      d += ` L ${cur.x} ${prev.y} L ${cur.x} ${cur.y}`;
    }
    return d;
  }
  // Fritsch–Carlson monotone cubic, converted to cubic Bézier segments.
  const n = points.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1]!.x - points[i]!.x;
    dy[i] = (points[i + 1]!.y - points[i]!.y) / (dx[i] || 1);
  }
  m[0] = dy[0] ?? 0;
  m[n - 1] = dy[n - 2] ?? 0;
  for (let i = 1; i < n - 1; i++) {
    m[i] = dy[i - 1]! * dy[i]! <= 0 ? 0 : (dy[i - 1]! + dy[i]!) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(dy[i]!) < 1e-12) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i]! / dy[i]!;
    const b = m[i + 1]! / dy[i]!;
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * dy[i]!;
      m[i + 1] = t * b * dy[i]!;
    }
  }
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    const h = dx[i]!;
    d += ` C ${p0.x + h / 3} ${p0.y + (m[i]! * h) / 3} ${p1.x - h / 3} ${p1.y - (m[i + 1]! * h) / 3} ${p1.x} ${p1.y}`;
  }
  return d;
}

/**
 * Area path closed to a baseline.
 * @param points - Top edge.
 * @param baseline - Baseline Y per point, or a constant Y.
 * @param curve - Top-edge interpolation.
 */
export function areaPath(
  points: readonly Point2[],
  baseline: readonly Point2[] | number,
  curve: ChartCurve,
): string {
  if (!points.length) return '';
  const top = linePath(points, curve);
  if (typeof baseline === 'number') {
    const first = points[0]!;
    const last = points[points.length - 1]!;
    return `${top} L ${last.x} ${baseline} L ${first.x} ${baseline} Z`;
  }
  const back = [...baseline].reverse();
  const backPath = linePath(back, curve).replace(/^M/, 'L');
  return `${top} ${backPath} Z`;
}

/**
 * Category band centers along an axis.
 * @param count - Category count.
 * @param start - Axis start.
 * @param size - Axis length.
 * @param rtl - Mirror along the axis.
 */
export function bandCenters(
  count: number,
  start: number,
  size: number,
  rtl: boolean,
): number[] {
  if (count <= 0) return [];
  const band = size / count;
  return Array.from({ length: count }, (_, i) => {
    const idx = rtl ? count - 1 - i : i;
    return start + band * idx + band / 2;
  });
}

/**
 * Category positions on a point scale: first at `start`, last at `start + size`.
 * A single category sits in the middle. Used by line, area and sparkline.
 * @param count - Category count.
 * @param start - Axis start.
 * @param size - Axis length.
 * @param rtl - Mirror along the axis.
 */
export function pointCenters(
  count: number,
  start: number,
  size: number,
  rtl: boolean,
): number[] {
  if (count <= 0) return [];
  if (count === 1) return [start + size / 2];
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const x = start + t * size;
    return rtl ? start + size - (x - start) : x;
  });
}

function roundCorners(
  layout: ChartLayout,
  stacked: boolean,
  seriesIndex: number,
  seriesCount: number,
  radius: number,
): readonly [number, number, number, number] {
  const r = Math.max(0, radius);
  if (stacked) {
    if (layout === 'vertical') {
      if (seriesIndex === seriesCount - 1) return [r, r, 0, 0];
      if (seriesIndex === 0) return [0, 0, r, r];
      return [0, 0, 0, 0];
    }
    if (seriesIndex === seriesCount - 1) return [0, r, r, 0];
    if (seriesIndex === 0) return [r, 0, 0, r];
    return [0, 0, 0, 0];
  }
  if (layout === 'vertical') return [r, r, 0, 0];
  return [0, r, r, 0];
}

/**
 * Bar rectangles for grouped or stacked, vertical or horizontal.
 * @param options - Plot, series, domain, layout.
 */
export function barRects(options: {
  readonly plot: PlotBox;
  readonly categories: number;
  readonly seriesCount: number;
  readonly values: readonly (readonly number[])[];
  readonly domain: readonly [number, number];
  readonly layout: ChartLayout;
  readonly stacked: boolean;
  readonly rtl: boolean;
  readonly barGap?: number;
  readonly stackGap?: number;
  readonly radius?: number;
}): BarRect[] {
  const {
    plot,
    categories,
    seriesCount,
    values,
    domain,
    layout,
    stacked,
    rtl,
    barGap = CHART_BAR_GAP,
    stackGap = CHART_STACK_GAP,
    radius = CHART_BAR_RADIUS,
  } = options;
  if (categories <= 0 || seriesCount <= 0) return [];
  const rects: BarRect[] = [];
  const gap = Math.max(0, barGap);
  const sGap = stacked ? Math.max(0, stackGap) : 0;

  if (layout === 'vertical') {
    const band = plot.w / categories;
    const inner = Math.max(1, band - gap * 2);
    const yScale = scaleLinear(domain, [plot.y + plot.h, plot.y]);
    for (let c = 0; c < categories; c++) {
      const cat = rtl ? categories - 1 - c : c;
      const bandX = plot.x + band * cat;
      const row = values[c] ?? [];
      if (stacked) {
        const w = Math.max(2, Math.min(inner, band * 0.62));
        const x = bandX + (band - w) / 2;
        let acc = domain[0];
        for (let s = 0; s < seriesCount; s++) {
          const v = Math.max(0, row[s] ?? 0);
          const y1 = yScale(acc + v);
          const y0 = yScale(acc);
          const join = s > 0 ? sGap : 0;
          const h = Math.max(0, y0 - join - y1);
          rects.push({
            x,
            y: y1,
            w,
            h,
            r: roundCorners(layout, true, s, seriesCount, Math.min(radius, w / 2, h)),
            seriesIndex: s,
            categoryIndex: c,
            value: v,
          });
          acc += v;
        }
      } else {
        const w = Math.max(2, (inner - gap * (seriesCount - 1)) / seriesCount);
        const start = bandX + (band - (w * seriesCount + gap * (seriesCount - 1))) / 2;
        for (let s = 0; s < seriesCount; s++) {
          const v = row[s] ?? 0;
          const y = yScale(Math.max(domain[0], v));
          const y0 = yScale(Math.max(domain[0], 0));
          const top = Math.min(y, y0);
          const h = Math.abs(y0 - y);
          const si = rtl ? seriesCount - 1 - s : s;
          rects.push({
            x: start + si * (w + gap),
            y: top,
            w,
            h,
            r: roundCorners(layout, false, s, seriesCount, Math.min(radius, w / 2, h)),
            seriesIndex: s,
            categoryIndex: c,
            value: v,
          });
        }
      }
    }
    return rects;
  }

  const band = plot.h / categories;
  const inner = Math.max(1, band - gap * 2);
  const xScale = scaleLinear(domain, rtl ? [plot.x + plot.w, plot.x] : [plot.x, plot.x + plot.w]);
  for (let c = 0; c < categories; c++) {
    const bandY = plot.y + band * c;
    const row = values[c] ?? [];
    if (stacked) {
      const h = Math.max(2, Math.min(inner, band * 0.62));
      const y = bandY + (band - h) / 2;
      let acc = domain[0];
      for (let s = 0; s < seriesCount; s++) {
        const v = Math.max(0, row[s] ?? 0);
        const x1 = xScale(acc + v);
        const x0 = xScale(acc);
        const left = Math.min(x0, x1);
        const w = Math.max(0, Math.abs(x1 - x0) - (s > 0 ? sGap : 0));
        rects.push({
          x: rtl ? left : left + (s > 0 ? sGap : 0),
          y,
          w,
          h,
          r: roundCorners(layout, true, s, seriesCount, Math.min(radius, h / 2, w)),
          seriesIndex: s,
          categoryIndex: c,
          value: v,
        });
        acc += v;
      }
    } else {
      const h = Math.max(2, (inner - gap * (seriesCount - 1)) / seriesCount);
      const start = bandY + (band - (h * seriesCount + gap * (seriesCount - 1))) / 2;
      for (let s = 0; s < seriesCount; s++) {
        const v = row[s] ?? 0;
        const x1 = xScale(v);
        const x0 = xScale(Math.max(domain[0], 0));
        const left = Math.min(x0, x1);
        const w = Math.abs(x1 - x0);
        rects.push({
          x: left,
          y: start + s * (h + gap),
          w,
          h,
          r: roundCorners(layout, false, s, seriesCount, Math.min(radius, h / 2, w)),
          seriesIndex: s,
          categoryIndex: c,
          value: v,
        });
      }
    }
  }
  return rects;
}

/**
 * SVG path for a rounded rectangle with independent corners (tl, tr, br, bl).
 * @param x - Left.
 * @param y - Top.
 * @param w - Width.
 * @param h - Height.
 * @param corners - Radii [tl, tr, br, bl].
 */
export function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  corners: readonly [number, number, number, number],
): string {
  const ww = Math.max(0, w);
  const hh = Math.max(0, h);
  const maxR = Math.min(ww, hh) / 2;
  const [tl, tr, br, bl] = corners.map((c) => Math.max(0, Math.min(c, maxR))) as [
    number,
    number,
    number,
    number,
  ];
  return [
    `M ${x + tl} ${y}`,
    `H ${x + ww - tr}`,
    `Q ${x + ww} ${y} ${x + ww} ${y + tr}`,
    `V ${y + hh - br}`,
    `Q ${x + ww} ${y + hh} ${x + ww - br} ${y + hh}`,
    `H ${x + bl}`,
    `Q ${x} ${y + hh} ${x} ${y + hh - bl}`,
    `V ${y + tl}`,
    `Q ${x} ${y} ${x + tl} ${y}`,
    'Z',
  ].join(' ');
}

/**
 * Pie / donut slice angles with pad gaps.
 * @param values - Slice values.
 * @param padAngle - Gap in degrees.
 */
export function arcSlices(values: readonly number[], padAngle: number): ArcSlice[] {
  const total = values.reduce((s, v) => s + Math.max(0, v), 0);
  if (total <= 0) return [];
  const n = values.filter((v) => v > 0).length || 1;
  const pad = Math.max(0, padAngle);
  const usable = Math.max(0, 360 - pad * n);
  let cursor = -90 + pad / 2;
  const slices: ArcSlice[] = [];
  values.forEach((raw, index) => {
    const value = Math.max(0, raw);
    if (value <= 0) return;
    const sweep = (value / total) * usable;
    slices.push({
      start: cursor,
      end: cursor + sweep,
      mid: cursor + sweep / 2,
      value,
      index,
    });
    cursor += sweep + pad;
  });
  return slices;
}

function polar(cx: number, cy: number, r: number, deg: number): Point2 {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/**
 * Open arc used as a stroked donut segment (round caps = rounded ends).
 * @param cx - Center x.
 * @param cy - Center y.
 * @param r - Mid-ring radius.
 * @param start - Start angle degrees.
 * @param end - End angle degrees.
 */
export function donutStrokePath(
  cx: number,
  cy: number,
  r: number,
  start: number,
  end: number,
): string {
  const sweep = Math.max(0, end - start);
  if (sweep <= 0 || r <= 0) return '';
  const large = sweep > 180 ? 1 : 0;
  const a = polar(cx, cy, r, start);
  const b = polar(cx, cy, r, end);
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y}`;
}

/**
 * Shrinks a slice so round stroke caps stay inside the padded gap.
 * @param start - Start angle degrees.
 * @param end - End angle degrees.
 * @param radius - Mid-ring radius.
 * @param capPx - Cap radius in px (half the stroke width).
 */
export function insetArcAngles(
  start: number,
  end: number,
  radius: number,
  capPx: number,
): { start: number; end: number } {
  if (radius <= 0 || capPx <= 0) return { start, end };
  const delta = (capPx / radius) * (180 / Math.PI);
  if (end - start <= delta * 2 + 0.4) return { start, end };
  return { start: start + delta, end: end - delta };
}

function gapAlong(radius: number, halfGap: number): number {
  if (radius <= 0) return 0;
  return Math.sqrt(Math.max(0, radius * radius - halfGap * halfGap));
}

/**
 * Point on a radial edge offset by `halfGap` toward the slice interior.
 * @param cx - Center x.
 * @param cy - Center y.
 * @param angleDeg - Ray angle.
 * @param distAlong - Distance from origin along the ray.
 * @param halfGap - Half the linear gap.
 * @param side - `1` start edge, `-1` end edge.
 */
function offsetPoint(
  cx: number,
  cy: number,
  angleDeg: number,
  distAlong: number,
  halfGap: number,
  side: 1 | -1,
): Point2 {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const nx = side * -uy;
  const ny = side * ux;
  return {
    x: cx + halfGap * nx + distAlong * ux,
    y: cy + halfGap * ny + distAlong * uy,
  };
}

function fmt(p: Point2): string {
  return `${p.x} ${p.y}`;
}

/**
 * Filled polar slice with a straight linear gap and rounded corners.
 * Pie (`innerR <= 0`) closes on a rounded hub instead of a sharp point.
 * @param cx - Center x.
 * @param cy - Center y.
 * @param outerR - Outer radius.
 * @param innerR - Inner radius (`0` = pie).
 * @param start - Start angle degrees.
 * @param end - End angle degrees.
 * @param outerCorner - Outer corner radius px.
 * @param innerCorner - Inner / hub corner radius px.
 * @param gapPx - Straight gap between neighbouring slices px.
 */
export function polarSlicePath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  start: number,
  end: number,
  outerCorner: number,
  innerCorner: number,
  gapPx: number,
): string {
  const sweep = end - start;
  if (sweep <= 0 || outerR <= 0) return '';
  const full = sweep >= 359.5;
  const halfGap = full ? 0 : Math.max(0, gapPx) / 2;
  const pie = innerR <= 0;
  const hub = pie ? Math.max(CHART_PIE_HUB, innerCorner + halfGap + 2, gapPx + 4) : innerR;
  if (hub >= outerR - 1) return '';

  if (full) {
    if (pie) {
      const top = polar(cx, cy, outerR, -90);
      const bot = polar(cx, cy, outerR, 90);
      return `M ${fmt(top)} A ${outerR} ${outerR} 0 1 1 ${fmt(bot)} A ${outerR} ${outerR} 0 1 1 ${fmt(top)} Z`;
    }
    const oTop = polar(cx, cy, outerR, -90);
    const oBot = polar(cx, cy, outerR, 90);
    const iTop = polar(cx, cy, hub, -90);
    const iBot = polar(cx, cy, hub, 90);
    return [
      `M ${fmt(oTop)}`,
      `A ${outerR} ${outerR} 0 1 1 ${fmt(oBot)}`,
      `A ${outerR} ${outerR} 0 1 1 ${fmt(oTop)}`,
      `M ${fmt(iTop)}`,
      `A ${hub} ${hub} 0 1 0 ${fmt(iBot)}`,
      `A ${hub} ${hub} 0 1 0 ${fmt(iTop)}`,
      'Z',
    ].join(' ');
  }

  const oAlong = gapAlong(outerR, halfGap);
  const crO = Math.max(
    0,
    Math.min(outerCorner, (outerR - hub) / 2, Math.max(0, oAlong - hub - 1) * 0.45, sweep * 0.4),
  );
  const crI = Math.max(0, Math.min(innerCorner, pie ? hub * 0.55 : (outerR - hub) / 2));

  const oStart = offsetPoint(cx, cy, start, oAlong, halfGap, 1);
  const oEnd = offsetPoint(cx, cy, end, oAlong, halfGap, -1);
  const oStartIn = offsetPoint(cx, cy, start, Math.max(hub, oAlong - crO), halfGap, 1);
  const oEndIn = offsetPoint(cx, cy, end, Math.max(hub, oAlong - crO), halfGap, -1);
  const oArcS = polar(cx, cy, outerR, start + (Math.asin(Math.min(0.999, halfGap / outerR || 0)) * 180) / Math.PI + (crO / outerR) * (180 / Math.PI));
  const oArcE = polar(cx, cy, outerR, end - (Math.asin(Math.min(0.999, halfGap / outerR || 0)) * 180) / Math.PI - (crO / outerR) * (180 / Math.PI));
  const largeO = end - start - 2 * ((Math.asin(Math.min(0.999, halfGap / outerR || 0)) * 180) / Math.PI) > 180 ? 1 : 0;

  if (pie) {
    const hubAlong = hub;
    const hStart = offsetPoint(cx, cy, start, hubAlong + crI, halfGap, 1);
    const hEnd = offsetPoint(cx, cy, end, hubAlong + crI, halfGap, -1);
    const hStartTip = offsetPoint(cx, cy, start, hubAlong, halfGap, 1);
    const hEndTip = offsetPoint(cx, cy, end, hubAlong, halfGap, -1);
    const hubMid = {
      x: (hStartTip.x + hEndTip.x) / 2,
      y: (hStartTip.y + hEndTip.y) / 2,
    };
    return [
      `M ${fmt(oArcS)}`,
      `A ${outerR} ${outerR} 0 ${largeO} 1 ${fmt(oArcE)}`,
      `Q ${fmt(oEnd)} ${fmt(oEndIn)}`,
      `L ${fmt(hEnd)}`,
      `Q ${fmt(hEndTip)} ${fmt(hubMid)}`,
      `Q ${fmt(hStartTip)} ${fmt(hStart)}`,
      `L ${fmt(oStartIn)}`,
      `Q ${fmt(oStart)} ${fmt(oArcS)}`,
      'Z',
    ].join(' ');
  }

  const iAlong = gapAlong(hub, halfGap);
  const iStart = offsetPoint(cx, cy, start, iAlong, halfGap, 1);
  const iEnd = offsetPoint(cx, cy, end, iAlong, halfGap, -1);
  const iStartIn = offsetPoint(cx, cy, start, iAlong + crI, halfGap, 1);
  const iEndIn = offsetPoint(cx, cy, end, iAlong + crI, halfGap, -1);
  const iInset = (Math.asin(Math.min(0.999, hub > 0 ? halfGap / hub : 0)) * 180) / Math.PI;
  const iCornerDeg = hub > 0 ? (crI / hub) * (180 / Math.PI) : 0;
  const iArcS = polar(cx, cy, hub, start + iInset + iCornerDeg);
  const iArcE = polar(cx, cy, hub, end - iInset - iCornerDeg);
  const largeI = end - start - 2 * iInset > 180 ? 1 : 0;

  return [
    `M ${fmt(oArcS)}`,
    `A ${outerR} ${outerR} 0 ${largeO} 1 ${fmt(oArcE)}`,
    `Q ${fmt(oEnd)} ${fmt(oEndIn)}`,
    `L ${fmt(iEndIn)}`,
    `Q ${fmt(iEnd)} ${fmt(iArcE)}`,
    `A ${hub} ${hub} 0 ${largeI} 0 ${fmt(iArcS)}`,
    `Q ${fmt(iStart)} ${fmt(iStartIn)}`,
    `L ${fmt(oStartIn)}`,
    `Q ${fmt(oStart)} ${fmt(oArcS)}`,
    'Z',
  ].join(' ');
}

/**
 * Donut or pie sector path. `innerR = 0` yields a pie wedge.
 * @param cx - Center x.
 * @param cy - Center y.
 * @param outerR - Outer radius.
 * @param innerR - Inner radius.
 * @param start - Start angle degrees.
 * @param end - End angle degrees.
 * @param corner - Corner radius along the ring.
 * @param gapPx - Straight gap between slices.
 * @param innerCorner - Hub / inner corner radius.
 */
export function sectorPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  start: number,
  end: number,
  corner: number,
  gapPx = 0,
  innerCorner = 0,
): string {
  return polarSlicePath(cx, cy, outerR, innerR, start, end, corner, innerCorner, gapPx);
}

/**
 * Nearest category index from a pointer x (or y for horizontal bars).
 * @param pos - Pointer coordinate.
 * @param centers - Category centers.
 */
export function nearestIndex(pos: number, centers: readonly number[]): number {
  if (!centers.length) return -1;
  let best = 0;
  let dist = Infinity;
  for (let i = 0; i < centers.length; i++) {
    const d = Math.abs(centers[i]! - pos);
    if (d < dist) {
      dist = d;
      best = i;
    }
  }
  return best;
}

/**
 * Inner plot box after axis margins.
 * @param type - Chart type.
 * @param layout - Bar layout.
 * @param plotW - Host width.
 * @param plotH - Plot height.
 * @param showXAxis - Category labels visible.
 * @param showYAxis - Value labels visible.
 */
export function chartPlotBox(
  type: ChartType,
  layout: ChartLayout,
  plotW: number,
  plotH: number,
  showXAxis: boolean,
  showYAxis: boolean,
): PlotBox {
  const spark = type === 'sparkline';
  const horizontal = type === 'bar' && layout === 'horizontal';
  const left = spark ? 2 : horizontal ? 56 : showYAxis ? CHART_MARGIN.left : 12;
  const right = spark ? 2 : CHART_MARGIN.right;
  const top = spark ? 2 : CHART_MARGIN.top;
  const bottom = spark ? 2 : showXAxis ? CHART_MARGIN.bottom : 10;
  const w = Math.max(40, plotW - left - right);
  const h = Math.max(24, plotH - top - bottom);
  return { x: left, y: top, w, h };
}

/**
 * Band centers for bars; edge-to-edge point scale for line, area and sparkline.
 * @param type - Chart type.
 * @param sparklineVariant - Sparkline style.
 * @param count - Category count.
 * @param start - Axis start.
 * @param size - Axis length.
 * @param rtl - Mirror along the axis.
 */
export function chartCategoryCenters(
  type: ChartType,
  sparklineVariant: ChartSparklineVariant,
  count: number,
  start: number,
  size: number,
  rtl: boolean,
): number[] {
  if (type === 'bar' || (type === 'sparkline' && sparklineVariant === 'bar')) {
    return bandCenters(count, start, size, rtl);
  }
  return pointCenters(count, start, size, rtl);
}

/**
 * Keeps the first / last category labels inside the plot.
 * @param index - Category index.
 * @param count - Category count.
 * @param rtl - True in RTL.
 * @param type - Chart type.
 */
export function chartXLabelAnchor(
  index: number,
  count: number,
  rtl: boolean,
  type: ChartType,
): 'start' | 'middle' | 'end' {
  if (count <= 1 || type === 'bar') return 'middle';
  const first = index === 0;
  const last = index === count - 1;
  if (!first && !last) return 'middle';
  if (!rtl) return first ? 'start' : 'end';
  return first ? 'end' : 'start';
}

/**
 * Pointer angle in degrees, matching `arcSlices` (`atan2`).
 * @param clientX - Pointer x.
 * @param clientY - Pointer y.
 * @param rect - Plot box.
 */
export function polarPointerDeg(
  clientX: number,
  clientY: number,
  rect: { readonly left: number; readonly top: number; readonly width: number; readonly height: number },
): number {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
}

/**
 * Original slice index under a pointer angle, skipping hidden series.
 * @param deg - Pointer angle.
 * @param slices - Polar slices.
 * @param series - Series aligned with slice `index`.
 * @param hidden - Hidden keys.
 */
export function hitPolarSlice(
  deg: number,
  slices: readonly ArcSlice[],
  series: readonly { readonly key: string }[],
  hidden: readonly string[],
): number {
  const set = new Set(hidden);
  return slices.findIndex((s) => {
    const key = series[s.index]?.key;
    if (!key || set.has(key)) return false;
    let a = deg;
    const start = s.start;
    let end = s.end;
    if (end < start) end += 360;
    if (a < start) a += 360;
    return a >= start && a <= end;
  });
}
