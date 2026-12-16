/**
 * Nav destination pill — active / menu-open / press state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationItem.kt ·
 *   NavigationBar.kt · NavigationRail.kt (selected destination indicator),
 *   tokens/NavigationBarVerticalItemTokens.kt ·
 *   NavigationRailVerticalItemTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-rail/guidelines
 * Deviations: web `menu-open` soft highlight (secondary menu) is K3ui; Compose
 *   models only selected vs unselected InteractionSource states.
 */

/** Destination arrangement. */
export type NavItemLayoutState = 'vertical' | 'horizontal';

/** Press phase. */
export type NavItemPhase = 'idle' | 'pressed';

/** Immutable model — no DOM. */
export interface NavItemState {
  readonly phase: NavItemPhase;
  readonly active: boolean;
  readonly menuOpen: boolean;
  readonly layout: NavItemLayoutState;
  readonly hideLabel: boolean;
  readonly disabled: boolean;
}

/** Inputs from pointer / parent selection / reconfigure. */
export type NavItemEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'set-active'; readonly active: boolean }
  | { readonly type: 'set-menu-open'; readonly menuOpen: boolean }
  | {
      readonly type: 'reconfigure';
      readonly active?: boolean;
      readonly menuOpen?: boolean;
      readonly layout?: NavItemLayoutState;
      readonly hideLabel?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Create the initial idle nav-item state.
 * @param partial - Overrides for defaults.
 */
export function createNavItemState(partial: Partial<NavItemState> = {}): NavItemState {
  return {
    phase: 'idle',
    active: false,
    menuOpen: false,
    layout: 'vertical',
    hideLabel: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for nav-item interaction.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceNavItem(s: NavItemState, e: NavItemEvent): NavItemState {
  switch (e.type) {
    case 'reconfigure': {
      const next: NavItemState = {
        phase: s.phase,
        active: e.active ?? s.active,
        menuOpen: e.menuOpen ?? s.menuOpen,
        layout: e.layout ?? s.layout,
        hideLabel: e.hideLabel ?? s.hideLabel,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.active === s.active &&
        next.menuOpen === s.menuOpen &&
        next.layout === s.layout &&
        next.hideLabel === s.hideLabel &&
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
    case 'set-active': {
      if (e.active === s.active) return s;
      return { ...s, active: e.active };
    }
    case 'set-menu-open': {
      if (e.menuOpen === s.menuOpen) return s;
      return { ...s, menuOpen: e.menuOpen };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
