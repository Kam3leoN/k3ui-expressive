/**
 * Switch interaction state — on / off toggle.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Switch.kt
 *   (Switch, toggleable), tokens/SwitchTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/switch/specs
 * Deviations: web `selected` attribute (not Compose `checked`);
 *   `icons` / `variant="status"` are K3ui visual extensions.
 */

/** Immutable model — no DOM. */
export interface SwitchState {
  readonly selected: boolean;
  readonly disabled: boolean;
}

/** Inputs from click / attribute sync. */
export type SwitchEvent =
  | { readonly type: 'toggle' }
  | {
      readonly type: 'reconfigure';
      readonly selected?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Whether activation is allowed.
 * @param s - Current state.
 */
export function switchCanToggle(s: Pick<SwitchState, 'disabled'>): boolean {
  return !s.disabled;
}

/**
 * Create the initial off state.
 * @param partial - Overrides for defaults.
 */
export function createSwitchState(
  partial: Partial<SwitchState> = {},
): SwitchState {
  return {
    selected: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for switch toggle / reconfigure.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSwitch(s: SwitchState, e: SwitchEvent): SwitchState {
  switch (e.type) {
    case 'reconfigure': {
      const next: SwitchState = {
        selected: e.selected ?? s.selected,
        disabled: e.disabled ?? s.disabled,
      };
      if (next.selected === s.selected && next.disabled === s.disabled) {
        return s;
      }
      return next;
    }
    case 'toggle': {
      if (!switchCanToggle(s)) return s;
      return { ...s, selected: !s.selected };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
