/**
 * Radio interaction state — exclusive select (single option).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — RadioButton.kt
 *   (RadioButton, selectable), tokens/RadioButtonTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/radio-button/specs
 * Deviations: group exclusivity is resolved by the Lit host among siblings
 *   with the same `name` (Compose uses `MutableState` / parent group).
 */

/** Immutable model — no DOM. */
export interface RadioState {
  readonly checked: boolean;
  readonly disabled: boolean;
}

/** Inputs from click / attribute sync. */
export type RadioEvent =
  | { readonly type: 'select' }
  | {
      readonly type: 'reconfigure';
      readonly checked?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Whether selection is allowed.
 * @param s - Current state.
 */
export function radioCanSelect(s: Pick<RadioState, 'disabled'>): boolean {
  return !s.disabled;
}

/**
 * Create the initial unchecked state.
 * @param partial - Overrides for defaults.
 */
export function createRadioState(
  partial: Partial<RadioState> = {},
): RadioState {
  return {
    checked: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for radio select / reconfigure.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceRadio(s: RadioState, e: RadioEvent): RadioState {
  switch (e.type) {
    case 'reconfigure': {
      const next: RadioState = {
        checked: e.checked ?? s.checked,
        disabled: e.disabled ?? s.disabled,
      };
      if (next.checked === s.checked && next.disabled === s.disabled) {
        return s;
      }
      return next;
    }
    case 'select': {
      if (!radioCanSelect(s)) return s;
      if (s.checked) return s;
      return { ...s, checked: true };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
