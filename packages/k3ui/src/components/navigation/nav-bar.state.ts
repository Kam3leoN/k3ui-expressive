/**
 * Navigation bar selection state — single active destination index.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationBar.kt ·
 *   ShortNavigationBar.kt, tokens/NavigationBarTokens.kt ·
 *   NavigationBarVerticalItemTokens.kt · NavigationBarHorizontalItemTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-bar/overview
 * Deviations: web `appearance` `xr` / `spatial` orbiter is Android XR chrome
 *   (not baseline Compose NavigationBar).
 */

/** Destination arrangement. */
export type NavBarLayoutState = 'vertical' | 'horizontal';

/** Chrome appearance. */
export type NavBarAppearanceState = 'standard' | 'xr';

/** Immutable model — no DOM. */
export interface NavBarState {
  readonly active: number;
  readonly count: number;
  readonly layout: NavBarLayoutState;
  readonly appearance: NavBarAppearanceState;
  readonly disabled: boolean;
}

/** Inputs from destination click / reconfigure. */
export type NavBarEvent =
  | { readonly type: 'select'; readonly index: number }
  | {
      readonly type: 'reconfigure';
      readonly active?: number;
      readonly count?: number;
      readonly layout?: NavBarLayoutState;
      readonly appearance?: NavBarAppearanceState;
      readonly disabled?: boolean;
    };

/**
 * Clamp destination index into `[0, count)`.
 * @param index - Candidate.
 * @param count - Destination count.
 */
export function clampNavBarIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, index));
}

/**
 * Create the initial nav-bar state.
 * @param partial - Overrides for defaults.
 */
export function createNavBarState(partial: Partial<NavBarState> = {}): NavBarState {
  const count = partial.count ?? 0;
  return {
    active: clampNavBarIndex(partial.active ?? 0, count),
    count,
    layout: partial.layout ?? 'vertical',
    appearance: partial.appearance ?? 'standard',
    disabled: partial.disabled ?? false,
  };
}

/**
 * Pure transition for nav-bar selection.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceNavBar(s: NavBarState, e: NavBarEvent): NavBarState {
  switch (e.type) {
    case 'reconfigure': {
      const count = e.count ?? s.count;
      const next: NavBarState = {
        active: clampNavBarIndex(e.active ?? s.active, count),
        count,
        layout: e.layout ?? s.layout,
        appearance: e.appearance ?? s.appearance,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.active === s.active &&
        next.count === s.count &&
        next.layout === s.layout &&
        next.appearance === s.appearance &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'select': {
      if (s.disabled) return s;
      const active = clampNavBarIndex(e.index, s.count);
      if (active === s.active) return s;
      return { ...s, active };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
