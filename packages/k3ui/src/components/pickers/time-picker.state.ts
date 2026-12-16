/**
 * Time picker surface state — open, selection mode, draft time.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt
 *   (TimePickerState, TimePickerSelectionMode.Hour|Minute, is24hour),
 *   TimePickerDialog.kt, tokens/TimePickerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/time-pickers/overview
 * Deviations: web `mode` dial|input|scroll (+ auto) extends Compose dial /
 *   input; optional seconds; draft allows null hour/minute until OK.
 */

/** Surface open phase. */
export type TimePickerPhase = 'closed' | 'open';

/** Which segment is being edited (Compose TimePickerSelectionMode + second). */
export type TimePickerSelection = 'hour' | 'minute' | 'second';

/** 12-hour meridiem. */
export type TimePickerPeriodState = 'am' | 'pm';

/** UI surface (resolved, not auto). */
export type TimePickerUiModeState = 'dial' | 'input' | 'scroll';

/** Immutable model — no DOM. */
export interface TimePickerState {
  readonly phase: TimePickerPhase;
  readonly selection: TimePickerSelection;
  readonly uiMode: TimePickerUiModeState;
  readonly hour: number | null;
  readonly minute: number | null;
  readonly second: number;
  readonly is24Hour: boolean;
  readonly period: TimePickerPeriodState;
  readonly disabled: boolean;
}

/** Inputs from show / dial / keyboard / confirm. */
export type TimePickerEvent =
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | { readonly type: 'set-selection'; readonly selection: TimePickerSelection }
  | { readonly type: 'set-ui-mode'; readonly uiMode: TimePickerUiModeState }
  | { readonly type: 'set-hour'; readonly hour: number }
  | { readonly type: 'set-minute'; readonly minute: number }
  | { readonly type: 'set-second'; readonly second: number }
  | { readonly type: 'set-period'; readonly period: TimePickerPeriodState }
  | { readonly type: 'toggle-period' }
  | {
      readonly type: 'reconfigure';
      readonly selection?: TimePickerSelection;
      readonly uiMode?: TimePickerUiModeState;
      readonly hour?: number | null;
      readonly minute?: number | null;
      readonly second?: number;
      readonly is24Hour?: boolean;
      readonly period?: TimePickerPeriodState;
      readonly disabled?: boolean;
    };

/**
 * Clamp hour for 24h / display cycle.
 * @param hour - Candidate 0–23.
 */
export function clampTimeHour(hour: number): number {
  if (!Number.isFinite(hour)) return 0;
  return ((Math.trunc(hour) % 24) + 24) % 24;
}

/**
 * Clamp minute or second into `[0, 59]`.
 * @param n - Candidate.
 */
export function clampTimeUnit(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(59, Math.max(0, Math.trunc(n)));
}

/**
 * Create the initial closed time-picker state.
 * @param partial - Overrides for defaults.
 */
export function createTimePickerState(
  partial: Partial<TimePickerState> = {},
): TimePickerState {
  return {
    phase: 'closed',
    selection: 'hour',
    uiMode: 'dial',
    hour: null,
    minute: null,
    second: 0,
    is24Hour: false,
    period: 'am',
    disabled: false,
    ...partial,
  };
}

/**
 * Whether OK can confirm (hour + minute set).
 * @param s - Current state.
 */
export function timePickerCanConfirm(
  s: Pick<TimePickerState, 'hour' | 'minute' | 'disabled'>,
): boolean {
  return !s.disabled && s.hour != null && s.minute != null;
}

/**
 * Pure transition for time-picker open / selection / draft.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTimePicker(
  s: TimePickerState,
  e: TimePickerEvent,
): TimePickerState {
  switch (e.type) {
    case 'reconfigure': {
      const next: TimePickerState = {
        phase: s.phase,
        selection: e.selection ?? s.selection,
        uiMode: e.uiMode ?? s.uiMode,
        hour: e.hour !== undefined ? e.hour : s.hour,
        minute: e.minute !== undefined ? e.minute : s.minute,
        second: e.second !== undefined ? clampTimeUnit(e.second) : s.second,
        is24Hour: e.is24Hour ?? s.is24Hour,
        period: e.period ?? s.period,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.selection === s.selection &&
        next.uiMode === s.uiMode &&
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
    case 'open': {
      if (s.disabled || s.phase === 'open') return s;
      return { ...s, phase: 'open' };
    }
    case 'close': {
      if (s.phase !== 'open') return s;
      return { ...s, phase: 'closed' };
    }
    case 'set-selection': {
      if (s.disabled || e.selection === s.selection) return s;
      return { ...s, selection: e.selection };
    }
    case 'set-ui-mode': {
      if (s.disabled || e.uiMode === s.uiMode) return s;
      return { ...s, uiMode: e.uiMode };
    }
    case 'set-hour': {
      if (s.disabled) return s;
      const hour = clampTimeHour(e.hour);
      if (hour === s.hour) return s;
      return { ...s, hour };
    }
    case 'set-minute': {
      if (s.disabled) return s;
      const minute = clampTimeUnit(e.minute);
      if (minute === s.minute) return s;
      return { ...s, minute };
    }
    case 'set-second': {
      if (s.disabled) return s;
      const second = clampTimeUnit(e.second);
      if (second === s.second) return s;
      return { ...s, second };
    }
    case 'set-period': {
      if (s.disabled || s.is24Hour || e.period === s.period) return s;
      return { ...s, period: e.period };
    }
    case 'toggle-period': {
      if (s.disabled || s.is24Hour) return s;
      return { ...s, period: s.period === 'am' ? 'pm' : 'am' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
