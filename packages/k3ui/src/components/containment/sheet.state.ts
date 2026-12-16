/**
 * Sheet value state — Compose `SheetState` / `SheetValue`.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — BottomSheet.kt
 *   · ModalBottomSheet.kt (SheetState, SheetValue Hidden / PartiallyExpanded /
 *   Expanded), tokens/SheetBottomTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/bottom-sheets/overview
 * @see https://m3.material.io/components/side-sheets/overview
 * Deviations: web `placement` bottom|side unifies bottom + side sheets;
 *   `CornerExtraLargeTop` maps to CSS top radii via
 *   `--k3-sys-shape-corner-extra-large` (no dedicated `*-top` K3ui token).
 *   Side sheets use hidden ↔ expanded only (no partial).
 */

/** Compose `SheetValue` as web vocabulary. */
export type SheetValueState = 'hidden' | 'partially-expanded' | 'expanded';

/** Bottom vs side chrome. */
export type SheetPlacementState = 'bottom' | 'side';

/** Immutable model — no DOM. */
export interface SheetState {
  readonly value: SheetValueState;
  /** Target while animating between anchors. */
  readonly target: SheetValueState;
  readonly placement: SheetPlacementState;
  readonly modal: boolean;
  readonly skipPartiallyExpanded: boolean;
  readonly skipHiddenState: boolean;
  readonly disabled: boolean;
}

/** Inputs from show/hide / drag settle / reconfigure. */
export type SheetEvent =
  | { readonly type: 'request-value'; readonly value: SheetValueState }
  | { readonly type: 'dismiss' }
  | { readonly type: 'settle'; readonly value: SheetValueState }
  | {
      readonly type: 'reconfigure';
      readonly value?: SheetValueState;
      readonly target?: SheetValueState;
      readonly placement?: SheetPlacementState;
      readonly modal?: boolean;
      readonly skipPartiallyExpanded?: boolean;
      readonly skipHiddenState?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Whether the sheet is visible (not hidden).
 * @param s - Current state.
 */
export function sheetIsOpen(s: Pick<SheetState, 'value'>): boolean {
  return s.value !== 'hidden';
}

/**
 * Default open value for `show()` (expanded when partial skipped).
 * @param s - Current state.
 */
export function sheetDefaultOpenValue(
  s: Pick<SheetState, 'placement' | 'skipPartiallyExpanded'>,
): SheetValueState {
  if (s.placement === 'side' || s.skipPartiallyExpanded) return 'expanded';
  return 'partially-expanded';
}

/**
 * Clamp a requested value to allowed anchors for placement / skip flags.
 * @param s - Current state (placement + skip flags).
 * @param value - Requested anchor.
 */
export function sheetClampValue(
  s: Pick<
    SheetState,
    'placement' | 'skipPartiallyExpanded' | 'skipHiddenState'
  >,
  value: SheetValueState,
): SheetValueState {
  if (s.placement === 'side') {
    return value === 'hidden' ? 'hidden' : 'expanded';
  }
  if (value === 'partially-expanded' && s.skipPartiallyExpanded) {
    return 'expanded';
  }
  if (value === 'hidden' && s.skipHiddenState) {
    return s.skipPartiallyExpanded ? 'expanded' : 'partially-expanded';
  }
  return value;
}

/**
 * Create the initial hidden sheet state.
 * @param partial - Overrides for defaults.
 */
export function createSheetState(partial: Partial<SheetState> = {}): SheetState {
  const value = partial.value ?? 'hidden';
  return {
    value,
    target: partial.target ?? value,
    placement: partial.placement ?? 'bottom',
    modal: partial.modal ?? true,
    skipPartiallyExpanded: partial.skipPartiallyExpanded ?? false,
    skipHiddenState: partial.skipHiddenState ?? false,
    disabled: partial.disabled ?? false,
  };
}

/**
 * Pure transition for sheet anchors.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSheet(s: SheetState, e: SheetEvent): SheetState {
  switch (e.type) {
    case 'reconfigure': {
      const value = e.value ?? s.value;
      const next: SheetState = {
        value,
        target: e.target ?? value,
        placement: e.placement ?? s.placement,
        modal: e.modal ?? s.modal,
        skipPartiallyExpanded:
          e.skipPartiallyExpanded ?? s.skipPartiallyExpanded,
        skipHiddenState: e.skipHiddenState ?? s.skipHiddenState,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.value === s.value &&
        next.target === s.target &&
        next.placement === s.placement &&
        next.modal === s.modal &&
        next.skipPartiallyExpanded === s.skipPartiallyExpanded &&
        next.skipHiddenState === s.skipHiddenState &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'request-value': {
      if (s.disabled) return s;
      const clamped = sheetClampValue(s, e.value);
      if (s.target === clamped) return s;
      return { ...s, target: clamped };
    }
    case 'dismiss': {
      if (s.disabled) return s;
      const hidden = sheetClampValue(s, 'hidden');
      if (s.target === hidden) return s;
      return { ...s, target: hidden };
    }
    case 'settle': {
      const clamped = sheetClampValue(s, e.value);
      if (s.value === clamped && s.target === clamped) return s;
      return { ...s, value: clamped, target: clamped };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
