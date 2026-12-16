/**
 * Slider state — keyboard steps, snapping, value ↔ fraction.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Slider.kt
 *   (SliderState, slideOnKeyEvents), tokens/SliderTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/sliders/specs
 * Deviations: range / centered variants and Expressive sizes are K3ui
 *   extensions on top of Compose single-thumb SliderState; Page keys move
 *   by 10× step (Compose / APG), not a fixed fraction of the range.
 */

/** Interaction phase. */
export type SliderPhase = 'idle' | 'dragging' | 'pressed';

/** Which thumb is active (range uses start / end). */
export type SliderHandle = 'value' | 'start' | 'end';

/** Immutable model — no DOM. */
export interface SliderState {
  readonly value: number;
  readonly valueStart: number;
  readonly valueEnd: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly phase: SliderPhase;
  readonly activeHandle: SliderHandle;
  readonly disabled: boolean;
  /** Vertical with min at top — flips ArrowUp / PageUp sense. */
  readonly minAtTop: boolean;
  readonly vertical: boolean;
  readonly range: boolean;
}

/** Inputs from keyboard / pointer / attribute sync. */
export type SliderEvent =
  | { readonly type: 'press-start'; readonly handle: SliderHandle }
  | { readonly type: 'press-end' }
  | { readonly type: 'drag-start'; readonly handle: SliderHandle }
  | { readonly type: 'drag'; readonly fraction: number }
  | { readonly type: 'drag-end' }
  | { readonly type: 'step'; readonly delta: number }
  | { readonly type: 'page'; readonly direction: -1 | 1 }
  | { readonly type: 'edge'; readonly to: 'min' | 'max' }
  | {
      readonly type: 'reconfigure';
      readonly value?: number;
      readonly valueStart?: number;
      readonly valueEnd?: number;
      readonly min?: number;
      readonly max?: number;
      readonly step?: number;
      readonly disabled?: boolean;
      readonly minAtTop?: boolean;
      readonly vertical?: boolean;
      readonly range?: boolean;
      readonly activeHandle?: SliderHandle;
    };

/** Page keys move by this many steps (Compose / APG). */
export const SLIDER_PAGE_STEPS = 10;

/**
 * Clamps and snaps a raw value to the step grid.
 * @param raw - Unsnapped value.
 * @param s - Bounds and step.
 */
export function snapSliderValue(
  raw: number,
  s: Pick<SliderState, 'min' | 'max' | 'step'>,
): number {
  const lo = s.min;
  const hi = s.max;
  let x = Math.min(hi, Math.max(lo, raw));
  const step = s.step > 0 ? s.step : 1;
  const n = Math.round((x - lo) / step);
  x = lo + n * step;
  return Math.min(hi, Math.max(lo, x));
}

/**
 * Value as 0…1 fraction of the range.
 * @param v - Absolute value.
 * @param s - Bounds.
 */
export function sliderFraction(
  v: number,
  s: Pick<SliderState, 'min' | 'max'>,
): number {
  const span = s.max - s.min;
  if (span <= 0) return 0;
  return Math.min(1, Math.max(0, (v - s.min) / span));
}

/**
 * Absolute value from a 0…1 fraction (snapped).
 * @param f - Fraction.
 * @param s - Bounds and step.
 */
export function sliderValueFromFraction(
  f: number,
  s: Pick<SliderState, 'min' | 'max' | 'step'>,
): number {
  const clamped = Math.min(1, Math.max(0, f));
  return snapSliderValue(s.min + clamped * (s.max - s.min), s);
}

/**
 * Read the active handle's value.
 * @param s - Current state.
 */
export function sliderActiveValue(s: SliderState): number {
  if (s.activeHandle === 'start') return s.valueStart;
  if (s.activeHandle === 'end') return s.valueEnd;
  return s.value;
}

/**
 * Write a snapped value onto the active handle (range-aware).
 * @param s - Current state.
 * @param raw - Raw next value.
 */
export function sliderWriteActive(s: SliderState, raw: number): SliderState {
  const v = snapSliderValue(raw, s);
  if (s.activeHandle === 'start') {
    return { ...s, valueStart: Math.min(v, s.valueEnd) };
  }
  if (s.activeHandle === 'end') {
    return { ...s, valueEnd: Math.max(v, s.valueStart) };
  }
  return { ...s, value: v };
}

/**
 * Create the initial idle state.
 * @param partial - Overrides for defaults.
 */
export function createSliderState(
  partial: Partial<SliderState> = {},
): SliderState {
  return {
    value: 0,
    valueStart: 0,
    valueEnd: 100,
    min: 0,
    max: 100,
    step: 1,
    phase: 'idle',
    activeHandle: 'value',
    disabled: false,
    minAtTop: false,
    vertical: false,
    range: false,
    ...partial,
  };
}

/**
 * Pure transition for slider keyboard / drag / reconfigure.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSlider(s: SliderState, e: SliderEvent): SliderState {
  switch (e.type) {
    case 'reconfigure': {
      let next: SliderState = {
        ...s,
        value: e.value ?? s.value,
        valueStart: e.valueStart ?? s.valueStart,
        valueEnd: e.valueEnd ?? s.valueEnd,
        min: e.min ?? s.min,
        max: e.max ?? s.max,
        step: e.step ?? s.step,
        disabled: e.disabled ?? s.disabled,
        minAtTop: e.minAtTop ?? s.minAtTop,
        vertical: e.vertical ?? s.vertical,
        range: e.range ?? s.range,
        activeHandle: e.activeHandle ?? s.activeHandle,
      };
      next = {
        ...next,
        value: snapSliderValue(next.value, next),
        valueStart: snapSliderValue(next.valueStart, next),
        valueEnd: snapSliderValue(next.valueEnd, next),
      };
      if (next.range && next.valueStart > next.valueEnd) {
        const t = next.valueStart;
        next = { ...next, valueStart: next.valueEnd, valueEnd: t };
      }
      return next;
    }
    case 'press-start': {
      if (s.disabled) return s;
      return { ...s, phase: 'pressed', activeHandle: e.handle };
    }
    case 'press-end': {
      if (s.phase !== 'pressed' && s.phase !== 'dragging') return s;
      return { ...s, phase: 'idle' };
    }
    case 'drag-start': {
      if (s.disabled) return s;
      return { ...s, phase: 'dragging', activeHandle: e.handle };
    }
    case 'drag': {
      if (s.disabled || (s.phase !== 'dragging' && s.phase !== 'pressed')) {
        return s;
      }
      return sliderWriteActive(
        { ...s, phase: 'dragging' },
        sliderValueFromFraction(e.fraction, s),
      );
    }
    case 'drag-end': {
      if (s.phase !== 'dragging' && s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'step': {
      if (s.disabled) return s;
      return sliderWriteActive(s, sliderActiveValue(s) + e.delta);
    }
    case 'page': {
      if (s.disabled) return s;
      const step = s.step > 0 ? s.step : 1;
      let dir = e.direction;
      if (s.vertical && s.minAtTop) dir = (dir * -1) as -1 | 1;
      return sliderWriteActive(
        s,
        sliderActiveValue(s) + dir * step * SLIDER_PAGE_STEPS,
      );
    }
    case 'edge': {
      if (s.disabled) return s;
      return sliderWriteActive(s, e.to === 'min' ? s.min : s.max);
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
