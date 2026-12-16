/**
 * Button group selection state — single / multi / none + required.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ButtonGroup.kt
 *   (ButtonGroupDefaults, connected / standard), tokens/StandardButtonGroupSmallTokens.kt
 *   · ConnectedButtonGroupSmallTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/button-groups/guidelines
 * Deviations: press width morph (15%) lives in `button-group.press.ts` (geometry);
 *   this reducer only models selection flags for children. `segmented` variant
 *   attribute aliases to connected chrome (K3ui BC).
 */

/** Selection mode (web attribute vocabulary). */
export type ButtonGroupSelectionMode = 'none' | 'single' | 'multi';

/** Immutable selection model — one boolean per child index. */
export interface ButtonGroupState {
  readonly selection: ButtonGroupSelectionMode;
  readonly required: boolean;
  readonly disabled: boolean;
  /** Parallel to child order — selected flags. */
  readonly selected: readonly boolean[];
}

/** Inputs from slot click / reconfigure. */
export type ButtonGroupEvent =
  | { readonly type: 'select'; readonly index: number }
  | {
      readonly type: 'reconfigure';
      readonly selection?: ButtonGroupSelectionMode;
      readonly required?: boolean;
      readonly disabled?: boolean;
      readonly selected?: readonly boolean[];
    };

/**
 * Create initial group state.
 * @param count - Number of children.
 * @param partial - Overrides.
 */
export function createButtonGroupState(
  count: number,
  partial: Partial<ButtonGroupState> = {},
): ButtonGroupState {
  const n = Math.max(0, count);
  const {
    selected: selectedPartial,
    selection = 'single',
    required = false,
    disabled = false,
  } = partial;
  return {
    selection,
    required,
    disabled,
    selected:
      selectedPartial?.length === n
        ? [...selectedPartial]
        : Array.from({ length: n }, (_, i) => selectedPartial?.[i] ?? false),
  };
}

/**
 * Indices currently selected (sorted).
 * @param s - Current state.
 */
export function buttonGroupSelectedIndices(s: ButtonGroupState): number[] {
  const out: number[] = [];
  s.selected.forEach((on, i) => {
    if (on) out.push(i);
  });
  return out;
}

/**
 * Pure selection transition for a button group.
 * Mirrors existing Lit `onSlotClick` rules without DOM.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceButtonGroup(
  s: ButtonGroupState,
  e: ButtonGroupEvent,
): ButtonGroupState {
  switch (e.type) {
    case 'reconfigure': {
      const selection = e.selection ?? s.selection;
      const required = e.required ?? s.required;
      const disabled = e.disabled ?? s.disabled;
      let selected = e.selected ? [...e.selected] : [...s.selected];
      if (e.selected && e.selected.length !== s.selected.length) {
        selected = [...e.selected];
      }
      return { selection, required, disabled, selected };
    }
    case 'select': {
      if (s.disabled || s.selection === 'none') return s;
      const i = e.index;
      if (i < 0 || i >= s.selected.length) return s;

      if (s.selection === 'single') {
        const already = s.selected[i] === true;
        if (already && s.required) return s;
        const clear = already && !s.required;
        const selected = s.selected.map((_, j) => (!clear && j === i));
        return { ...s, selected };
      }

      /* multi */
      const next = !s.selected[i];
      if (
        !next &&
        s.required &&
        s.selected.filter(Boolean).length <= 1
      ) {
        return s;
      }
      const selected = s.selected.map((on, j) => (j === i ? next : on));
      return { ...s, selected };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
