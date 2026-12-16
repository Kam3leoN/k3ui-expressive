/**
 * Search bar interaction state — focus, value, suggestions panel.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — SearchBar.kt
 *   (expanded / input), tokens/SearchBarTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/search/specs
 * Deviations: suggestions panel is a slotted web panel (Compose SearchBar
 *   uses DockedSearchBar / expanded content); clearable is a K3ui affordance.
 */

/** Immutable model — no DOM. */
export interface SearchState {
  readonly focused: boolean;
  readonly suggestionsOpen: boolean;
  readonly value: string;
  readonly disabled: boolean;
  readonly clearable: boolean;
  readonly hasSuggestions: boolean;
}

/** Inputs from focus / input / clear / suggestions. */
export type SearchEvent =
  | { readonly type: 'focus' }
  | { readonly type: 'blur' }
  | { readonly type: 'input'; readonly value: string }
  | { readonly type: 'clear' }
  | { readonly type: 'open-suggestions' }
  | { readonly type: 'close-suggestions' }
  | {
      readonly type: 'reconfigure';
      readonly value?: string;
      readonly disabled?: boolean;
      readonly clearable?: boolean;
      readonly hasSuggestions?: boolean;
      readonly focused?: boolean;
      readonly suggestionsOpen?: boolean;
    };

/**
 * Whether the clear control is shown.
 * @param s - Current state.
 */
export function searchShowClear(s: SearchState): boolean {
  return s.clearable && !!s.value && !s.disabled;
}

/**
 * Whether suggestions may open.
 * @param s - Current state.
 */
export function searchCanOpenSuggestions(s: SearchState): boolean {
  return s.hasSuggestions && !s.disabled;
}

/**
 * Create the initial idle empty state.
 * @param partial - Overrides for defaults.
 */
export function createSearchState(
  partial: Partial<SearchState> = {},
): SearchState {
  return {
    focused: false,
    suggestionsOpen: false,
    value: '',
    disabled: false,
    clearable: true,
    hasSuggestions: false,
    ...partial,
  };
}

/**
 * Pure transition for search focus / suggestions / value.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSearch(s: SearchState, e: SearchEvent): SearchState {
  switch (e.type) {
    case 'reconfigure': {
      let next: SearchState = {
        focused: e.focused ?? s.focused,
        suggestionsOpen: e.suggestionsOpen ?? s.suggestionsOpen,
        value: e.value ?? s.value,
        disabled: e.disabled ?? s.disabled,
        clearable: e.clearable ?? s.clearable,
        hasSuggestions: e.hasSuggestions ?? s.hasSuggestions,
      };
      if (!next.hasSuggestions && next.suggestionsOpen) {
        next = { ...next, suggestionsOpen: false };
      }
      return next;
    }
    case 'focus': {
      if (s.disabled) return s;
      const suggestionsOpen =
        searchCanOpenSuggestions(s) && !!s.value.trim()
          ? true
          : s.suggestionsOpen;
      return { ...s, focused: true, suggestionsOpen };
    }
    case 'blur': {
      /* Suggestions stay open until close-suggestions (host delays for click). */
      if (!s.focused) return s;
      return { ...s, focused: false };
    }
    case 'input': {
      if (s.disabled) return s;
      const value = e.value;
      const suggestionsOpen =
        searchCanOpenSuggestions({ ...s, value }) && !!value.trim();
      return { ...s, value, suggestionsOpen, focused: true };
    }
    case 'clear': {
      if (!searchShowClear(s)) return s;
      return { ...s, value: '', suggestionsOpen: false };
    }
    case 'open-suggestions': {
      if (!searchCanOpenSuggestions(s) || s.suggestionsOpen) return s;
      return { ...s, suggestionsOpen: true };
    }
    case 'close-suggestions': {
      if (!s.suggestionsOpen) return s;
      return { ...s, suggestionsOpen: false };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
