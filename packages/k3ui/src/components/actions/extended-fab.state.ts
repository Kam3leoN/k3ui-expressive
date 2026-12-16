/**
 * Extended FAB interaction state — press + nav-rail collapsed morph flag.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ExtendedFloatingActionButton.kt
 *   (ExtendedFloatingActionButton, expand/collapse), tokens/ExtendedFab*Tokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/extended-fab/overview
 * Deviations: rail collapse is a K3ui nav-rail morph (`data-rail-collapsed`);
 *   Compose uses `expanded: Boolean` on the composable. Visibility show/hide
 *   matches `k3-fab` CSS path, not Compose `AnimatedVisibility`.
 */

/** Press phase. */
export type ExtendedFabPhase = 'idle' | 'pressed';

/** Visibility after show / hide. */
export type ExtendedFabVisibility = 'shown' | 'hidden';

/** Immutable model — no DOM. */
export interface ExtendedFabState {
  readonly phase: ExtendedFabPhase;
  readonly visibility: ExtendedFabVisibility;
  readonly disabled: boolean;
  /** Nav-rail icon-only square (collapsed) vs pill (expanded). */
  readonly railCollapsed: boolean;
}

/** Inputs from pointer / API. */
export type ExtendedFabEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'show' }
  | { readonly type: 'hide' }
  | { readonly type: 'set-rail-collapsed'; readonly collapsed: boolean }
  | { readonly type: 'reconfigure'; readonly disabled?: boolean };

/**
 * Create the initial shown expanded state.
 * @param partial - Overrides for defaults.
 */
export function createExtendedFabState(
  partial: Partial<ExtendedFabState> = {},
): ExtendedFabState {
  return {
    phase: 'idle',
    visibility: 'shown',
    disabled: false,
    railCollapsed: false,
    ...partial,
  };
}

/**
 * Pure transition for extended FAB.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceExtendedFab(
  s: ExtendedFabState,
  e: ExtendedFabEvent,
): ExtendedFabState {
  switch (e.type) {
    case 'reconfigure': {
      const disabled = e.disabled ?? s.disabled;
      if (disabled === s.disabled) return s;
      return { ...s, disabled };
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
    case 'set-rail-collapsed': {
      if (s.railCollapsed === e.collapsed) return s;
      return { ...s, railCollapsed: e.collapsed };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
