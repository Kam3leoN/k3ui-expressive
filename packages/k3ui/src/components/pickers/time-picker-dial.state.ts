/**
 * Time-picker dial state — view + drag hand selection.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt
 *   (ClockFace, ClockDial, update values from angle),
 *   tokens/TimePickerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/time-pickers/specs
 * Deviations: optional seconds ring; web pointer velocity unwrapped in the
 *   element (`handUnwrapped`); angle→value helpers stay in `time-picker.utils`.
 */

/** Which ring is active. */
export type TimeDialView = 'hour' | 'minute' | 'second';

/** Interaction phase. */
export type TimeDialPhase = 'idle' | 'dragging';

/** Immutable model — no DOM. */
export interface TimePickerDialState {
  readonly view: TimeDialView;
  readonly hour: number | null;
  readonly minute: number | null;
  readonly second: number | null;
  readonly is24Hour: boolean;
  readonly period: 'am' | 'pm';
  readonly phase: TimeDialPhase;
  readonly disabled: boolean;
}

/** Inputs from pointer / keyboard / reconfigure. */
export type TimePickerDialEvent =
  | { readonly type: 'set-view'; readonly view: TimeDialView }
  | { readonly type: 'drag-start' }
  | { readonly type: 'drag-end' }
  | { readonly type: 'set-hour'; readonly hour: number }
  | { readonly type: 'set-minute'; readonly minute: number }
  | { readonly type: 'set-second'; readonly second: number }
  | {
      readonly type: 'reconfigure';
      readonly view?: TimeDialView;
      readonly hour?: number | null;
      readonly minute?: number | null;
      readonly second?: number | null;
      readonly is24Hour?: boolean;
      readonly period?: 'am' | 'pm';
      readonly disabled?: boolean;
    };

/**
 * Create the initial dial state.
 * @param partial - Overrides for defaults.
 */
export function createTimePickerDialState(
  partial: Partial<TimePickerDialState> = {},
): TimePickerDialState {
  return {
    view: 'hour',
    hour: null,
    minute: null,
    second: null,
    is24Hour: false,
    period: 'am',
    phase: 'idle',
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for dial view / drag / values.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTimePickerDial(
  s: TimePickerDialState,
  e: TimePickerDialEvent,
): TimePickerDialState {
  switch (e.type) {
    case 'reconfigure': {
      const next: TimePickerDialState = {
        view: e.view ?? s.view,
        hour: e.hour !== undefined ? e.hour : s.hour,
        minute: e.minute !== undefined ? e.minute : s.minute,
        second: e.second !== undefined ? e.second : s.second,
        is24Hour: e.is24Hour ?? s.is24Hour,
        period: e.period ?? s.period,
        phase: s.phase,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.view === s.view &&
        next.hour === s.hour &&
        next.minute === s.minute &&
        next.second === s.second &&
        next.is24Hour === s.is24Hour &&
        next.period === s.period &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'set-view': {
      if (s.disabled || e.view === s.view) return s;
      return { ...s, view: e.view, phase: 'idle' };
    }
    case 'drag-start': {
      if (s.disabled || s.phase === 'dragging') return s;
      return { ...s, phase: 'dragging' };
    }
    case 'drag-end': {
      if (s.phase !== 'dragging') return s;
      return { ...s, phase: 'idle' };
    }
    case 'set-hour': {
      if (s.disabled) return s;
      if (e.hour === s.hour) return s;
      return { ...s, hour: e.hour };
    }
    case 'set-minute': {
      if (s.disabled) return s;
      if (e.minute === s.minute) return s;
      return { ...s, minute: e.minute };
    }
    case 'set-second': {
      if (s.disabled) return s;
      if (e.second === s.second) return s;
      return { ...s, second: e.second };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
