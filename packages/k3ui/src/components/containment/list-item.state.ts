/**
 * List item selection / expand / press state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ListItem.kt
 *   (ListItem, ListItemDefaults), tokens/ListTokens.kt · ExpandedListTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/lists/specs
 * Deviations: web `expandable` / `expanded` + nested list accordion (Compose
 *   ExpandedListTokens geometry without a dedicated expand state holder);
 *   href action rows are K3ui extensions.
 */

/** Visual / interaction phase for press. */
export type ListItemPhase = 'idle' | 'pressed';

/** Immutable model — no DOM. */
export interface ListItemState {
  readonly phase: ListItemPhase;
  readonly selected: boolean;
  readonly expanded: boolean;
  readonly expandable: boolean;
  readonly disabled: boolean;
}

/** Inputs from pointer / keyboard / API. */
export type ListItemEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'activate' }
  | { readonly type: 'toggle-select' }
  | { readonly type: 'toggle-expand' }
  | { readonly type: 'set-expand'; readonly expanded: boolean }
  | {
      readonly type: 'reconfigure';
      readonly selected?: boolean;
      readonly expanded?: boolean;
      readonly expandable?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Whether press / activate is allowed.
 * @param s - Current state.
 */
export function listItemCanActivate(
  s: Pick<ListItemState, 'disabled'>,
): boolean {
  return !s.disabled;
}

/**
 * Whether expand toggle is allowed.
 * @param s - Current state.
 */
export function listItemCanExpand(
  s: Pick<ListItemState, 'expandable' | 'disabled'>,
): boolean {
  return s.expandable && !s.disabled;
}

/**
 * Create the initial idle list-item state.
 * @param partial - Overrides for defaults.
 */
export function createListItemState(
  partial: Partial<ListItemState> = {},
): ListItemState {
  return {
    phase: 'idle',
    selected: false,
    expanded: false,
    expandable: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for list-item press / select / expand.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceListItem(
  s: ListItemState,
  e: ListItemEvent,
): ListItemState {
  switch (e.type) {
    case 'reconfigure': {
      const next: ListItemState = {
        phase: s.phase,
        selected: e.selected ?? s.selected,
        expanded: e.expanded ?? s.expanded,
        expandable: e.expandable ?? s.expandable,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.selected === s.selected &&
        next.expanded === s.expanded &&
        next.expandable === s.expandable &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (!listItemCanActivate(s) || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'activate': {
      if (!listItemCanActivate(s)) return s;
      return s;
    }
    case 'toggle-select': {
      if (!listItemCanActivate(s)) return s;
      return { ...s, selected: !s.selected };
    }
    case 'toggle-expand': {
      if (!listItemCanExpand(s)) return s;
      return { ...s, expanded: !s.expanded };
    }
    case 'set-expand': {
      if (!listItemCanExpand(s) || s.expanded === e.expanded) return s;
      return { ...s, expanded: e.expanded };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
