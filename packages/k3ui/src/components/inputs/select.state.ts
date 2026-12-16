/**
 * Select (exposed dropdown) open / value state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ExposedDropdownMenu.kt
 *   (Expanded / collapsed), tokens/MenuTokens.kt · StandardMenuTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/menus/guidelines#exposed-dropdown-menu
 * Deviations: trigger is `k3-text-field` + `k3-menu` (Compose ExposedDropdownMenuBox);
 *   open is mirrored from menu lifecycle events.
 */

/** Menu visibility phase. */
export type SelectPhase = 'closed' | 'open';

/** Immutable model — no DOM. */
export interface SelectState {
  readonly phase: SelectPhase;
  readonly value: string;
  readonly disabled: boolean;
}

/** Inputs from show / hide / select / reconfigure. */
export type SelectEvent =
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | { readonly type: 'select'; readonly value: string }
  | {
      readonly type: 'reconfigure';
      readonly value?: string;
      readonly disabled?: boolean;
      readonly phase?: SelectPhase;
    };

/**
 * Whether the menu may open.
 * @param s - Current state.
 */
export function selectCanOpen(s: Pick<SelectState, 'disabled'>): boolean {
  return !s.disabled;
}

/**
 * Create the initial closed empty state.
 * @param partial - Overrides for defaults.
 */
export function createSelectState(
  partial: Partial<SelectState> = {},
): SelectState {
  return {
    phase: 'closed',
    value: '',
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for select open / value.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSelect(s: SelectState, e: SelectEvent): SelectState {
  switch (e.type) {
    case 'reconfigure': {
      const next: SelectState = {
        phase: e.phase ?? s.phase,
        value: e.value ?? s.value,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.phase === s.phase &&
        next.value === s.value &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'open': {
      if (!selectCanOpen(s) || s.phase === 'open') return s;
      return { ...s, phase: 'open' };
    }
    case 'close': {
      if (s.phase !== 'open') return s;
      return { ...s, phase: 'closed' };
    }
    case 'select': {
      if (s.disabled) return s;
      return { ...s, value: e.value, phase: 'closed' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
