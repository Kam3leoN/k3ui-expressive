/**
 * Time-picker scroll surface state — format + draft values for wheels.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt
 *   (TimeScrollImpl), tokens/TimePickerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/time-pickers/overview
 * Deviations: optional seconds column; period uses AM/PM radiogroup (not
 *   SideControlColumn). Wheel snap lives in `scroll-wheel.state.ts`.
 */

/** Immutable model — no DOM. */
export interface TimePickerScrollState {
  readonly format: '12' | '24';
  readonly hour: number | null;
  readonly minute: number | null;
  readonly second: number | null;
  readonly period: 'am' | 'pm';
  readonly showSeconds: boolean;
  readonly minuteStep: number;
  readonly secondStep: number;
  readonly disabled: boolean;
}

/** Inputs from wheel settle / reconfigure. */
export type TimePickerScrollEvent =
  | { readonly type: 'set-hour'; readonly hour: number }
  | { readonly type: 'set-minute'; readonly minute: number }
  | { readonly type: 'set-second'; readonly second: number }
  | { readonly type: 'set-period'; readonly period: 'am' | 'pm' }
  | {
      readonly type: 'reconfigure';
      readonly format?: '12' | '24';
      readonly hour?: number | null;
      readonly minute?: number | null;
      readonly second?: number | null;
      readonly period?: 'am' | 'pm';
      readonly showSeconds?: boolean;
      readonly minuteStep?: number;
      readonly secondStep?: number;
      readonly disabled?: boolean;
    };

/**
 * Snap a unit to a positive step grid inside `[0, 59]`.
 * @param value - Raw unit.
 * @param step - Step ≥ 1.
 */
export function snapScrollTimeUnit(value: number, step: number): number {
  const st = Math.max(1, Math.trunc(step) || 1);
  if (!Number.isFinite(value)) return 0;
  const v = Math.min(59, Math.max(0, Math.trunc(value)));
  return Math.round(v / st) * st;
}

/**
 * Create the initial scroll surface state.
 * @param partial - Overrides for defaults.
 */
export function createTimePickerScrollState(
  partial: Partial<TimePickerScrollState> = {},
): TimePickerScrollState {
  return {
    format: '12',
    hour: null,
    minute: null,
    second: null,
    period: 'am',
    showSeconds: false,
    minuteStep: 1,
    secondStep: 1,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for scroll-wheel time values.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTimePickerScroll(
  s: TimePickerScrollState,
  e: TimePickerScrollEvent,
): TimePickerScrollState {
  switch (e.type) {
    case 'reconfigure': {
      const next: TimePickerScrollState = {
        format: e.format ?? s.format,
        hour: e.hour !== undefined ? e.hour : s.hour,
        minute: e.minute !== undefined ? e.minute : s.minute,
        second: e.second !== undefined ? e.second : s.second,
        period: e.period ?? s.period,
        showSeconds: e.showSeconds ?? s.showSeconds,
        minuteStep: e.minuteStep ?? s.minuteStep,
        secondStep: e.secondStep ?? s.secondStep,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.format === s.format &&
        next.hour === s.hour &&
        next.minute === s.minute &&
        next.second === s.second &&
        next.period === s.period &&
        next.showSeconds === s.showSeconds &&
        next.minuteStep === s.minuteStep &&
        next.secondStep === s.secondStep &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'set-hour': {
      if (s.disabled || e.hour === s.hour) return s;
      return { ...s, hour: e.hour };
    }
    case 'set-minute': {
      if (s.disabled) return s;
      const minute = snapScrollTimeUnit(e.minute, s.minuteStep);
      if (minute === s.minute) return s;
      return { ...s, minute };
    }
    case 'set-second': {
      if (s.disabled) return s;
      const second = snapScrollTimeUnit(e.second, s.secondStep);
      if (second === s.second) return s;
      return { ...s, second };
    }
    case 'set-period': {
      if (s.disabled || s.format === '24' || e.period === s.period) return s;
      return { ...s, period: e.period };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
