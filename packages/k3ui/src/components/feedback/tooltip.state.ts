/**
 * Tooltip visibility state — show / dismiss / persist.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Tooltip.kt
 *   (TooltipState, TooltipStateImpl), internal/BasicTooltip.kt
 *   (TooltipDuration = 1500), tokens/PlainTooltipTokens.kt ·
 *   RichTooltipTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/tooltips/overview
 * Deviations: web `variant` plain|rich maps to Plain/Rich token sets;
 *   persistent rich tips skip the 1500 ms auto-dismiss (Compose
 *   `isPersistent`); placement is owned by `tooltip-placement.ts`.
 */

/** Visibility phase. */
export type TooltipPhase = 'hidden' | 'visible';

/** Tip chrome variant. */
export type TooltipVariantState = 'plain' | 'rich';

/** Immutable model — no DOM, no timers. */
export interface TooltipState {
  readonly phase: TooltipPhase;
  readonly variant: TooltipVariantState;
  /** When true, tip stays until dismiss (rich + actions). */
  readonly persistent: boolean;
  readonly disabled: boolean;
}

/** Inputs from hover / focus / Escape / outside. */
export type TooltipEvent =
  | { readonly type: 'show' }
  | { readonly type: 'dismiss' }
  | { readonly type: 'timeout' }
  | {
      readonly type: 'reconfigure';
      readonly variant?: TooltipVariantState;
      readonly persistent?: boolean;
      readonly disabled?: boolean;
    };

/** Compose BasicTooltipDefaults.TooltipDuration — ms. */
export const TOOLTIP_DURATION_MS = 1500;

/**
 * Create the initial hidden tooltip state.
 * @param partial - Overrides for defaults.
 */
export function createTooltipState(
  partial: Partial<TooltipState> = {},
): TooltipState {
  return {
    phase: 'hidden',
    variant: 'plain',
    persistent: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Whether auto-dismiss timeout applies.
 * @param s - Current state.
 */
export function tooltipUsesTimeout(
  s: Pick<TooltipState, 'persistent' | 'phase'>,
): boolean {
  return s.phase === 'visible' && !s.persistent;
}

/**
 * Pure transition for tooltip show / dismiss.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTooltip(s: TooltipState, e: TooltipEvent): TooltipState {
  switch (e.type) {
    case 'reconfigure': {
      const next: TooltipState = {
        phase: s.phase,
        variant: e.variant ?? s.variant,
        persistent: e.persistent ?? s.persistent,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.variant === s.variant &&
        next.persistent === s.persistent &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'show': {
      if (s.disabled || s.phase === 'visible') return s;
      return { ...s, phase: 'visible' };
    }
    case 'dismiss': {
      if (s.phase !== 'visible') return s;
      return { ...s, phase: 'hidden' };
    }
    case 'timeout': {
      if (!tooltipUsesTimeout(s)) return s;
      return { ...s, phase: 'hidden' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
