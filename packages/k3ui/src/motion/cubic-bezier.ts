/**
 * CSS / Compose `CubicBezierEasing(a, b, c, d)` — curve (0,0)→(1,1) with
 * control points (a,b) and (c,d). Bisects x(t) (monotonic for x in [0,1]).
 *
 * @see androidx.compose.animation.core.Easing / ui-graphics Bezier.kt
 * @see https://github.com/kyra-labs/m3exp-web (m3e-motion cubic-bezier.ts)
 */

export type EasingFn = (fraction: number) => number;

const bezier = (p1: number, p2: number, t: number): number =>
  3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;

/** `cubic-bezier(a, b, c, d)` as an easing function. */
export const cubicBezier =
  (a: number, b: number, c: number, d: number): EasingFn =>
  (fraction) => {
    if (!(fraction > 0 && fraction < 1)) return fraction;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (bezier(a, c, mid) < fraction) lo = mid;
      else hi = mid;
    }
    return bezier(b, d, (lo + hi) / 2);
  };

/** Parses a resolved CSS `cubic-bezier(a, b, c, d)`; null otherwise. */
export function parseCubicBezier(css: string): EasingFn | null {
  const values = /cubic-bezier\(([^)]*)\)/.exec(css)?.[1]?.split(',').map(Number);
  return values?.length === 4 && values.every(Number.isFinite)
    ? cubicBezier(...(values as [number, number, number, number]))
    : null;
}
