/**
 * Search view (full-screen) open / query state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — SearchBar.kt /
 *   SearchView (expanded full-screen), tokens/SearchViewTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/search/specs
 * Deviations: web overlay stack + Escape (Compose predictive back /
 *   Window); embedded `k3-search` owns input details.
 */

/** Surface visibility. */
export type SearchViewPhase = 'closed' | 'open';

/** Immutable model — no DOM. */
export interface SearchViewState {
  readonly phase: SearchViewPhase;
  readonly query: string;
}

/** Inputs from show / hide / query sync. */
export type SearchViewEvent =
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | { readonly type: 'query'; readonly query: string }
  | {
      readonly type: 'reconfigure';
      readonly query?: string;
      readonly phase?: SearchViewPhase;
    };

/**
 * Create the initial closed state.
 * @param partial - Overrides for defaults.
 */
export function createSearchViewState(
  partial: Partial<SearchViewState> = {},
): SearchViewState {
  return {
    phase: 'closed',
    query: '',
    ...partial,
  };
}

/**
 * Pure transition for search-view open / query.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSearchView(
  s: SearchViewState,
  e: SearchViewEvent,
): SearchViewState {
  switch (e.type) {
    case 'reconfigure': {
      const next: SearchViewState = {
        phase: e.phase ?? s.phase,
        query: e.query ?? s.query,
      };
      if (next.phase === s.phase && next.query === s.query) return s;
      return next;
    }
    case 'open': {
      if (s.phase === 'open') return s;
      return { ...s, phase: 'open' };
    }
    case 'close': {
      if (s.phase !== 'open') return s;
      return { ...s, phase: 'closed' };
    }
    case 'query': {
      if (e.query === s.query) return s;
      return { ...s, query: e.query };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
