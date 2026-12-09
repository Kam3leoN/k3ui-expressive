/**
 * Exact spring motion for Material 3 Expressive motion schemes.
 *
 * Closed-form damped harmonic oscillator (mass = 1) parameterised like the
 * Material motion tokens: damping ratio ζ and stiffness k. Unlike
 * 'stepSpring' (Euler integration) and 'springAt' (0 → 1 from rest only),
 * every helper here starts from any value *and velocity*, so an animation can
 * be interrupted and retargeted without a jump.
 *
 * - 'springMotion' — value + velocity at a time.
 * - 'springSettleMs' — settle time, estimated the way Jetpack Compose does
 *   (exponential envelope for under-damped springs, exact search otherwise).
 * - 'springLinearEasing' — CSS 'linear()' easing with at most N stops.
 * - 'SpringAnimatable' — interruptible value driven by a frame clock.
 *
 * Times are milliseconds and velocities units per second, as in Compose.
 * The existing 'spring.ts' helpers are kept unchanged for compatibility.
 */
import type { Spring } from './spring.js';

export interface SpringMotionState {
  /** Position at the requested time. */
  value: number;
  /** Units per second. */
  velocity: number;
}

export interface SpringSettleOptions {
  /** Start value (default 0). */
  from?: number;
  /** Target value (default 1). */
  to?: number;
  /** Initial velocity in units per second (default 0). */
  velocity?: number;
  /**
   * Absolute distance from the target considered settled — Compose's
   * 'visibilityThreshold'. Default 0.001 (0.1 % of a 0 → 1 travel).
   */
  threshold?: number;
}

/** Longest settle time reported (an undamped spring never settles). */
export const SPRING_MAX_SETTLE_MS = 60_000;

const CRITICAL_EPSILON = 1e-6;

function naturalFrequency(spring: Spring): number {
  return Math.sqrt(Math.max(spring.stiffness, 0));
}

/**
 * Displacement (from the target) and velocity of a spring released at
 * 'x0' with velocity 'v0', 't' seconds later.
 */
function oscillate(spring: Spring, x0: number, v0: number, t: number): [number, number] {
  const omega = naturalFrequency(spring);
  const zeta = Math.max(spring.dampingRatio, 0);
  if (omega === 0) return [x0 + v0 * t, v0];

  if (Math.abs(zeta - 1) < CRITICAL_EPSILON) {
    /* Critically damped: x = (A + B t) e^(−ωt) */
    const b = v0 + omega * x0;
    const decay = Math.exp(-omega * t);
    const x = (x0 + b * t) * decay;
    return [x, (b - omega * (x0 + b * t)) * decay];
  }

  if (zeta < 1) {
    /* Under-damped: x = e^(−σt) (A cos ωd t + B sin ωd t) */
    const sigma = zeta * omega;
    const omegaD = omega * Math.sqrt(1 - zeta * zeta);
    const b = (v0 + sigma * x0) / omegaD;
    const decay = Math.exp(-sigma * t);
    const cos = Math.cos(omegaD * t);
    const sin = Math.sin(omegaD * t);
    const x = decay * (x0 * cos + b * sin);
    const v = decay * (v0 * cos - ((omega * omega * x0 + sigma * v0) / omegaD) * sin);
    return [x, v];
  }

  /* Over-damped: x = c1 e^(r1 t) + c2 e^(r2 t) */
  const root = omega * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * omega + root;
  const r2 = -zeta * omega - root;
  const c2 = (v0 - r1 * x0) / (r2 - r1);
  const c1 = x0 - c2;
  const e1 = Math.exp(r1 * t);
  const e2 = Math.exp(r2 * t);
  return [c1 * e1 + c2 * e2, c1 * r1 * e1 + c2 * r2 * e2];
}

/**
 * Time (ms) of the only extremum of a critically / over-damped motion after
 * t = 0, where the velocity changes sign; 0 when there is none.
 */
function criticalOrOverdampedExtremumMs(spring: Spring, x0: number, v0: number): number {
  const omega = naturalFrequency(spring);
  const zeta = Math.max(spring.dampingRatio, 0);
  let seconds = 0;
  if (Math.abs(zeta - 1) < CRITICAL_EPSILON) {
    const b = v0 + omega * x0;
    if (b !== 0) seconds = 1 / omega - x0 / b;
  } else {
    const root = omega * Math.sqrt(zeta * zeta - 1);
    const r1 = -zeta * omega + root;
    const r2 = -zeta * omega - root;
    const c2 = (v0 - r1 * x0) / (r2 - r1);
    const c1 = x0 - c2;
    const ratio = -(c2 * r2) / (c1 * r1);
    if (c1 !== 0 && ratio > 0) seconds = Math.log(ratio) / (r1 - r2);
  }
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds * 1000) : 0;
}

/**
 * Value and velocity 'timeMs' after a spring started at 'from' (with
 * 'velocity', units per second) toward 'to'.
 */
