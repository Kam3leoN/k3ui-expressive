/**
 * FAB interaction state — press + show/hide visibility phase.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — FloatingActionButton.kt
 *   (FloatingActionButtonElevation, InteractionSource), tokens/FabBaselineTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/floating-action-button/overview
 * Deviations: visibility show/hide is CSS scale+fade (`fab-visibility`), not
 *   Compose `AnimatedVisibility`; `round` is a FAB-menu morph affordance
 *   (soft → circle) not in baseline Compose FAB.
 */

/** Press phase. */
export type FabPhase = 'idle' | 'pressed';

/** Visibility phase (after show / hide animation completes). */
export type FabVisibility = 'shown' | 'hidden';

/** Immutable model — no DOM. */
export interface FabState {
  readonly phase: FabPhase;
  readonly visibility: FabVisibility;
  readonly disabled: boolean;
  readonly round: boolean;
}

/** Inputs from pointer / API show·hide. */
export type FabEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'show' }
  | { readonly type: 'hide' }
  | {
      readonly type: 'reconfigure';
      readonly disabled?: boolean;
      readonly round?: boolean;
    };

/**
 * Create the initial shown idle state.
 * @param partial - Overrides for defaults.
 */
export function createFabState(partial: Partial<FabState> = {}): FabState {
  return {
    phase: 'idle',
    visibility: 'shown',
    disabled: false,
    round: false,
    ...partial,
  };
}

/**
 * Pure transition for FAB press / visibility.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceFab(s: FabState, e: FabEvent): FabState {
  switch (e.type) {
    case 'reconfigure': {
      const next: FabState = {
        ...s,
        disabled: e.disabled ?? s.disabled,
        round: e.round ?? s.round,
      };
      if (next.disabled === s.disabled && next.round === s.round) return s;
      return next;
    }
    case 'press-start': {
      if (s.disabled || s.visibility === 'hidden' || s.phase === 'pressed') {
        return s;
      }
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'show': {
      if (s.visibility === 'shown') return s;
      return { ...s, visibility: 'shown', phase: 'idle' };
    }
    case 'hide': {
      if (s.visibility === 'hidden') return s;
      return { ...s, visibility: 'hidden', phase: 'idle' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
