/**
 * Top app bar scroll + settle state (Compose `TopAppBarState` / scroll behaviors).
 *
 * Pure wrapper around `motion/app-bar-scroll` geometry — same numbers as
 * AppBar.kt pinned / enter-always / exit-until-collapsed.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — AppBar.kt
 *   (TopAppBarState, TopAppBarScrollBehavior, settleAppBar),
 *   tokens/AppBarTokens.kt · AppBarSmallTokens.kt · AppBarMediumTokens.kt ·
 *   AppBarLargeTokens.kt · AppBarMediumFlexibleTokens.kt ·
 *   AppBarLargeFlexibleTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/top-app-bar/overview
 * Deviations: two-rows flexible snap spring lives in Lit + `SpringAnimatable`;
 *   this reducer owns heightOffset / contentOffset / settle target only.
 */

import {
  appBarScrollState,
  collapsedFraction,
  isScrolledUnder,
  scrollAppBar,
  settleTarget,
  withHeight,
  type AppBarScrollBehavior,
  type AppBarScrollState,
} from '../../motion/app-bar-scroll.js';

/** Scroll behavior (web attribute vocabulary). */
export type TopAppBarScrollBehaviorState = AppBarScrollBehavior;

/** Immutable model — scroll geometry only. */
export interface TopAppBarState {
  readonly scroll: AppBarScrollState;
  readonly behavior: TopAppBarScrollBehaviorState;
  /** When true, pinned behaves like exit-until-collapsed (opt-in). */
  readonly pinnedCollapse: boolean;
}

/** Inputs from scroll listeners / size / settle. */
export type TopAppBarEvent =
  | {
      readonly type: 'scroll';
      readonly scrollTop: number;
      readonly delta: number;
    }
  | { readonly type: 'resize-height'; readonly heightPx: number }
  | { readonly type: 'settle' }
  | {
      readonly type: 'reconfigure';
      readonly behavior?: TopAppBarScrollBehaviorState;
      readonly pinnedCollapse?: boolean;
      readonly scroll?: AppBarScrollState;
    };

/**
 * Create expanded bar state over unscrolled content.
 * @param heightPx - Collapsible bar height in CSS px.
 * @param partial - Overrides.
 */
export function createTopAppBarState(
  heightPx = 64,
  partial: Partial<TopAppBarState> = {},
): TopAppBarState {
  return {
    scroll: partial.scroll ?? appBarScrollState(heightPx),
    behavior: partial.behavior ?? 'pinned',
    pinnedCollapse: partial.pinnedCollapse ?? false,
  };
}

/**
 * 0 = expanded, 1 = collapsed.
 * @param s - Current state.
 */
export function topAppBarCollapsedFraction(s: TopAppBarState): number {
  return collapsedFraction(s.scroll);
}

/**
 * Whether content has scrolled under the bar.
 * @param s - Current state.
 */
export function topAppBarIsScrolledUnder(s: TopAppBarState): boolean {
  return isScrolledUnder(s.scroll);
}

/**
 * Pure transition for top-app-bar scroll geometry.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTopAppBar(s: TopAppBarState, e: TopAppBarEvent): TopAppBarState {
  switch (e.type) {
    case 'reconfigure': {
      const next: TopAppBarState = {
        scroll: e.scroll ?? s.scroll,
        behavior: e.behavior ?? s.behavior,
        pinnedCollapse: e.pinnedCollapse ?? s.pinnedCollapse,
      };
      if (
        next.scroll === s.scroll &&
        next.behavior === s.behavior &&
        next.pinnedCollapse === s.pinnedCollapse
      ) {
        return s;
      }
      return next;
    }
    case 'scroll': {
      const scroll = scrollAppBar(s.scroll, s.behavior, e.scrollTop, e.delta, {
        pinnedCollapse: s.pinnedCollapse,
      });
      if (
        scroll.heightOffset === s.scroll.heightOffset &&
        scroll.contentOffset === s.scroll.contentOffset &&
        scroll.atStart === s.scroll.atStart &&
        scroll.heightOffsetLimit === s.scroll.heightOffsetLimit
      ) {
        return s;
      }
      return { ...s, scroll };
    }
    case 'resize-height': {
      const scroll = withHeight(s.scroll, e.heightPx);
      if (
        scroll.heightOffsetLimit === s.scroll.heightOffsetLimit &&
        scroll.heightOffset === s.scroll.heightOffset
      ) {
        return s;
      }
      return { ...s, scroll };
    }
    case 'settle': {
      const target = settleTarget(s.scroll);
      if (target === null) return s;
      const scroll = { ...s.scroll, heightOffset: target };
      return { ...s, scroll };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
