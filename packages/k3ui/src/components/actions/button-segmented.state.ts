/**
 * Segmented button selection state — single / multi index set.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — SegmentedButton.kt
 *   (SingleChoiceSegmentedButtonRow / MultiChoiceSegmentedButtonRow),
 *   tokens/OutlinedSegmentedButtonTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/segmented-buttons/overview
 * Deviations: segments are a JSON attribute (web); Compose builds children
 *   as composables. Check-mark affordance is a K3ui `show-check` option.
 */

import { clampSelectedIndices } from './button-segmented.specs.js';

/** Immutable selection model. */
export interface ButtonSegmentedState {
  readonly multiSelect: boolean;
  readonly segmentCount: number;
  readonly selected: readonly number[];
}

/** Inputs from segment click / external sync. */
export type ButtonSegmentedEvent =
  | { readonly type: 'toggle'; readonly index: number }
  | { readonly type: 'set'; readonly indices: readonly number[] }
  | {
      readonly type: 'reconfigure';
      readonly multiSelect?: boolean;
      readonly segmentCount?: number;
    };

/**
 * Create initial segmented state.
 * @param segmentCount - Number of segments.
 * @param partial - Overrides.
 */
export function createButtonSegmentedState(
  segmentCount: number,
  partial: Partial<ButtonSegmentedState> = {},
): ButtonSegmentedState {
  const count = Math.max(0, segmentCount);
  const raw = partial.selected ?? (count > 0 ? [0] : []);
  return {
    multiSelect: partial.multiSelect ?? false,
    segmentCount: count,
    selected: clampSelectedIndices([...raw], count),
  };
}

/**
 * Pure selection transition for segmented buttons.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceButtonSegmented(
  s: ButtonSegmentedState,
  e: ButtonSegmentedEvent,
): ButtonSegmentedState {
  switch (e.type) {
    case 'reconfigure': {
      const multiSelect = e.multiSelect ?? s.multiSelect;
      const segmentCount = Math.max(0, e.segmentCount ?? s.segmentCount);
      let selected = clampSelectedIndices([...s.selected], segmentCount);
      if (!multiSelect && selected.length > 1) {
        selected = selected.slice(0, 1);
      }
      if (
        selected.length === 0 &&
        segmentCount > 0 &&
        !multiSelect
      ) {
        selected = [0];
      }
      return { multiSelect, segmentCount, selected };
    }
    case 'set': {
      let selected = clampSelectedIndices([...e.indices], s.segmentCount);
      if (!s.multiSelect) selected = selected.slice(0, 1);
      if (
        selected.length === s.selected.length &&
        selected.every((v, i) => v === s.selected[i])
      ) {
        return s;
      }
      return { ...s, selected };
    }
    case 'toggle': {
      const index = e.index;
      if (index < 0 || index >= s.segmentCount) return s;
      if (s.multiSelect) {
        const set = new Set(s.selected);
        if (set.has(index)) set.delete(index);
        else set.add(index);
        const selected = [...set].sort((a, b) => a - b);
        return { ...s, selected };
      }
      return { ...s, selected: [index] };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
