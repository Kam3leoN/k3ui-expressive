/**
 * Chip interaction state — filter select / assist activate / remove.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Chip.kt
 *   (FilterChip / InputChip / AssistChip / SuggestionChip),
 *   tokens/FilterChipTokens.kt · InputChipTokens.kt · AssistChipTokens.kt ·
 *   SuggestionChipTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/chips/specs
 * Deviations: status tones are a K3ui table extension; exclusive single
 *   selection is owned by `k3-chip-set` (Compose FilterChip group).
 */

/** M3 chip type (empty = assist-like default). */
export type ChipVariantKind =
  | 'assist'
  | 'filter'
  | 'input'
  | 'suggestion'
  | '';

/** Immutable model — no DOM. */
export interface ChipState {
  readonly selected: boolean;
  readonly variant: ChipVariantKind;
  readonly disabled: boolean;
  /** Status chips are non-interactive. */
  readonly status: boolean;
  readonly removable: boolean;
}

/** Inputs from activate / remove / attribute sync. */
export type ChipEvent =
  | { readonly type: 'activate' }
  | { readonly type: 'remove' }
  | {
      readonly type: 'reconfigure';
      readonly selected?: boolean;
      readonly variant?: ChipVariantKind;
      readonly disabled?: boolean;
      readonly status?: boolean;
      readonly removable?: boolean;
    };

/**
 * Whether the chip is a filter (toggleable).
 * @param s - Current state.
 */
export function chipIsFilter(s: Pick<ChipState, 'variant'>): boolean {
  return s.variant === 'filter';
}

/**
 * Whether remove control should be available.
 * @param s - Current state.
 */
export function chipShowRemove(
  s: Pick<ChipState, 'status' | 'removable' | 'variant'>,
): boolean {
  if (s.status) return false;
  return s.removable || s.variant === 'input';
}

/**
 * Whether activation is allowed.
 * @param s - Current state.
 */
export function chipCanActivate(
  s: Pick<ChipState, 'disabled' | 'status'>,
): boolean {
  return !s.disabled && !s.status;
}

/**
 * Create the initial unselected assist-like state.
 * @param partial - Overrides for defaults.
 */
export function createChipState(partial: Partial<ChipState> = {}): ChipState {
  return {
    selected: false,
    variant: '',
    disabled: false,
    status: false,
    removable: false,
    ...partial,
  };
}

/**
 * Pure transition for chip activate / remove / reconfigure.
 * Remove returns the same selection model (host emits + DOM removal).
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceChip(s: ChipState, e: ChipEvent): ChipState {
  switch (e.type) {
    case 'reconfigure': {
      const next: ChipState = {
        selected: e.selected ?? s.selected,
        variant: e.variant ?? s.variant,
        disabled: e.disabled ?? s.disabled,
        status: e.status ?? s.status,
        removable: e.removable ?? s.removable,
      };
      if (
        next.selected === s.selected &&
        next.variant === s.variant &&
        next.disabled === s.disabled &&
        next.status === s.status &&
        next.removable === s.removable
      ) {
        return s;
      }
      return next;
    }
    case 'activate': {
      if (!chipCanActivate(s)) return s;
      if (!chipIsFilter(s)) return s;
      return { ...s, selected: !s.selected };
    }
    case 'remove': {
      if (!chipCanActivate(s) || !chipShowRemove(s)) return s;
      return s;
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
