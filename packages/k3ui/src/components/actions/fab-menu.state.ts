/**
 * FAB menu open/close phase machine.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — FloatingActionButtonMenu.kt
 *   (FloatingActionButtonMenu, FloatingActionButtonMenuItem),
 *   tokens/FabMenuBaselineTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/fab-menu/overview
 * Deviations: collision flip + stagger timing live in `fab-menu.specs.ts`;
 *   this reducer owns only the phase transitions. Presentation `menu` uses
 *   nested `k3-menu` (web desktop path) instead of Compose popup.
 */

/** Open/close phase (matches existing `FabMenuPhase`). */
export type FabMenuPhase = 'closed' | 'opening' | 'open' | 'closing';

/** Immutable model — no DOM. */
export interface FabMenuState {
  readonly phase: FabMenuPhase;
  readonly disabled: boolean;
}

/** Inputs from API / motion completion. */
export type FabMenuEvent =
  | { readonly type: 'request-open' }
  | { readonly type: 'open-complete' }
  | { readonly type: 'request-close' }
  | { readonly type: 'close-complete' }
  | { readonly type: 'reconfigure'; readonly disabled?: boolean };

/**
 * Create initial closed state.
 * @param partial - Overrides.
 */
export function createFabMenuState(
  partial: Partial<FabMenuState> = {},
): FabMenuState {
  return {
    phase: 'closed',
    disabled: false,
    ...partial,
  };
}

/**
 * Whether the menu surface is considered open for a11y / exclusive-open.
 * @param phase - Current phase.
 */
export function fabMenuIsOpen(phase: FabMenuPhase): boolean {
  return phase !== 'closed';
}

/**
 * Whether the trigger shows the close affordance (expanded).
 * @param phase - Current phase.
 */
export function fabMenuTriggerExpanded(phase: FabMenuPhase): boolean {
  return phase === 'open' || phase === 'opening';
}

/**
 * Pure phase transition for FAB menu.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceFabMenu(s: FabMenuState, e: FabMenuEvent): FabMenuState {
  switch (e.type) {
    case 'reconfigure': {
      const disabled = e.disabled ?? s.disabled;
      if (disabled === s.disabled) return s;
      return { ...s, disabled };
    }
    case 'request-open': {
      if (s.disabled) return s;
      if (s.phase === 'open' || s.phase === 'opening') return s;
      return { ...s, phase: 'opening' };
    }
    case 'open-complete': {
      if (s.phase !== 'opening') return s;
      return { ...s, phase: 'open' };
    }
    case 'request-close': {
      if (s.phase === 'closed' || s.phase === 'closing') return s;
      return { ...s, phase: 'closing' };
    }
    case 'close-complete': {
      if (s.phase !== 'closing') return s;
      return { ...s, phase: 'closed' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
