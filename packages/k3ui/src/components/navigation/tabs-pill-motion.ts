/**
 * Pill indicator morph — edge-anchored geometry for expand/collapse + selection.
 *
 * Roles (same for any count ≥ 2):
 * - start (first)  — inline-start edge stays put; free edge moves (→ left in LTR)
 * - end (last)     — inline-end edge stays put; free edge moves (→ right in LTR)
 * - center (middles) — both edges move equally about the moving center
 */

export type TabsPillEdgeRole = 'start' | 'center' | 'end';

export interface TabsPillBox {
  left: number;
  width: number;
}

/** First → start, last → end, every middle tab → center (incl. 2 centrals of 4). */
export function tabsPillEdgeRole(index: number, count: number): TabsPillEdgeRole {
  if (count <= 1) return 'center';
  if (index <= 0) return 'start';
  if (index >= count - 1) return 'end';
  return 'center';
}

/**
 * Sample indicator box at progress `t` (may overshoot past 1 for springs).
 * `left` is logical inset-inline-start.
 */
export function sampleTabsPillGeometry(
  from: TabsPillBox,
  to: TabsPillBox,
  role: TabsPillEdgeRole,
  t: number,
): TabsPillBox {
  const width = Math.max(0, from.width + (to.width - from.width) * t);
  if (role === 'start') {
    return {
      left: from.left + (to.left - from.left) * t,
      width,
    };
  }
  if (role === 'end') {
    const end =
      from.left +
      from.width +
      (to.left + to.width - from.left - from.width) * t;
    return { left: end - width, width };
  }
  const c0 = from.left + from.width / 2;
  const c1 = to.left + to.width / 2;
  const c = c0 + (c1 - c0) * t;
  return { left: c - width / 2, width };
}

/** Cubic Bézier (CSS easing) — `t` in [0,1]; y may overshoot. */
export function cubicBezierProgress(
  t: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let s = t;
  for (let i = 0; i < 8; i++) {
    const x = cubicBezier1D(s, x1, x2) - t;
    const dx = cubicBezier1DDerivative(s, x1, x2);
    if (Math.abs(dx) < 1e-6) break;
    s -= x / dx;
    if (s < 0) s = 0;
    else if (s > 1) s = 1;
  }
  return cubicBezier1D(s, y1, y2);
}

function cubicBezier1D(s: number, a: number, b: number): number {
  const u = 1 - s;
  return 3 * u * u * s * a + 3 * u * s * s * b + s * s * s;
}

function cubicBezier1DDerivative(s: number, a: number, b: number): number {
  const u = 1 - s;
  return 3 * u * u * a + 6 * u * s * (b - a) + 3 * s * s * (1 - b);
}

/** M3 expressive spatial default control points (springs.expressive.spatial.default). */
export const TABS_PILL_SPATIAL_BEZIER = {
  x1: 0.38,
  y1: 1.21,
  x2: 0.22,
  y2: 1,
  durationMs: 500,
} as const;

/** WAAPI keyframes with spring progress baked in (use easing:'linear'). */
export function buildTabsPillKeyframes(
  from: TabsPillBox,
  to: TabsPillBox,
  role: TabsPillEdgeRole,
  steps = 24,
): Keyframe[] {
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const p = cubicBezierProgress(
      u,
      TABS_PILL_SPATIAL_BEZIER.x1,
      TABS_PILL_SPATIAL_BEZIER.y1,
      TABS_PILL_SPATIAL_BEZIER.x2,
      TABS_PILL_SPATIAL_BEZIER.y2,
    );
    const box = sampleTabsPillGeometry(from, to, role, p);
    frames.push({
      offset: u,
      insetInlineStart: `${box.left}px`,
      width: `${box.width}px`,
    });
  }
  return frames;
}
