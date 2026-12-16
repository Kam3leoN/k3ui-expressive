/**
 * Progress indicator state — determinate value + interactive seek.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ProgressIndicator.kt ·
 *   WavyProgressIndicator.kt, tokens/CircularProgressIndicatorTokens.kt ·
 *   LinearProgressIndicatorTokens.kt · ProgressIndicatorTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/progress-indicators/specs
 * Deviations: web `interactive` seek (pointer + keyboard) is a K3ui extension
 *   not in Compose ProgressIndicator; wavy shape follows Expressive /
 *   WavyProgressIndicator tokens.
 */

/** Geometry variant. */
export type ProgressVariantState = 'linear' | 'circular';

/** Track drawing style. */
export type ProgressShapeState = 'flat' | 'wavy';

/** Interaction phase for interactive linear. */
export type ProgressPhase = 'idle' | 'seeking';

/** Immutable model — no DOM. */
export interface ProgressState {
  readonly value: number;
  readonly max: number;
  readonly determinate: boolean;
  readonly variant: ProgressVariantState;
  readonly shape: ProgressShapeState;
  readonly interactive: boolean;
  readonly disabled: boolean;
  readonly phase: ProgressPhase;
}

/** Inputs from attribute sync / seek. */
export type ProgressEvent =
  | { readonly type: 'seek'; readonly value: number }
  | { readonly type: 'seek-start' }
  | { readonly type: 'seek-end' }
  | { readonly type: 'step'; readonly delta: -1 | 1 }
  | { readonly type: 'edge'; readonly to: 'min' | 'max' }
  | {
      readonly type: 'reconfigure';
      readonly value?: number;
      readonly max?: number;
      readonly determinate?: boolean;
      readonly variant?: ProgressVariantState;
      readonly shape?: ProgressShapeState;
      readonly interactive?: boolean;
      readonly disabled?: boolean;
    };

/** Keyboard step fraction of the range (Compose slider-like). */
export const PROGRESS_STEP_FRACTION = 0.01;

/**
 * Clamp a raw value into `[0, max]`.
 * @param value - Candidate.
 * @param max - Upper bound (≥ 0).
 */
export function clampProgressValue(value: number, max: number): number {
  const m = Math.max(0, max);
  if (!Number.isFinite(value)) return 0;
  return Math.min(m, Math.max(0, value));
}

/**
 * Fraction in `[0, 1]` for determinate progress.
 * @param s - Current state.
 */
export function progressFraction(
  s: Pick<ProgressState, 'value' | 'max' | 'determinate'>,
): number {
  if (!s.determinate || s.max <= 0) return 0;
  return clampProgressValue(s.value, s.max) / s.max;
}

/**
 * Whether seek interactions are allowed.
 * @param s - Current state.
 */
export function progressCanSeek(
  s: Pick<ProgressState, 'interactive' | 'determinate' | 'disabled' | 'variant'>,
): boolean {
  return s.interactive && s.determinate && !s.disabled && s.variant === 'linear';
}

/**
 * Create the initial progress state.
 * @param partial - Overrides for defaults.
 */
export function createProgressState(
  partial: Partial<ProgressState> = {},
): ProgressState {
  const max = partial.max ?? 1;
  return {
    value: clampProgressValue(partial.value ?? 0, max),
    max: Math.max(0, max),
    determinate: partial.determinate ?? false,
    variant: partial.variant ?? 'linear',
    shape: partial.shape ?? 'flat',
    interactive: partial.interactive ?? false,
    disabled: partial.disabled ?? false,
    phase: partial.phase ?? 'idle',
  };
}

/**
 * Pure transition for progress value / seek.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceProgress(
  s: ProgressState,
  e: ProgressEvent,
): ProgressState {
  switch (e.type) {
    case 'reconfigure': {
      const max = e.max ?? s.max;
      const next: ProgressState = {
        value: clampProgressValue(e.value ?? s.value, max),
        max: Math.max(0, max),
        determinate: e.determinate ?? s.determinate,
        variant: e.variant ?? s.variant,
        shape: e.shape ?? s.shape,
        interactive: e.interactive ?? s.interactive,
        disabled: e.disabled ?? s.disabled,
        phase: s.phase,
      };
      if (
        next.value === s.value &&
        next.max === s.max &&
        next.determinate === s.determinate &&
        next.variant === s.variant &&
        next.shape === s.shape &&
        next.interactive === s.interactive &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'seek-start': {
      if (!progressCanSeek(s) || s.phase === 'seeking') return s;
      return { ...s, phase: 'seeking' };
    }
    case 'seek-end': {
      if (s.phase !== 'seeking') return s;
      return { ...s, phase: 'idle' };
    }
    case 'seek': {
      if (!progressCanSeek(s)) return s;
      const value = clampProgressValue(e.value, s.max);
      if (value === s.value) return s;
      return { ...s, value };
    }
    case 'step': {
      if (!progressCanSeek(s)) return s;
      const delta = e.delta * s.max * PROGRESS_STEP_FRACTION;
      const value = clampProgressValue(s.value + delta, s.max);
      if (value === s.value) return s;
      return { ...s, value };
    }
    case 'edge': {
      if (!progressCanSeek(s)) return s;
      const value = e.to === 'min' ? 0 : s.max;
      if (value === s.value) return s;
      return { ...s, value };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
