/**
 * Divider orientation / inset configuration (Compose HorizontalDivider /
 * VerticalDivider).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Divider.kt
 *   (HorizontalDivider, VerticalDivider, DividerDefaults),
 *   tokens/DividerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/divider/overview
 * Deviations: web middle-title labeled pattern (`label` / default slot) is a
 *   K3ui extension; Compose only exposes hairline color / thickness.
 */

/** Hairline axis. */
export type DividerOrientation = 'horizontal' | 'vertical';

/** Immutable model — no DOM. */
export interface DividerState {
  readonly orientation: DividerOrientation;
  readonly inset: boolean;
  readonly labeled: boolean;
  readonly disabled: boolean;
}

/** Inputs from attribute sync. */
export type DividerEvent =
  | {
      readonly type: 'reconfigure';
      readonly orientation?: DividerOrientation;
      readonly inset?: boolean;
      readonly labeled?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Create the initial horizontal divider state.
 * @param partial - Overrides for defaults.
 */
export function createDividerState(
  partial: Partial<DividerState> = {},
): DividerState {
  return {
    orientation: 'horizontal',
    inset: false,
    labeled: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for divider configuration.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceDivider(
  s: DividerState,
  e: DividerEvent,
): DividerState {
  if (e.type !== 'reconfigure') return s;
  const next: DividerState = {
    orientation: e.orientation ?? s.orientation,
    inset: e.inset ?? s.inset,
    labeled: e.labeled ?? s.labeled,
    disabled: e.disabled ?? s.disabled,
  };
  if (
    next.orientation === s.orientation &&
    next.inset === s.inset &&
    next.labeled === s.labeled &&
    next.disabled === s.disabled
  ) {
    return s;
  }
  return next;
}
