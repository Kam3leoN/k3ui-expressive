/**
 * Carousel focal index state (Compose `CarouselState`).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — carousel/Carousel.kt
 *   · carousel/CarouselState.kt (currentItem, itemCount)
 * @see https://m3.material.io/components/carousel/overview
 * Deviations: no Compose `*CarouselTokens` object — geometry lives in
 *   `carousel.specs.ts` / `carousel.keylines.ts` (M3 keyline layouts). Web
 *   `mode="loop"` + indicator morph are K3ui extensions on the same state.
 */

/** Immutable model — no DOM. */
export interface CarouselState {
  /** Focal item index (0-based). */
  readonly index: number;
  /** Total item count. */
  readonly count: number;
  readonly loop: boolean;
  readonly disabled: boolean;
}

/** Inputs from controls / keyboard / settle. */
export type CarouselEvent =
  | { readonly type: 'go-to'; readonly index: number }
  | { readonly type: 'next' }
  | { readonly type: 'prev' }
  | {
      readonly type: 'reconfigure';
      readonly index?: number;
      readonly count?: number;
      readonly loop?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Clamp an index into `[0, count)` (empty → 0).
 * @param index - Raw index.
 * @param count - Item count.
 */
export function carouselClampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  return Math.min(count - 1, Math.max(0, Math.trunc(index)));
}

/**
 * Advance index by delta with optional wrap.
 * @param s - Current state.
 * @param delta - Steps (+1 / −1).
 */
export function carouselStepIndex(
  s: Pick<CarouselState, 'index' | 'count' | 'loop'>,
  delta: number,
): number {
  if (s.count <= 0) return 0;
  if (s.loop) {
    const next = (((s.index + delta) % s.count) + s.count) % s.count;
    return next;
  }
  return carouselClampIndex(s.index + delta, s.count);
}

/**
 * Whether navigation is allowed.
 * @param s - Current state.
 */
export function carouselCanNavigate(
  s: Pick<CarouselState, 'disabled' | 'count'>,
): boolean {
  return !s.disabled && s.count > 0;
}

/**
 * Create the initial carousel state at index 0.
 * @param partial - Overrides for defaults.
 */
export function createCarouselState(
  partial: Partial<CarouselState> = {},
): CarouselState {
  const count = partial.count ?? 0;
  const index = carouselClampIndex(partial.index ?? 0, count);
  return {
    index,
    count,
    loop: partial.loop ?? false,
    disabled: partial.disabled ?? false,
  };
}

/**
 * Pure transition for carousel focal index.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceCarousel(
  s: CarouselState,
  e: CarouselEvent,
): CarouselState {
  switch (e.type) {
    case 'reconfigure': {
      const count = e.count ?? s.count;
      const next: CarouselState = {
        index: carouselClampIndex(e.index ?? s.index, count),
        count,
        loop: e.loop ?? s.loop,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.index === s.index &&
        next.count === s.count &&
        next.loop === s.loop &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'go-to': {
      if (!carouselCanNavigate(s)) return s;
      let index: number;
      if (s.loop && s.count > 0) {
        const raw = Math.trunc(e.index);
        index = ((raw % s.count) + s.count) % s.count;
      } else {
        index = carouselClampIndex(e.index, s.count);
      }
      if (index === s.index) return s;
      return { ...s, index };
    }
    case 'next': {
      if (!carouselCanNavigate(s)) return s;
      const index = carouselStepIndex(s, 1);
      if (index === s.index) return s;
      return { ...s, index };
    }
    case 'prev': {
      if (!carouselCanNavigate(s)) return s;
      const index = carouselStepIndex(s, -1);
      if (index === s.index) return s;
      return { ...s, index };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
