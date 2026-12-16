/**
 * Card interaction state — press + dismissible swipe.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Card.kt
 *   (Filled / Elevated / Outlined Card, CardDefaults), tokens/FilledCardTokens.kt
 *   · ElevatedCardTokens.kt · OutlinedCardTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/cards/overview
 * Deviations: web `interactive` / `dismissible` / `dragged` attributes (Compose
 *   uses Modifier.clickable / combinedClickable); tariff / media slots are
 *   K3ui extensions. Outdated Compose `disabledContainerColor` kept pending
 *   m3.material.io parity check (generator annotation).
 */

/** Visual / interaction phase for press morph. */
export type CardPhase = 'idle' | 'pressed';

/** Immutable model — no DOM, no timers. */
export interface CardState {
  readonly phase: CardPhase;
  readonly interactive: boolean;
  readonly disabled: boolean;
  readonly dismissible: boolean;
  readonly dragged: boolean;
}

/** Inputs the element translates from pointer / keyboard / API. */
export type CardEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'activate' }
  | { readonly type: 'dismiss' }
  | {
      readonly type: 'reconfigure';
      readonly interactive?: boolean;
      readonly disabled?: boolean;
      readonly dismissible?: boolean;
      readonly dragged?: boolean;
    };

/**
 * Whether activation (click / Enter / Space) is allowed.
 * @param s - Current state.
 */
export function cardCanActivate(
  s: Pick<CardState, 'interactive' | 'disabled'>,
): boolean {
  return s.interactive && !s.disabled;
}

/**
 * Whether dismiss (swipe / menu / API) is allowed.
 * @param s - Current state.
 */
export function cardCanDismiss(
  s: Pick<CardState, 'dismissible' | 'disabled'>,
): boolean {
  return s.dismissible && !s.disabled;
}

/**
 * Create the initial idle card state.
 * @param partial - Overrides for defaults.
 */
export function createCardState(partial: Partial<CardState> = {}): CardState {
  return {
    phase: 'idle',
    interactive: false,
    disabled: false,
    dismissible: false,
    dragged: false,
    ...partial,
  };
}

/**
 * Pure transition for card press / dismiss.
 * @param s - Current state.
 * @param e - Event from the element.
 * @returns Next state (same object when nothing changes).
 */
export function reduceCard(s: CardState, e: CardEvent): CardState {
  switch (e.type) {
    case 'reconfigure': {
      const next: CardState = {
        phase: s.phase,
        interactive: e.interactive ?? s.interactive,
        disabled: e.disabled ?? s.disabled,
        dismissible: e.dismissible ?? s.dismissible,
        dragged: e.dragged ?? s.dragged,
      };
      if (
        next.interactive === s.interactive &&
        next.disabled === s.disabled &&
        next.dismissible === s.dismissible &&
        next.dragged === s.dragged
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (!cardCanActivate(s) || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'activate': {
      if (!cardCanActivate(s)) return s;
      return s;
    }
    case 'dismiss': {
      if (!cardCanDismiss(s)) return s;
      return { ...s, phase: 'idle' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
