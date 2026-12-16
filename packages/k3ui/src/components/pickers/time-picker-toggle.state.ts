/**
 * Time-picker toggle — armed / fire open request.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt
 *   (input mode toggle / field affordance patterns)
 * @see https://m3.material.io/components/time-pickers/overview
 * Deviations: web toggle is an invisible hit-target nested in a host control
 *   (`for` id) rather than Compose IconButton inside the picker.
 */

/** Immutable model — no DOM. */
export interface TimePickerToggleState {
  readonly forId: string;
  readonly disabled: boolean;
}

/** Inputs from host activate / reconfigure. */
export type TimePickerToggleEvent =
  | { readonly type: 'activate' }
  | {
      readonly type: 'reconfigure';
      readonly forId?: string;
      readonly disabled?: boolean;
    };

/**
 * Whether activation can open the target picker.
 * @param s - Current state.
 */
export function timePickerToggleCanActivate(
  s: Pick<TimePickerToggleState, 'forId' | 'disabled'>,
): boolean {
  return !s.disabled && s.forId.trim().length > 0;
}

/**
 * Create the initial toggle state.
 * @param partial - Overrides for defaults.
 */
export function createTimePickerToggleState(
  partial: Partial<TimePickerToggleState> = {},
): TimePickerToggleState {
  return {
    forId: '',
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition — activate is a no-op on state (side effect in Lit).
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTimePickerToggle(
  s: TimePickerToggleState,
  e: TimePickerToggleEvent,
): TimePickerToggleState {
  switch (e.type) {
    case 'reconfigure': {
      const next: TimePickerToggleState = {
        forId: e.forId ?? s.forId,
        disabled: e.disabled ?? s.disabled,
      };
      if (next.forId === s.forId && next.disabled === s.disabled) return s;
      return next;
    }
    case 'activate': {
      return s;
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
