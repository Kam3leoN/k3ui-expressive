/**
 * Nav-menu destination / expandable branch item interaction state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (NavigationDrawerItem), tokens/NavigationDrawerTokens.kt (VERSION v0_210)
 * @see https://m3.material.io/components/navigation-drawer/specs
 * Deviations: nested expandable tree branches (`opened`) are a web APG tree
 *   extension; press phase is InteractionSource-equivalent for state layers.
 */

/** Press phase. */
export type NavMenuItemPhase = 'idle' | 'pressed';

/** Immutable model — no DOM. */
export interface NavMenuItemState {
  readonly phase: NavMenuItemPhase;
  readonly selected: boolean;
  readonly opened: boolean;
  readonly expandable: boolean;
  readonly disabled: boolean;
}

/** Inputs from pointer / expand / select / reconfigure. */
export type NavMenuItemEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'select' }
  | { readonly type: 'toggle-expand' }
  | { readonly type: 'expand' }
  | { readonly type: 'collapse' }
  | {
      readonly type: 'reconfigure';
      readonly selected?: boolean;
      readonly opened?: boolean;
      readonly expandable?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Whether the row accepts pointer / keyboard activation.
 * @param s - Current state.
 */
export function navMenuItemIsInteractive(
  s: Pick<NavMenuItemState, 'disabled'>,
): boolean {
  return !s.disabled;
}

/**
 * Create the initial idle nav-menu item state.
 * @param partial - Overrides for defaults.
 */
export function createNavMenuItemState(
  partial: Partial<NavMenuItemState> = {},
): NavMenuItemState {
  return {
    phase: 'idle',
    selected: false,
    opened: false,
    expandable: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for nav-menu item press / expand / select.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceNavMenuItem(
  s: NavMenuItemState,
  e: NavMenuItemEvent,
): NavMenuItemState {
  switch (e.type) {
    case 'reconfigure': {
      const next: NavMenuItemState = {
        phase: s.phase,
        selected: e.selected ?? s.selected,
        opened: e.opened ?? s.opened,
        expandable: e.expandable ?? s.expandable,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.selected === s.selected &&
        next.opened === s.opened &&
        next.expandable === s.expandable &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (s.disabled || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'select': {
      if (s.disabled) return s;
      if (s.selected) return s;
      return { ...s, selected: true };
    }
    case 'toggle-expand': {
      if (s.disabled || !s.expandable) return s;
      return { ...s, opened: !s.opened };
    }
    case 'expand': {
      if (s.disabled || !s.expandable || s.opened) return s;
      return { ...s, opened: true };
    }
    case 'collapse': {
      if (s.disabled || !s.expandable || !s.opened) return s;
      return { ...s, opened: false };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
