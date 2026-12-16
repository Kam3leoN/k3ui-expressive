/**
 * Split button interaction state — menu open + leading/trailing press.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — SplitButton.kt
 *   (SplitButtonDefaults), tokens/SplitButton*Tokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/split-button/overview
 * Deviations: menu is nested `k3-menu` (web top-layer); Compose uses
 *   `ExposedDropdownMenu` / popup. `actionable` leading segment is optional
 *   (default label surface keeps a single tab stop for BC).
 */

/** Menu open phase. */
export type SplitButtonMenuPhase = 'closed' | 'open';

/** Which segment is pressed (exclusive for morph chrome). */
export type SplitButtonPressTarget = 'none' | 'leading' | 'trailing';

/** Immutable model — no DOM. */
export interface SplitButtonState {
  readonly menu: SplitButtonMenuPhase;
  readonly press: SplitButtonPressTarget;
  readonly disabled: boolean;
  readonly actionable: boolean;
}

/** Inputs from pointer / menu API. */
export type SplitButtonEvent =
  | { readonly type: 'press-start'; readonly target: 'leading' | 'trailing' }
  | { readonly type: 'press-end' }
  | { readonly type: 'open-menu' }
  | { readonly type: 'close-menu' }
  | { readonly type: 'toggle-menu' }
  | {
      readonly type: 'reconfigure';
      readonly disabled?: boolean;
      readonly actionable?: boolean;
      readonly menu?: SplitButtonMenuPhase;
    };

/**
 * Create initial closed idle state.
 * @param partial - Overrides.
 */
export function createSplitButtonState(
  partial: Partial<SplitButtonState> = {},
): SplitButtonState {
  return {
    menu: 'closed',
    press: 'none',
    disabled: false,
    actionable: false,
    ...partial,
  };
}

/**
 * Pure transition for split-button open / press.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSplitButton(
  s: SplitButtonState,
  e: SplitButtonEvent,
): SplitButtonState {
  switch (e.type) {
    case 'reconfigure': {
      const next: SplitButtonState = {
        ...s,
        disabled: e.disabled ?? s.disabled,
        actionable: e.actionable ?? s.actionable,
        menu: e.menu ?? s.menu,
      };
      if (
        next.disabled === s.disabled &&
        next.actionable === s.actionable &&
        next.menu === s.menu
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (s.disabled) return s;
      if (e.target === 'leading' && !s.actionable) return s;
      if (s.press === e.target) return s;
      return { ...s, press: e.target };
    }
    case 'press-end': {
      if (s.press === 'none') return s;
      return { ...s, press: 'none' };
    }
    case 'open-menu': {
      if (s.disabled || s.menu === 'open') return s;
      return { ...s, menu: 'open' };
    }
    case 'close-menu': {
      if (s.menu === 'closed') return s;
      return { ...s, menu: 'closed', press: 'none' };
    }
    case 'toggle-menu': {
      if (s.disabled) return s;
      return {
        ...s,
        menu: s.menu === 'open' ? 'closed' : 'open',
        press: 'none',
      };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