export function springMotion(
  spring: Spring,
  timeMs: number,
  from: number,
  to: number,
  velocity = 0,
): SpringMotionState {
  const t = Math.max(0, timeMs) / 1000;
  const [x, v] = oscillate(spring, from - to, velocity, t);
  return { value: to + x, velocity: v };
}

/** Position only — see {@link springMotion}. */
export function springValueAt(
  spring: Spring,
  timeMs: number,
  from = 0,
  to = 1,
  velocity = 0,
): number {
  return springMotion(spring, timeMs, from, to, velocity).value;
}

/** Velocity only (units per second) — see {@link springMotion}. */
export function springVelocityAt(
  spring: Spring,
  timeMs: number,
  from = 0,
  to = 1,
  velocity = 0,
): number {
  return springMotion(spring, timeMs, from, to, velocity).velocity;
}

/**
 * Whole milliseconds until the spring stays within 'threshold' of its target.
 *
 * Under-damped springs use their exponential envelope, as Compose's
 * 'estimateAnimationDurationMillis' does (Expressive fast / default / slow
 * spatial at 0.1 %: 420 / 475 / 655 ms). Critically and over-damped springs
 * are searched exactly (effects at 0.1 %: 149 / 230 / 326 ms).
 */
export function springSettleMs(spring: Spring, options: SpringSettleOptions = {}): number {
  const { from = 0, to = 1, velocity = 0, threshold = 0.001 } = options;
  const delta = Math.abs(threshold);
  const x0 = from - to;
  if (!(delta > 0)) return SPRING_MAX_SETTLE_MS;
  if (Math.abs(x0) <= delta && velocity === 0) return 0;

  const omega = naturalFrequency(spring);
  const zeta = Math.max(spring.dampingRatio, 0);
  if (omega === 0 || zeta === 0) return SPRING_MAX_SETTLE_MS;

  if (zeta < 1 - CRITICAL_EPSILON) {
    const sigma = zeta * omega;
    const omegaD = omega * Math.sqrt(1 - zeta * zeta);
    const amplitude = Math.hypot(x0, (velocity + sigma * x0) / omegaD);
    if (amplitude <= delta) return 0;
    const seconds = Math.log(amplitude / delta) / sigma;
    return Math.min(SPRING_MAX_SETTLE_MS, Math.trunc(seconds * 1000));
  }

  /*
   * ζ ≥ 1: the motion crosses the target at most once and has at most one
   * extremum; after that extremum |x| decays monotonically. Scan whole
   * milliseconds for the last one outside the threshold, then bisect the
   * crossing inside that millisecond.
   */
  const extremumMs = criticalOrOverdampedExtremumMs(spring, x0, velocity);
  const outside = (ms: number): boolean =>
    Math.abs(oscillate(spring, x0, velocity, ms / 1000)[0]) > delta;
  let last = -1;
  for (let ms = 0; ms <= SPRING_MAX_SETTLE_MS; ms++) {
    if (outside(ms)) last = ms;
    else if (ms >= extremumMs) break; // monotone decay from here on: settled for good
  }
  if (last < 0) return 0;
  let lo = last;
  let hi = last + 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (outside(mid)) lo = mid;
    else hi = mid;
  }
  return Math.min(SPRING_MAX_SETTLE_MS, Math.trunc(lo));
}

export interface SpringLinearEasingOptions {
  /** Fraction of the 0 → 1 travel considered settled. Default 0.001. */
  threshold?: number;
  /** Most stops in the 'linear()' function. Default 40. */
  maxStops?: number;
}

export interface SpringLinearEasing {
  /** CSS easing, e.g. 'linear(0, 0.0142 2.5%, …, 1)'. */
  easing: string;
  /** Matching duration in whole milliseconds (see {@link springSettleMs}). */
  durationMs: number;
  /** '[progress 0–1, value]' pairs after rounding. */
  stops: ReadonlyArray<readonly [number, number]>;
  /** Largest |linear(t) − spring(t)| over every millisecond. */
  maxError: number;
}

type Point = readonly [number, number];

const roundTo = (value: number, digits: number): number => {
  const r = Number(value.toFixed(digits));
  return Object.is(r, -0) ? 0 : r;
};

/** Ramer–Douglas–Peucker on a monotone-x polyline (vertical distance). */
function simplify(points: readonly Point[], tolerance: number): number[] {
  const keep = new Set<number>([0, points.length - 1]);
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [x0, y0] = points[a]!;
    const [x1, y1] = points[b]!;
    let worst = -1;
    let worstDistance = tolerance;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = points[i]!;
      const expected = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
      const distance = Math.abs(y - expected);
      if (distance > worstDistance) {
        worst = i;
        worstDistance = distance;
      }
    }
    if (worst >= 0) {
      keep.add(worst);
      stack.push([a, worst], [worst, b]);
    }
  }
  return [...keep].sort((p, q) => p - q);
}

