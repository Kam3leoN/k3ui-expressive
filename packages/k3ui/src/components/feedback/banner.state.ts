/**
 * Banner open / dismiss lifecycle state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — (no Banner.kt /
 *   BannerTokens in material3; aligned to m3.material.io banners)
 * @see https://m3.material.io/components/banners/overview
 * Deviations: K3ui site/screen banner (fixed spacer + variant roles) — not a
 *   Compose Material3 component; phases mirror snackbar enter/leave without
 *   Compose token object (matrix tokens = n/a).
 */

/** Visual lifecycle phase. */
export type BannerPhase = 'idle' | 'entering' | 'open' | 'leaving';

/** Immutable model — no DOM, no timers. */
export interface BannerState {
  readonly phase: BannerPhase;
  readonly dismissible: boolean;
  readonly disabled: boolean;
}

/** Inputs from show / dismiss / animation ends. */
export type BannerEvent =
  | { readonly type: 'show' }
  | { readonly type: 'entered' }
  | { readonly type: 'dismiss' }
  /** Programmatic leave (API) — ignores dismissible. */
  | { readonly type: 'force-leave' }
  | { readonly type: 'leave-done' }
  | {
      readonly type: 'reconfigure';
      readonly dismissible?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Create the initial idle banner state.
 * @param partial - Overrides for defaults.
 */
export function createBannerState(
  partial: Partial<BannerState> = {},
): BannerState {
  return {
    phase: 'idle',
    dismissible: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Whether dismiss is allowed.
 * @param s - Current state.
 */
export function bannerCanDismiss(
  s: Pick<BannerState, 'dismissible' | 'disabled' | 'phase'>,
): boolean {
  return s.dismissible && !s.disabled && (s.phase === 'open' || s.phase === 'entering');
}

/**
 * Pure transition for banner lifecycle.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceBanner(s: BannerState, e: BannerEvent): BannerState {
  switch (e.type) {
    case 'reconfigure': {
      const next: BannerState = {
        phase: s.phase,
        dismissible: e.dismissible ?? s.dismissible,
        disabled: e.disabled ?? s.disabled,
      };
      if (next.dismissible === s.dismissible && next.disabled === s.disabled) {
        return s;
      }
      return next;
    }
    case 'show': {
      if (s.disabled || s.phase === 'entering' || s.phase === 'open') return s;
      return { ...s, phase: 'entering' };
    }
    case 'entered': {
      if (s.phase !== 'entering') return s;
      return { ...s, phase: 'open' };
    }
    case 'dismiss': {
      if (!bannerCanDismiss(s)) return s;
      return { ...s, phase: 'leaving' };
    }
    case 'force-leave': {
      if (s.phase === 'leaving' || s.phase === 'idle') return s;
      return { ...s, phase: 'leaving' };
    }
    case 'leave-done': {
      if (s.phase !== 'leaving') return s;
      return { ...s, phase: 'idle' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
