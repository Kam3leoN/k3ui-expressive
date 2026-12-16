/**
 * Bottom app bar surface state — container elevation / FAB dock affinity.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — AppBar.kt (BottomAppBar),
 *   tokens/BottomAppBarTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/bottom-app-bar/overview
 * Deviations: M3 no longer recommends bottom app bar; `k3-bottom-app-bar` is a
 *   thin alias of `k3-footer-bar`. Reducer keeps Compose open/scrolled flags
 *   for token wiring without changing the deprecated public API.
 */

/** Immutable model — no DOM. */
export interface BottomAppBarState {
  /** Content scrolled under the bar (color / elevation cue). */
  readonly scrolledUnder: boolean;
  readonly disabled: boolean;
}

/** Inputs from scroll / reconfigure. */
export type BottomAppBarEvent =
  | { readonly type: 'set-scrolled-under'; readonly scrolledUnder: boolean }
  | {
      readonly type: 'reconfigure';
      readonly scrolledUnder?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Create the initial bottom-app-bar state.
 * @param partial - Overrides for defaults.
 */
export function createBottomAppBarState(
  partial: Partial<BottomAppBarState> = {},
): BottomAppBarState {
  return {
    scrolledUnder: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for bottom-app-bar scrolled-under flag.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceBottomAppBar(
  s: BottomAppBarState,
  e: BottomAppBarEvent,
): BottomAppBarState {
  switch (e.type) {
    case 'reconfigure': {
      const next: BottomAppBarState = {
        scrolledUnder: e.scrolledUnder ?? s.scrolledUnder,
        disabled: e.disabled ?? s.disabled,
      };
      if (next.scrolledUnder === s.scrolledUnder && next.disabled === s.disabled) {
        return s;
      }
      return next;
    }
    case 'set-scrolled-under': {
      if (s.disabled || e.scrolledUnder === s.scrolledUnder) return s;
      return { ...s, scrolledUnder: e.scrolledUnder };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
