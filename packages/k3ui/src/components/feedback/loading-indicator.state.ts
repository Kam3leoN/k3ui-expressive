/**
 * Loading indicator state — determinate progress + indeterminate morph cycle.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — LoadingIndicator.kt
 *   (MorphIntervalMillis, GlobalRotationDurationMillis),
 *   tokens/LoadingIndicatorTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/progress-indicators/overview
 * Deviations: morph shape cycle lives in the element (Material shapes);
 *   state tracks progress / contained / paused only.
 */

/** Mode — determinate fraction vs indeterminate morph. */
export type LoadingMode = 'determinate' | 'indeterminate';

/** Immutable model — no DOM. */
export interface LoadingIndicatorState {
  readonly mode: LoadingMode;
  /** Determinate progress in `[0, 1]`. */
  readonly progress: number;
  readonly contained: boolean;
  readonly paused: boolean;
}

/** Inputs from attribute sync / pause. */
export type LoadingIndicatorEvent =
  | { readonly type: 'set-progress'; readonly progress: number }
  | { readonly type: 'pause' }
  | { readonly type: 'resume' }
  | {
      readonly type: 'reconfigure';
      readonly mode?: LoadingMode;
      readonly progress?: number;
      readonly contained?: boolean;
      readonly paused?: boolean;
    };

/**
 * Clamp progress into `[0, 1]`.
 * @param progress - Candidate.
 */
export function clampLoadingProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(1, Math.max(0, progress));
}

/**
 * Create the initial loading-indicator state.
 * @param partial - Overrides for defaults.
 */
export function createLoadingIndicatorState(
  partial: Partial<LoadingIndicatorState> = {},
): LoadingIndicatorState {
  return {
    mode: partial.mode ?? 'indeterminate',
    progress: clampLoadingProgress(partial.progress ?? 0),
    contained: partial.contained ?? false,
    paused: partial.paused ?? false,
  };
}

/**
 * Pure transition for loading indicator.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceLoadingIndicator(
  s: LoadingIndicatorState,
  e: LoadingIndicatorEvent,
): LoadingIndicatorState {
  switch (e.type) {
    case 'reconfigure': {
      const next: LoadingIndicatorState = {
        mode: e.mode ?? s.mode,
        progress: clampLoadingProgress(e.progress ?? s.progress),
        contained: e.contained ?? s.contained,
        paused: e.paused ?? s.paused,
      };
      if (
        next.mode === s.mode &&
        next.progress === s.progress &&
        next.contained === s.contained &&
        next.paused === s.paused
      ) {
        return s;
      }
      return next;
    }
    case 'set-progress': {
      const progress = clampLoadingProgress(e.progress);
      if (progress === s.progress && s.mode === 'determinate') return s;
      return { ...s, mode: 'determinate', progress };
    }
    case 'pause': {
      if (s.paused) return s;
      return { ...s, paused: true };
    }
    case 'resume': {
      if (!s.paused) return s;
      return { ...s, paused: false };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
