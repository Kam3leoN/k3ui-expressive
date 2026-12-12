/**
 * Web approximations of M3 Expressive spring tokens.
 *
 * Schemes:
 * - 'expressive' — bouncy spatial (default)
 * - 'standard' — calmer, barely any overshoot
 *
 * Legacy 'fluid' prefs are coerced to expressive by theme.apply / playground.
 */

/** Physics params (mass = 1) — source of truth for spring sampling. */
export const springPhysics = {
  expressive: {
    spatial: {
      fast: { dampingRatio: 0.6, stiffness: 800 },
      default: { dampingRatio: 0.8, stiffness: 380 },
      slow: { dampingRatio: 0.8, stiffness: 200 },
    },
    effects: {
      fast: { dampingRatio: 1, stiffness: 3800 },
      default: { dampingRatio: 1, stiffness: 1600 },
      slow: { dampingRatio: 1, stiffness: 800 },
    },
  },
  standard: {
    spatial: {
      fast: { dampingRatio: 0.9, stiffness: 1400 },
      default: { dampingRatio: 0.9, stiffness: 700 },
      slow: { dampingRatio: 0.9, stiffness: 300 },
    },
    effects: {
      fast: { dampingRatio: 1, stiffness: 3800 },
      default: { dampingRatio: 1, stiffness: 1600 },
      slow: { dampingRatio: 1, stiffness: 800 },
    },
  },
} as const;

export type MotionSchemeName = keyof typeof springPhysics;

/**
 * Effects springs (ζ 1 — color / opacity / elevation) are the same in both
 * Material schemes. Curves: m3.material.io › Motion › “Convert springs to curves”.
 */
const effectsCurves = {
  fast: { durationMs: 150, easing: 'cubic-bezier(0.31, 0.94, 0.34, 1)' },
  default: { durationMs: 200, easing: 'cubic-bezier(0.34, 0.8, 0.34, 1)' },
  slow: { durationMs: 300, easing: 'cubic-bezier(0.34, 0.88, 0.34, 1)' },
} as const;

/**
 * Duration + CSS easing for WAAPI / transitions — the published spring → curve
 * conversions. Exact springs: 'springLinearEasing' / '--k3-sys-motion-spring-*'.
 */
export const springs = {
  expressive: {
    spatial: {
      fast: { durationMs: 350, easing: 'cubic-bezier(0.42, 1.67, 0.21, 0.9)' },
      default: { durationMs: 500, easing: 'cubic-bezier(0.38, 1.21, 0.22, 1)' },
      slow: { durationMs: 650, easing: 'cubic-bezier(0.39, 1.29, 0.35, 0.98)' },
    },
    effects: effectsCurves,
  },
  standard: {
    spatial: {
      fast: { durationMs: 350, easing: 'cubic-bezier(0.27, 1.06, 0.18, 1)' },
      default: { durationMs: 500, easing: 'cubic-bezier(0.27, 1.06, 0.18, 1)' },
      slow: { durationMs: 750, easing: 'cubic-bezier(0.27, 1.06, 0.18, 1)' },
    },
    effects: effectsCurves,
  },
} as const;

export function motionCss(
  scheme: MotionSchemeName = 'expressive',
  kind: 'spatial' | 'effects' = 'spatial',
  speed: 'fast' | 'default' | 'slow' = 'default',
): string {
  const t = springs[scheme][kind][speed];
  return `${t.durationMs}ms ${t.easing}`;
}
