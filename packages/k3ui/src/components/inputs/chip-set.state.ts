/**
 * Chip-set selection state — multi / single / none.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ChipGroup / FilterChip
 *   selection patterns, tokens/ChipsTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/chips/guidelines
 * Deviations: `sortable` reorder is a K3ui DnD extension; focus nav follows
 *   WAI-ARIA APG (Compose Foundation traversal).
 */

/** Selection mode for the set. */
export type ChipSetSelectionMode = 'multi' | 'single' | 'none';

/** Immutable model — selected indices into the interactive chip list. */
export interface ChipSetState {
  readonly selection: ChipSetSelectionMode;
  /** Indices of selected interactive chips (stable for reduce tests). */
  readonly selectedIndices: readonly number[];
  readonly chipCount: number;
}

/** Inputs from chip change / reconfigure. */
export type ChipSetEvent =
  | { readonly type: 'toggle'; readonly index: number }
  | {
      readonly type: 'reconfigure';
      readonly selection?: ChipSetSelectionMode;
      readonly selectedIndices?: readonly number[];
      readonly chipCount?: number;
    };

/**
 * Create the initial multi-select empty state.
 * @param partial - Overrides for defaults.
 */
export function createChipSetState(
  partial: Partial<ChipSetState> = {},
): ChipSetState {
  return {
    selection: 'multi',
    selectedIndices: [],
    chipCount: 0,
    ...partial,
  };
}

/**
 * Pure transition for chip-set selection.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceChipSet(
  s: ChipSetState,
  e: ChipSetEvent,
): ChipSetState {
  switch (e.type) {
    case 'reconfigure': {
      const next: ChipSetState = {
        selection: e.selection ?? s.selection,
        selectedIndices: e.selectedIndices ?? s.selectedIndices,
        chipCount: e.chipCount ?? s.chipCount,
      };
      return next;
    }
    case 'toggle': {
      if (s.selection === 'none') return s;
      const i = e.index;
      if (i < 0 || i >= s.chipCount) return s;
      if (s.selection === 'single') {
        /* Single: always keep one selected (clicking selected stays on). */
        return { ...s, selectedIndices: [i] };
      }
      const has = s.selectedIndices.includes(i);
      const selectedIndices = has
        ? s.selectedIndices.filter((x) => x !== i)
        : [...s.selectedIndices, i].sort((a, b) => a - b);
      return { ...s, selectedIndices };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
