import { describe, expect, it } from 'vitest';
import { springPhysics } from '../../src/motion/springs.js';
import type { Spring } from '../../src/motion/spring.js';
import {
  SpringAnimatable,
  springLinearEasing,
  springMotion,
  springSettleMs,
  springValueAt,
} from '../../src/motion/spring-physics.js';

/** Independent reference: RK4 integration of x'' = −k(x − target) − 2ζ√k x'. */
function integrate(spring: Spring, ms: number, from: number, to: number, v0: number) {
  const k = spring.stiffness;
  const c = 2 * spring.dampingRatio * Math.sqrt(k);
  const accel = (x: number, v: number) => -k * (x - to) - c * v;
  let x = from;
  let v = v0;
  const steps = Math.max(1, Math.round(ms * 20));
  const h = ms / 1000 / steps;
  for (let i = 0; i < steps; i++) {
    const k1x = v;
    const k1v = accel(x, v);
    const k2x = v + (h / 2) * k1v;
    const k2v = accel(x + (h / 2) * k1x, v + (h / 2) * k1v);
    const k3x = v + (h / 2) * k2v;
    const k3v = accel(x + (h / 2) * k2x, v + (h / 2) * k2v);
    const k4x = v + h * k3v;
    const k4v = accel(x + h * k3x, v + h * k3v);
    x += (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
  }
  return { value: x, velocity: v };
}

const CASES: Array<[string, Spring]> = [
  ['expressive fast spatial', springPhysics.expressive.spatial.fast],
  ['expressive default spatial', springPhysics.expressive.spatial.default],
  ['standard slow spatial', springPhysics.standard.spatial.slow],
  ['effects (critically damped)', springPhysics.expressive.effects.default],
  ['over-damped', { dampingRatio: 1.6, stiffness: 500 }],
];

describe('springMotion — closed form', () => {
  for (const [name, spring] of CASES) {
    it(`matches an RK4 integration (${name}), with initial velocity`, () => {
      for (const ms of [0, 16, 80, 240, 600]) {
        for (const [from, to, v0] of [
          [0, 1, 0],
          [1, 0, 0],
          [0.3, 1, -4],
          [0, 120, 900],
        ] as const) {
          const exact = springMotion(spring, ms, from, to, v0);
          const ref = integrate(spring, ms, from, to, v0);
          const scale = Math.max(1, Math.abs(to - from));
          expect(Math.abs(exact.value - ref.value) / scale).toBeLessThan(1e-6);
          expect(Math.abs(exact.velocity - ref.velocity) / scale).toBeLessThan(1e-4);
        }
      }
    });
  }

  it('starts at the start value and ends on the target', () => {
    const spring = springPhysics.expressive.spatial.default;
    expect(springValueAt(spring, 0, 3, 9)).toBe(3);
    expect(springValueAt(spring, 5000, 3, 9)).toBeCloseTo(9, 9);
  });
});

describe('springSettleMs — Compose duration estimate (0.1 % of the travel)', () => {
  it('matches the Material motion-scheme settle times', () => {
    const settle = (s: Spring) => springSettleMs(s, { threshold: 0.001 });
    const { expressive, standard } = springPhysics;
    expect(settle(expressive.spatial.fast)).toBe(420);
    expect(settle(expressive.spatial.default)).toBe(475);
    expect(settle(expressive.spatial.slow)).toBe(655);
    expect(settle(standard.spatial.fast)).toBe(229);
    expect(settle(standard.spatial.default)).toBe(324);
    expect(settle(standard.spatial.slow)).toBe(496);
    expect(settle(expressive.effects.fast)).toBe(149);
    expect(settle(expressive.effects.default)).toBe(230);
    expect(settle(expressive.effects.slow)).toBe(326);
  });

  it('returns 0 when already settled, and keeps an over-damped overshoot', () => {
    expect(springSettleMs(springPhysics.expressive.spatial.fast, { from: 1, to: 1 })).toBe(0);
    /* A strong push toward the target makes a critically damped spring overshoot. */
    const spring = springPhysics.expressive.effects.default;
    const pushed = springSettleMs(spring, { from: 0, to: 1, velocity: 400, threshold: 0.001 });
    const atRest = springSettleMs(spring, { from: 0, to: 1, threshold: 0.001 });
    expect(pushed).toBeGreaterThan(atRest);
    const after = springMotion(spring, pushed + 1, 0, 1, 400);
    expect(Math.abs(after.value - 1)).toBeLessThanOrEqual(0.001);
  });

  it('scales with the threshold like Compose (loading-indicator morph spring)', () => {
    /* LoadingIndicator: spring(ζ 0.6, k 200, visibilityThreshold 0.1). */
    expect(springSettleMs({ dampingRatio: 0.6, stiffness: 200 }, { threshold: 0.1 })).toBe(297);
  });
});

describe('springLinearEasing — CSS linear() sampler', () => {
  for (const [name, spring] of CASES) {
    it(`fits ≤ 40 stops with a small error (${name})`, () => {
      const { easing, durationMs, stops, maxError } = springLinearEasing(spring);
      expect(easing.startsWith('linear(0, ')).toBe(true);
      expect(easing.endsWith(', 1)')).toBe(true);
      expect(stops.length).toBeLessThanOrEqual(40);
      expect(stops[0]).toEqual([0, 0]);
      expect(stops[stops.length - 1]).toEqual([1, 1]);
      expect(durationMs).toBe(Math.max(1, springSettleMs(spring)));
      expect(maxError).toBeLessThan(0.005);
    });
  }

  it('keeps the overshoot of a bouncy spring', () => {
    const { stops } = springLinearEasing(springPhysics.expressive.spatial.fast);
    expect(Math.max(...stops.map(([, y]) => y))).toBeGreaterThan(1.08);
  });

  it('rejects fewer than two stops', () => {
    expect(() =>
      springLinearEasing(springPhysics.expressive.spatial.fast, { maxStops: 1 }),
    ).toThrow(RangeError);
  });
});

describe('SpringAnimatable — interruptible', () => {
  const spring = springPhysics.expressive.spatial.fast;

  it('rests exactly on the target once settled', () => {
    const a = new SpringAnimatable(0);
    a.animateTo(100, spring, 0);
    expect(a.isRunning).toBe(true);
    expect(a.sample(10_000)).toBe(100);
    expect(a.isRunning).toBe(false);
    expect(a.velocity).toBe(0);
  });

  it('retargets mid-flight without a jump in value or velocity', () => {
    const a = new SpringAnimatable(0);
    a.animateTo(100, spring, 0);
    const before = a.sample(40);
    const velocityBefore = a.velocity;
    expect(velocityBefore).toBeGreaterThan(500);
    a.animateTo(0, spring, 40);
    expect(a.value).toBe(before);
    expect(a.sample(41)).toBeCloseTo(before + velocityBefore / 1000, 0);
    /* Still moving forward for a few frames: velocity carried over. */
    expect(a.sample(44)).toBeGreaterThan(before);
  });

  it('jumps with a null spec (reduced motion)', () => {
    const a = new SpringAnimatable(5);
    a.animateTo(40, null, 0);
    expect(a.value).toBe(40);
    expect(a.isRunning).toBe(false);
  });

  it('accepts a velocity override (fling after a drag)', () => {
    const a = new SpringAnimatable(0, 0.5);
    a.animateTo(0, spring, 0, 2000);
    expect(a.sample(30)).toBeGreaterThan(0);
  });
});
