/**
 * Tabs selection state — single active index (TabRow / Primary·Secondary tabs).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Tab.kt · TabRow.kt
 *   (selectedTabIndex), tokens/PrimaryNavigationTabTokens.kt ·
 *   SecondaryNavigationTabTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/tabs/overview
 * Deviations: web `variant` includes `pill` (md3.io doc nav) not in baseline
 *   Compose TabRow; keyboard is WAI-ARIA APG (Compose has none for tabs).
 */

/** Tab chrome variant (web attribute). */
export type TabsVariantState = 'primary' | 'secondary' | 'pill';

/** Immutable model — no DOM. */
export interface TabsState {
  readonly index: number;
  readonly count: number;
  readonly variant: TabsVariantState;
  readonly disabled: boolean;
}

/** Inputs from click / keyboard / reconfigure. */
export type TabsEvent =
  | { readonly type: 'select'; readonly index: number }
  | { readonly type: 'step'; readonly delta: -1 | 1 }
  | { readonly type: 'edge'; readonly to: 'start' | 'end' }
  | {
      readonly type: 'reconfigure';
      readonly index?: number;
      readonly count?: number;
      readonly variant?: TabsVariantState;
      readonly disabled?: boolean;
    };

/**
 * Clamp an index into `[0, count)`.
 * @param index - Candidate index.
 * @param count - Tab count.
 */
export function clampTabIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, index));
}

/**
 * Create the initial tabs state.
 * @param partial - Overrides for defaults.
 */
export function createTabsState(partial: Partial<TabsState> = {}): TabsState {
  const count = partial.count ?? 2;
  const index = clampTabIndex(partial.index ?? 0, count);
  return {
    index,
    count,
    variant: partial.variant ?? 'secondary',
    disabled: partial.disabled ?? false,
  };
}

/**
 * Pure transition for tab selection.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTabs(s: TabsState, e: TabsEvent): TabsState {
  switch (e.type) {
    case 'reconfigure': {
      const count = e.count ?? s.count;
      const next: TabsState = {
        index: clampTabIndex(e.index ?? s.index, count),
        count,
        variant: e.variant ?? s.variant,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.index === s.index &&
        next.count === s.count &&
        next.variant === s.variant &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'select': {
      if (s.disabled) return s;
      const index = clampTabIndex(e.index, s.count);
      if (index === s.index) return s;
      return { ...s, index };
    }
    case 'step': {
      if (s.disabled || s.count <= 0) return s;
      const raw = s.index + e.delta;
      const index = ((raw % s.count) + s.count) % s.count;
      if (index === s.index) return s;
      return { ...s, index };
    }
    case 'edge': {
      if (s.disabled || s.count <= 0) return s;
      const index = e.to === 'start' ? 0 : s.count - 1;
      if (index === s.index) return s;
      return { ...s, index };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
