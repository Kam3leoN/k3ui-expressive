/**
 * Checkbox interaction state — checked / indeterminate / toggle.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Checkbox.kt
 *   (TriStateCheckbox, toggleable), tokens/CheckboxTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/checkbox/specs
 * Deviations: web uses `checked` + `indeterminate` attributes (not Compose
 *   `ToggleableState`); `disabled-interactive` is a K3ui a11y extension.
 */

/** Visual check phase (tri-state). */
export type CheckboxCheck = 'unchecked' | 'checked' | 'indeterminate';

/** Immutable model — no DOM. */
export interface CheckboxState {
  readonly check: CheckboxCheck;
  readonly disabled: boolean;
}

/** Inputs from click / attribute sync. */
export type CheckboxEvent =
  | { readonly type: 'toggle' }
  | {
      readonly type: 'reconfigure';
      readonly check?: CheckboxCheck;
      readonly disabled?: boolean;
    };

/**
 * Map boolean pair to tri-state (indeterminate wins over checked).
 * @param checked - Checked attribute.
 * @param indeterminate - Indeterminate attribute.
 */
export function checkboxCheckFrom(
  checked: boolean,
  indeterminate: boolean,
): CheckboxCheck {
  if (indeterminate) return 'indeterminate';
  return checked ? 'checked' : 'unchecked';
}

/**
 * Whether activation (click) is allowed.
 * @param s - Current state.
 */
export function checkboxCanToggle(s: Pick<CheckboxState, 'disabled'>): boolean {
  return !s.disabled;
}

/**
 * Create the initial unchecked state.
 * @param partial - Overrides for defaults.
 */
export function createCheckboxState(
  partial: Partial<CheckboxState> = {},
): CheckboxState {
  return {
    check: 'unchecked',
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for checkbox toggle / reconfigure.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceCheckbox(
  s: CheckboxState,
  e: CheckboxEvent,
): CheckboxState {
  switch (e.type) {
    case 'reconfigure': {
      const next: CheckboxState = {
        check: e.check ?? s.check,
        disabled: e.disabled ?? s.disabled,
      };
      if (next.check === s.check && next.disabled === s.disabled) return s;
      return next;
    }
    case 'toggle': {
      if (!checkboxCanToggle(s)) return s;
      /* Indeterminate → checked (Material / Compose tri-state cycle). */
      if (s.check === 'indeterminate') {
        return { ...s, check: 'checked' };
      }
      return {
        ...s,
        check: s.check === 'checked' ? 'unchecked' : 'checked',
      };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
