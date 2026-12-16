/**
 * Autocomplete (editable exposed dropdown) open / query / selection state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ExposedDropdownMenu.kt
 *   (Expanded / collapsed, filterable text field + menu), tokens/MenuTokens.kt ·
 *   StandardMenuTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/menus/guidelines#exposed-dropdown-menu
 * Deviations: editable query + APG combobox (Compose ExposedDropdownMenuBox is
 *   typically read-only select); multi-select chips are a K3ui extension.
 */

/** Panel visibility phase. */
export type AutocompletePhase = 'closed' | 'open';

/** Immutable model — no DOM. */
export interface AutocompleteState {
  readonly phase: AutocompletePhase;
  /** Text in the field (filter query / display label). */
  readonly query: string;
  /** Committed option value (empty when none). */
  readonly value: string;
  /** Highlighted option index in the filtered list (−1 = none). */
  readonly activeIndex: number;
  readonly disabled: boolean;
}

/** Inputs from show / hide / type / highlight / select / reconfigure. */
export type AutocompleteEvent =
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | { readonly type: 'query'; readonly query: string }
  | { readonly type: 'highlight'; readonly index: number }
  | { readonly type: 'select'; readonly value: string; readonly label: string }
  | { readonly type: 'clear' }
  | {
      readonly type: 'reconfigure';
      readonly phase?: AutocompletePhase;
      readonly query?: string;
      readonly value?: string;
      readonly activeIndex?: number;
      readonly disabled?: boolean;
    };

/**
 * Whether the suggestion panel may open.
 * @param s - Current state.
 */
export function autocompleteCanOpen(
  s: Pick<AutocompleteState, 'disabled'>,
): boolean {
  return !s.disabled;
}

/**
 * Create the initial closed empty autocomplete state.
 * @param partial - Overrides for defaults.
 */
export function createAutocompleteState(
  partial: Partial<AutocompleteState> = {},
): AutocompleteState {
  return {
    phase: 'closed',
    query: '',
    value: '',
    activeIndex: -1,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for autocomplete open / query / highlight / select.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceAutocomplete(
  s: AutocompleteState,
  e: AutocompleteEvent,
): AutocompleteState {
  switch (e.type) {
    case 'reconfigure': {
      const next: AutocompleteState = {
        phase: e.phase ?? s.phase,
        query: e.query ?? s.query,
        value: e.value ?? s.value,
        activeIndex: e.activeIndex ?? s.activeIndex,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.phase === s.phase &&
        next.query === s.query &&
        next.value === s.value &&
        next.activeIndex === s.activeIndex &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'open': {
      if (!autocompleteCanOpen(s) || s.phase === 'open') return s;
      return { ...s, phase: 'open' };
    }
    case 'close': {
      if (s.phase !== 'open' && s.activeIndex < 0) return s;
      return { ...s, phase: 'closed', activeIndex: -1 };
    }
    case 'query': {
      if (s.disabled || e.query === s.query) return s;
      return { ...s, query: e.query, activeIndex: -1 };
    }
    case 'highlight': {
      if (s.disabled || s.phase !== 'open') return s;
      if (e.index === s.activeIndex) return s;
      return { ...s, activeIndex: e.index };
    }
    case 'select': {
      if (s.disabled) return s;
      return {
        ...s,
        value: e.value,
        query: e.label,
        phase: 'closed',
        activeIndex: -1,
      };
    }
    case 'clear': {
      if (s.disabled) return s;
      if (!s.query && !s.value && s.phase === 'closed' && s.activeIndex < 0) {
        return s;
      }
      return {
        ...s,
        query: '',
        value: '',
        phase: 'closed',
        activeIndex: -1,
      };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
