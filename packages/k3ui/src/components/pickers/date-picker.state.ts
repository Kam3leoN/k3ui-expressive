/**
 * Date picker surface state — open + display mode + draft value.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — DatePicker.kt
 *   (DatePickerState, DisplayMode.Picker|Input), DatePickerDialog.kt,
 *   tokens/DatePickerModalTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/date-pickers/overview
 * Deviations: web `variant` docked|modal|auto (Compose is modal dialog +
 *   docked field patterns); `uiMode` calendar|input maps DisplayMode;
 *   range mode is DateRangePicker semantics on the same host.
 */

/** Surface open phase. */
export type DatePickerPhase = 'closed' | 'open';

/** Compose DisplayMode — picker grid vs text input. */
export type DatePickerDisplayMode = 'calendar' | 'input';

/** Immutable model — no DOM. */
export interface DatePickerState {
  readonly phase: DatePickerPhase;
  readonly displayMode: DatePickerDisplayMode;
  readonly value: string;
  readonly range: boolean;
  readonly rangeStart: string;
  readonly rangeEnd: string;
  readonly disabled: boolean;
}

/** Inputs from show / dismiss / mode toggle / confirm. */
export type DatePickerEvent =
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | { readonly type: 'set-display-mode'; readonly mode: DatePickerDisplayMode }
  | { readonly type: 'set-value'; readonly value: string }
  | {
      readonly type: 'set-range';
      readonly rangeStart: string;
      readonly rangeEnd: string;
    }
  | {
      readonly type: 'reconfigure';
      readonly value?: string;
      readonly range?: boolean;
      readonly rangeStart?: string;
      readonly rangeEnd?: string;
      readonly displayMode?: DatePickerDisplayMode;
      readonly disabled?: boolean;
    };

/**
 * Create the initial closed date-picker state.
 * @param partial - Overrides for defaults.
 */
export function createDatePickerState(
  partial: Partial<DatePickerState> = {},
): DatePickerState {
  return {
    phase: 'closed',
    displayMode: 'calendar',
    value: '',
    range: false,
    rangeStart: '',
    rangeEnd: '',
    disabled: false,
    ...partial,
  };
}

/**
 * Whether the picker can open.
 * @param s - Current state.
 */
export function datePickerCanOpen(
  s: Pick<DatePickerState, 'disabled' | 'phase'>,
): boolean {
  return !s.disabled && s.phase === 'closed';
}

/**
 * Pure transition for date-picker open / mode / value.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceDatePicker(
  s: DatePickerState,
  e: DatePickerEvent,
): DatePickerState {
  switch (e.type) {
    case 'reconfigure': {
      const next: DatePickerState = {
        phase: s.phase,
        displayMode: e.displayMode ?? s.displayMode,
        value: e.value ?? s.value,
        range: e.range ?? s.range,
        rangeStart: e.rangeStart ?? s.rangeStart,
        rangeEnd: e.rangeEnd ?? s.rangeEnd,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.displayMode === s.displayMode &&
        next.value === s.value &&
        next.range === s.range &&
        next.rangeStart === s.rangeStart &&
        next.rangeEnd === s.rangeEnd &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'open': {
      if (!datePickerCanOpen(s)) return s;
      return { ...s, phase: 'open' };
    }
    case 'close': {
      if (s.phase !== 'open') return s;
      return { ...s, phase: 'closed' };
    }
    case 'set-display-mode': {
      if (s.disabled || e.mode === s.displayMode) return s;
      return { ...s, displayMode: e.mode };
    }
    case 'set-value': {
      if (s.disabled || e.value === s.value) return s;
      return { ...s, value: e.value };
    }
    case 'set-range': {
      if (s.disabled) return s;
      if (e.rangeStart === s.rangeStart && e.rangeEnd === s.rangeEnd) return s;
      return { ...s, rangeStart: e.rangeStart, rangeEnd: e.rangeEnd };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
