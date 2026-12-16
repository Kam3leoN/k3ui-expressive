/**
 * Hierarchical sidebar nav-menu selection / keyboard focus state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (NavigationDrawerItem destinations), tokens/NavigationDrawerTokens.kt
 *   (VERSION v0_210)
 * @see https://m3.material.io/components/navigation-drawer/specs
 * Deviations: web tree APG (`role=navigation` + `role=tree`) instead of a
 *   drawer sheet; overlay `k3-menu` is a separate surface.
 */

/** Immutable model — no DOM. */
export interface NavMenuState {
  /** Destination `value` marked current (`aria-current="page"`). */
  readonly selectedValue: string;
  /** Keyboard / roving focus target `value` (`aria-activedescendant`). */
  readonly activeValue: string;
  readonly disabled: boolean;
}

/** Inputs from select / activate / reconfigure. */
export type NavMenuEvent =
  | { readonly type: 'select'; readonly value: string }
  | { readonly type: 'activate'; readonly value: string }
  | {
      readonly type: 'reconfigure';
      readonly selectedValue?: string;
      readonly activeValue?: string;
      readonly disabled?: boolean;
    };

/**
 * Whether destinations may be selected.
 * @param s - Current state.
 */
export function navMenuCanSelect(s: Pick<NavMenuState, 'disabled'>): boolean {
  return !s.disabled;
}

/**
 * Create the initial empty nav-menu state.
 * @param partial - Overrides for defaults.
 */
export function createNavMenuState(
  partial: Partial<NavMenuState> = {},
): NavMenuState {
  return {
    selectedValue: '',
    activeValue: '',
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for nav-menu selection / activation.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceNavMenu(s: NavMenuState, e: NavMenuEvent): NavMenuState {
  switch (e.type) {
    case 'reconfigure': {
      const next: NavMenuState = {
        selectedValue: e.selectedValue ?? s.selectedValue,
        activeValue: e.activeValue ?? s.activeValue,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.selectedValue === s.selectedValue &&
        next.activeValue === s.activeValue &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'select': {
      if (!navMenuCanSelect(s)) return s;
      if (s.selectedValue === e.value && s.activeValue === e.value) return s;
      return { ...s, selectedValue: e.value, activeValue: e.value };
    }
    case 'activate': {
      if (s.disabled) return s;
      if (s.activeValue === e.value) return s;
      return { ...s, activeValue: e.value };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
