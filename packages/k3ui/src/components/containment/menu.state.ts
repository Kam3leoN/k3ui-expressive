/**
 * Menu open/closed state (Compose DropdownMenu / Menu).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Menu.kt
 *   · DropdownMenu.kt, tokens/MenuTokens.kt · StandardMenuTokens.kt ·
 *   VibrantMenuTokens.kt · SegmentedMenuTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/menus/overview
 * Deviations: web `open-on` click|hover + APG keyboard (Compose Foundation
 *   focus); submenu flyouts are K3ui extensions on `k3-menu-item`.
 */

/** Visibility phase. */
export type MenuPhase = 'closed' | 'open';

/** Immutable model — no DOM. */
export interface MenuState {
  readonly phase: MenuPhase;
  readonly disabled: boolean;
}

/** Inputs from show/hide / reconfigure. */
export type MenuEvent =
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | {
      readonly type: 'reconfigure';
      readonly phase?: MenuPhase;
      readonly disabled?: boolean;
    };

/**
 * Whether the menu may open.
 * @param s - Current state.
 */
export function menuCanOpen(s: Pick<MenuState, 'disabled'>): boolean {
  return !s.disabled;
}

/**
 * Create the initial closed menu state.
 * @param partial - Overrides for defaults.
 */
export function createMenuState(partial: Partial<MenuState> = {}): MenuState {
  return {
    phase: 'closed',
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for menu open/close.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceMenu(s: MenuState, e: MenuEvent): MenuState {
  switch (e.type) {
    case 'reconfigure': {
      const next: MenuState = {
        phase: e.phase ?? s.phase,
        disabled: e.disabled ?? s.disabled,
      };
      if (next.phase === s.phase && next.disabled === s.disabled) return s;
      return next;
    }
    case 'open': {
      if (!menuCanOpen(s) || s.phase === 'open') return s;
      return { ...s, phase: 'open' };
    }
    case 'close': {
      if (s.phase !== 'open') return s;
      return { ...s, phase: 'closed' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