function interpolate(stops: ReadonlyArray<readonly [number, number]>, x: number): number {
  for (let i = 1; i < stops.length; i++) {
    const [x1, y1] = stops[i]!;
    if (x <= x1) {
      const [x0, y0] = stops[i - 1]!;
      return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return stops[stops.length - 1]![1];
}

/**
 * CSS 'linear()' approximation of a 0 → 1 spring from rest: the exact curve
 * sampled every millisecond up to {@link springSettleMs}, reduced to at most
 * 'maxStops' points with the smallest tolerance that fits.
 *
 * Fixed duration and no velocity carry-over: use {@link SpringAnimatable} for
 * drags, rapid toggles and other interruptible motion.
 */
export function springLinearEasing(
  spring: Spring,
  options: SpringLinearEasingOptions = {},
): SpringLinearEasing {
  const { threshold = 0.001, maxStops = 40 } = options;
  if (maxStops < 2) throw new RangeError('maxStops must be at least 2');
  const durationMs = Math.max(1, springSettleMs(spring, { threshold }));

  const samples: Point[] = [];
  for (let ms = 0; ms <= durationMs; ms++) {
    samples.push([ms / durationMs, springValueAt(spring, ms)]);
  }
  samples[samples.length - 1] = [1, 1];

  let lo = 0;
  let hi = 0.5;
  let best = simplify(samples, hi);
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const kept = simplify(samples, mid);
    if (kept.length <= maxStops) {
      best = kept;
      hi = mid;
    } else {
      lo = mid;
    }
  }

  const stops = best.map((i) => {
    const [x, y] = samples[i]!;
    return [roundTo(x, 4), roundTo(y, 4)] as const;
  });
  let maxError = 0;
  for (const [x, y] of samples) {
    maxError = Math.max(maxError, Math.abs(interpolate(stops, x) - y));
  }
  const body = stops.map(([x, y], i) =>
    i === 0 || i === stops.length - 1 ? String(y) : `${y} ${roundTo(x * 100, 2)}%`,
  );
  return { easing: `linear(${body.join(', ')})`, durationMs, stops, maxError };
}

/**
 * An interruptible spring value (Compose 'Animatable' semantics):
 * 'animateTo' starts from the current value *and velocity*, runs for the
 * settle estimate, then rests exactly on the target. Time is injected, so
 * callers drive it from their frame loop and tests can step it.
 *
 * ```ts
 * const a = new SpringAnimatable(0);
 * a.animateTo(1, springPhysics.expressive.spatial.fast, performance.now());
 * requestAnimationFrame(function tick(now) {
 *   el.style.scale = String(a.sample(now));
 *   if (a.isRunning) requestAnimationFrame(tick);
 * });
 * ```
 */
export class SpringAnimatable {
  private current: number;
  private speed = 0;
  private goal: number;
  private origin = 0;
  private originVelocity = 0;
  private startedAt = 0;
  private durationMs = 0;
  private spec: Spring | null = null;

  /**
   * @param value initial value, at rest.
   * @param threshold distance from the target considered settled (Compose's
   *   visibility threshold: 0.01 for floats, 1 for pixel / integer values).
   */
  constructor(
    value: number,
    readonly threshold = 0.01,
  ) {
    this.current = value;
    this.goal = value;
  }

  get value(): number {
    return this.current;
  }

  /** Units per second. */
  get velocity(): number {
    return this.speed;
  }

  get target(): number {
    return this.goal;
  }

  get isRunning(): boolean {
    return this.spec !== null;
  }

  /** Jump to 'value' and stop. */
  snapTo(value: number): void {
    this.spec = null;
    this.current = value;
    this.goal = value;
    this.speed = 0;
  }

  /**
   * Animate toward 'target' from the value and velocity at 'now' (ms).
   * A 'null' spec (e.g. a spatial spring under reduced motion) jumps there.
   * 'velocity' (units per second) overrides the current one — after a drag.
   */
  animateTo(target: number, spec: Spring | null, now: number, velocity?: number): void {
    this.sample(now);
    if (spec === null) {
      this.snapTo(target);
      return;
    }
    this.origin = this.current;
    this.originVelocity = velocity ?? this.speed;
    this.goal = target;
    this.startedAt = now;
    this.spec = spec;
    this.durationMs = springSettleMs(spec, {
      from: this.origin,
      to: target,
      velocity: this.originVelocity,
      threshold: this.threshold,
    });
    if (this.durationMs <= 0) this.snapTo(target);
  }

  /** Advance to 'now' (ms) and return the value; rests on the target once settled. */
  sample(now: number): number {
    const spec = this.spec;
    if (spec === null) return this.current;
    const elapsed = Math.max(0, now - this.startedAt);
    if (elapsed >= this.durationMs) {
      this.snapTo(this.goal);
      return this.current;
    }
    const state = springMotion(spec, elapsed, this.origin, this.goal, this.originVelocity);
    this.current = state.value;
    this.speed = state.velocity;
    return this.current;
  }
}
