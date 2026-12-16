/**
 * FAB menu item interaction state — press only (parent owns open/stagger).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — FloatingActionButtonMenu.kt
 *   (FloatingActionButtonMenuItem), tokens/FabMenuBaselineTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/fab-menu/specs
 * Deviations: colors / stagger driven by parent `k3-fab-menu`; item is a
 *   light-DOM child with `k3-click` (web), not a Compose lambda slot.
 */

/** Press phase. */
export type FabMenuItemPhase = 'idle' | 'pressed';

/** Immutable model — no DOM. */
export interface FabMenuItemState {
  readonly phase: FabMenuItemPhase;
  readonly disabled: boolean;
}

/** Inputs from pointer. */
export type FabMenuItemEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'reconfigure'; readonly disabled?: boolean };

/**
 * Create initial idle state.
 * @param partial - Overrides.
 */
export function createFabMenuItemState(
  partial: Partial<FabMenuItemState> = {},
): FabMenuItemState {
  return {
    phase: 'idle',
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for FAB menu item press.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceFabMenuItem(
  s: FabMenuItemState,
  e: FabMenuItemEvent,
): FabMenuItemState {
  switch (e.type) {
    case 'reconfigure': {
      const disabled = e.disabled ?? s.disabled;
      if (disabled === s.disabled) return s;
      return { ...s, disabled };
    }
    case 'press-start': {
      if (s.disabled || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
