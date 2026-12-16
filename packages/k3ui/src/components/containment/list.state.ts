/**
 * List selection mode + selected values (Compose LazyColumn + selectable).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ListItem.kt
 *   (ListItemDefaults), tokens/ListTokens.kt · ExpandedListTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/lists/overview
 * Deviations: web `selection` none|single|multiple|switch on the list host
 *   (Compose applies selectable Modifiers per row); segmented gaps + accordion
 *   expand are Material 3 Expressive / K3ui extensions.
 */

/** Selection mode mirrored from the host attribute. */
export type ListSelectionMode = 'none' | 'single' | 'multiple' | 'switch';

/** Immutable model — no DOM. */
export interface ListState {
  readonly selection: ListSelectionMode;
  readonly values: readonly string[];
  readonly accordion: boolean;
  readonly disabled: boolean;
}

/** Inputs from child activate / reconfigure. */
export type ListEvent =
  | { readonly type: 'select'; readonly value: string }
  | { readonly type: 'deselect'; readonly value: string }
  | { readonly type: 'clear' }
  | {
      readonly type: 'reconfigure';
      readonly selection?: ListSelectionMode;
      readonly values?: readonly string[];
      readonly accordion?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Whether selection changes are allowed.
 * @param s - Current state.
 */
export function listCanSelect(
  s: Pick<ListState, 'selection' | 'disabled'>,
): boolean {
  return !s.disabled && s.selection !== 'none';
}

/**
 * Create the initial empty list state.
 * @param partial - Overrides for defaults.
 */
export function createListState(partial: Partial<ListState> = {}): ListState {
  return {
    selection: 'none',
    values: [],
    accordion: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for list selection.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceList(s: ListState, e: ListEvent): ListState {
  switch (e.type) {
    case 'reconfigure': {
      const next: ListState = {
        selection: e.selection ?? s.selection,
        values: e.values ?? s.values,
        accordion: e.accordion ?? s.accordion,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.selection === s.selection &&
        next.values === s.values &&
        next.accordion === s.accordion &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'select': {
      if (!listCanSelect(s)) return s;
      if (s.selection === 'single' || s.selection === 'switch') {
        if (s.values.length === 1 && s.values[0] === e.value) return s;
        return { ...s, values: [e.value] };
      }
      if (s.values.includes(e.value)) return s;
      return { ...s, values: [...s.values, e.value] };
    }
    case 'deselect': {
      if (!listCanSelect(s)) return s;
      if (!s.values.includes(e.value)) return s;
      return { ...s, values: s.values.filter((v) => v !== e.value) };
    }
    case 'clear': {
      if (s.values.length === 0) return s;
      return { ...s, values: [] };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
