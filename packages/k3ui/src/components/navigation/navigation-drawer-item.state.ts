/**
 * Navigation drawer destination / section item interaction state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (NavigationDrawerItem), tokens/NavigationDrawerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-drawer/specs
 * Deviations: web supports nested expandable sections (`expanded`) and
 *   `type` divider/section beyond baseline Compose item; press phase is
 *   InteractionSource-equivalent for state layers.
 */

/** Row kind. */
export type NavigationDrawerItemKind = 'item' | 'divider' | 'section';

/** Press phase. */
export type NavigationDrawerItemPhase = 'idle' | 'pressed';

/** Immutable model — no DOM. */
export interface NavigationDrawerItemState {
  readonly phase: NavigationDrawerItemPhase;
  readonly kind: NavigationDrawerItemKind;
  readonly active: boolean;
  readonly expanded: boolean;
  readonly disabled: boolean;
  readonly selectable: boolean;
}

/** Inputs from pointer / expand / reconfigure. */
export type NavigationDrawerItemEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'activate' }
  | { readonly type: 'toggle-expand' }
  | { readonly type: 'expand' }
  | { readonly type: 'collapse' }
  | {
      readonly type: 'reconfigure';
      readonly kind?: NavigationDrawerItemKind;
      readonly active?: boolean;
      readonly expanded?: boolean;
      readonly disabled?: boolean;
      readonly selectable?: boolean;
    };

/**
 * Whether the row is an interactive destination.
 * @param s - Current state.
 */
export function navigationDrawerItemIsInteractive(
  s: Pick<NavigationDrawerItemState, 'kind' | 'disabled'>,
): boolean {
  return s.kind === 'item' && !s.disabled;
}

/**
 * Whether activate should toggle expand (section header without selectable).
 * @param s - Current state.
 */
export function navigationDrawerItemOwnsExpand(
  s: Pick<NavigationDrawerItemState, 'kind' | 'selectable'>,
): boolean {
  return s.kind === 'section' || (s.kind === 'item' && !s.selectable);
}

/**
 * Create the initial idle item state.
 * @param partial - Overrides for defaults.
 */
export function createNavigationDrawerItemState(
  partial: Partial<NavigationDrawerItemState> = {},
): NavigationDrawerItemState {
  return {
    phase: 'idle',
    kind: 'item',
    active: false,
    expanded: false,
    disabled: false,
    selectable: false,
    ...partial,
  };
}

/**
 * Pure transition for drawer item press / expand / active.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceNavigationDrawerItem(
  s: NavigationDrawerItemState,
  e: NavigationDrawerItemEvent,
): NavigationDrawerItemState {
  switch (e.type) {
    case 'reconfigure': {
      const next: NavigationDrawerItemState = {
        phase: s.phase,
        kind: e.kind ?? s.kind,
        active: e.active ?? s.active,
        expanded: e.expanded ?? s.expanded,
        disabled: e.disabled ?? s.disabled,
        selectable: e.selectable ?? s.selectable,
      };
      if (
        next.kind === s.kind &&
        next.active === s.active &&
        next.expanded === s.expanded &&
        next.disabled === s.disabled &&
        next.selectable === s.selectable
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (s.disabled || s.kind === 'divider' || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'activate': {
      if (s.disabled || s.kind === 'divider') return s;
      if (s.kind === 'section' && !s.selectable) {
        return { ...s, expanded: !s.expanded };
      }
      if (s.kind === 'item' && s.selectable) {
        return { ...s, active: true };
      }
      return s;
    }
    case 'toggle-expand': {
      if (s.disabled) return s;
      return { ...s, expanded: !s.expanded };
    }
    case 'expand': {
      if (s.disabled || s.expanded) return s;
      return { ...s, expanded: true };
    }
    case 'collapse': {
      if (s.disabled || !s.expanded) return s;
      return { ...s, expanded: false };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
