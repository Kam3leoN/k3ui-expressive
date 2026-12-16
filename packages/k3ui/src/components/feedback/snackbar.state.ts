/**
 * Snackbar lifecycle state — show / dismiss / action / queue phases.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Snackbar.kt ·
 *   SnackbarHost.kt (SnackbarDuration, SnackbarResult), tokens/SnackbarTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/snackbar/overview
 * Deviations: web adds expressive mode phases (`icon` / `collapsing`) beyond
 *   Compose standard enter→visible→exit; duration tokens map to ms via the
 *   element (`short` / `long` / `indefinite`), not Compose `SnackbarDuration`
 *   enum names in the public API.
 */

/** Visual lifecycle phase (expressive + standard). */
export type SnackbarPhase =
  | 'hidden'
  | 'entering'
  | 'icon'
  | 'expanded'
  | 'collapsing'
  | 'leaving';

/** Duration token — maps to ms in the element. */
export type SnackbarDurationToken = 'short' | 'long' | 'indefinite';

/** Immutable model — no DOM, no timers. */
export interface SnackbarState {
  readonly phase: SnackbarPhase;
  readonly open: boolean;
  readonly duration: SnackbarDurationToken;
  readonly hasAction: boolean;
  readonly mode: 'expressive' | 'standard';
}

/** Inputs the element translates from show / dismiss / animation ends. */
export type SnackbarEvent =
  | { readonly type: 'show' }
  | { readonly type: 'entered' }
  | { readonly type: 'icon-ready' }
  /** Skip icon hold (stack enter-behind / standard shortcut). */
  | { readonly type: 'force-expanded' }
  | { readonly type: 'dismiss' }
  | { readonly type: 'collapse-done' }
  | { readonly type: 'leave-done' }
  | { readonly type: 'action' }
  | {
      readonly type: 'reconfigure';
      readonly duration?: SnackbarDurationToken;
      readonly hasAction?: boolean;
      readonly mode?: 'expressive' | 'standard';
    };

/**
 * Create the initial hidden snackbar state.
 * @param partial - Overrides for defaults.
 */
export function createSnackbarState(
  partial: Partial<SnackbarState> = {},
): SnackbarState {
  return {
    phase: 'hidden',
    open: false,
    duration: 'short',
    hasAction: false,
    mode: 'expressive',
    ...partial,
  };
}

/**
 * Whether the bar is visually open (any non-hidden phase).
 * @param s - Current state.
 */
export function snackbarIsVisible(s: Pick<SnackbarState, 'phase'>): boolean {
  return s.phase !== 'hidden';
}

/**
 * Pure transition for snackbar lifecycle.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceSnackbar(
  s: SnackbarState,
  e: SnackbarEvent,
): SnackbarState {
  switch (e.type) {
    case 'reconfigure': {
      const next: SnackbarState = {
        phase: s.phase,
        open: s.open,
        duration: e.duration ?? s.duration,
        hasAction: e.hasAction ?? s.hasAction,
        mode: e.mode ?? s.mode,
      };
      if (
        next.duration === s.duration &&
        next.hasAction === s.hasAction &&
        next.mode === s.mode
      ) {
        return s;
      }
      return next;
    }
    case 'show': {
      if (s.phase !== 'hidden' && s.phase !== 'leaving') {
        return { ...s, open: true, phase: 'entering' };
      }
      return { ...s, open: true, phase: 'entering' };
    }
    case 'entered': {
      if (s.phase !== 'entering') return s;
      if (s.mode === 'expressive') {
        return { ...s, phase: 'icon' };
      }
      return { ...s, phase: 'expanded' };
    }
    case 'icon-ready': {
      if (s.phase !== 'icon') return s;
      return { ...s, phase: 'expanded' };
    }
    case 'force-expanded': {
      if (s.phase === 'hidden' || s.phase === 'leaving') return s;
      if (s.phase === 'expanded') return s;
      return { ...s, open: true, phase: 'expanded' };
    }
    case 'dismiss':
    case 'action': {
      if (s.phase === 'hidden' || s.phase === 'leaving') return s;
      if (s.mode === 'expressive' && s.phase === 'expanded') {
        return { ...s, open: false, phase: 'collapsing' };
      }
      return { ...s, open: false, phase: 'leaving' };
    }
    case 'collapse-done': {
      if (s.phase !== 'collapsing') return s;
      return { ...s, phase: 'leaving' };
    }
    case 'leave-done': {
      if (s.phase !== 'leaving') return s;
      return { ...s, phase: 'hidden', open: false };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
