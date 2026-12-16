/**
 * Menu item press / submenu open state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Menu.kt
 *   (DropdownMenuItem), tokens/MenuTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/menus/specs
 * Deviations: web submenu via nested `k3-menu-item` slot (Compose nested
 *   DropdownMenu); divider/gap separators are K3ui markup helpers.
 */

/** Visual / interaction phase for press. */
export type MenuItemPhase = 'idle' | 'pressed';

/** Immutable model — no DOM. */
export interface MenuItemState {
  readonly phase: MenuItemPhase;
  readonly disabled: boolean;
  readonly header: boolean;
  readonly submenuOpen: boolean;
  readonly hasSubmenu: boolean;
}

/** Inputs from pointer / keyboard / API. */
export type MenuItemEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'activate' }
  | { readonly type: 'open-submenu' }
  | { readonly type: 'close-submenu' }
  | {
      readonly type: 'reconfigure';
      readonly disabled?: boolean;
      readonly header?: boolean;
      readonly submenuOpen?: boolean;
      readonly hasSubmenu?: boolean;
    };

/**
 * Whether activation is allowed (not header / disabled).
 * @param s - Current state.
 */
export function menuItemCanActivate(
  s: Pick<MenuItemState, 'disabled' | 'header'>,
): boolean {
  return !s.disabled && !s.header;
}

/**
 * Create the initial idle menu-item state.
 * @param partial - Overrides for defaults.
 */
export function createMenuItemState(
  partial: Partial<MenuItemState> = {},
): MenuItemState {
  return {
    phase: 'idle',
    disabled: false,
    header: false,
    submenuOpen: false,
    hasSubmenu: false,
    ...partial,
  };
}

/**
 * Pure transition for menu-item press / submenu.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceMenuItem(
  s: MenuItemState,
  e: MenuItemEvent,
): MenuItemState {
  switch (e.type) {
    case 'reconfigure': {
      const next: MenuItemState = {
        phase: s.phase,
        disabled: e.disabled ?? s.disabled,
        header: e.header ?? s.header,
        submenuOpen: e.submenuOpen ?? s.submenuOpen,
        hasSubmenu: e.hasSubmenu ?? s.hasSubmenu,
      };
      if (
        next.disabled === s.disabled &&
        next.header === s.header &&
        next.submenuOpen === s.submenuOpen &&
        next.hasSubmenu === s.hasSubmenu
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (!menuItemCanActivate(s) || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'activate': {
      if (!menuItemCanActivate(s)) return s;
      return s;
    }
    case 'open-submenu': {
      if (s.disabled || !s.hasSubmenu || s.submenuOpen) return s;
      return { ...s, submenuOpen: true };
    }
    case 'close-submenu': {
      if (!s.submenuOpen) return s;
      return { ...s, submenuOpen: false };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
