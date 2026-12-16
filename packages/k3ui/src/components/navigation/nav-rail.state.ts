/**
 * Navigation rail expand/collapse + destination selection.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationRail.kt ·
 *   WideNavigationRailState.kt (WideNavigationRailValue Expanded/Collapsed),
 *   tokens/NavigationRailCollapsedTokens.kt · NavigationRailExpandedTokens.kt ·
 *   NavigationRailColorTokens.kt · NavigationRail*ItemTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-rail/overview
 * Deviations: web `layout` modal/standard/xr and FAB placement are K3ui /
 *   XR chrome; Compose wide rail uses anchored draggable for expand — web
 *   uses CSS width spring (`data-collapsing`).
 */

/** Wide rail value (Compose `WideNavigationRailValue`). */
export type NavRailWidth = 'collapsed' | 'expanded';

/** Immutable model — no DOM. */
export interface NavRailState {
  readonly width: NavRailWidth;
  /** True while width spring is in flight. */
  readonly animating: boolean;
  readonly active: number;
  readonly count: number;
  readonly collapsible: boolean;
  readonly disabled: boolean;
}

/** Inputs from toggle / destination / reconfigure. */
export type NavRailEvent =
  | { readonly type: 'expand' }
  | { readonly type: 'collapse' }
  | { readonly type: 'toggle' }
  | { readonly type: 'animation-complete' }
  | { readonly type: 'select'; readonly index: number }
  | {
      readonly type: 'reconfigure';
      readonly width?: NavRailWidth;
      readonly active?: number;
      readonly count?: number;
      readonly collapsible?: boolean;
      readonly disabled?: boolean;
      readonly animating?: boolean;
    };

/**
 * Clamp destination index into `[0, count)`.
 * @param index - Candidate.
 * @param count - Destination count.
 */
export function clampNavRailIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, index));
}

/**
 * Whether the rail is visually expanded.
 * @param s - Current state.
 */
export function navRailIsExpanded(s: Pick<NavRailState, 'width'>): boolean {
  return s.width === 'expanded';
}

/**
 * Create the initial collapsed idle state.
 * @param partial - Overrides for defaults.
 */
export function createNavRailState(partial: Partial<NavRailState> = {}): NavRailState {
  const count = partial.count ?? 0;
  return {
    width: partial.width ?? 'collapsed',
    animating: partial.animating ?? false,
    active: clampNavRailIndex(partial.active ?? 0, count),
    count,
    collapsible: partial.collapsible ?? false,
    disabled: partial.disabled ?? false,
  };
}

/**
 * Pure transition for rail width + selection.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceNavRail(s: NavRailState, e: NavRailEvent): NavRailState {
  switch (e.type) {
    case 'reconfigure': {
      const count = e.count ?? s.count;
      const next: NavRailState = {
        width: e.width ?? s.width,
        animating: e.animating ?? s.animating,
        active: clampNavRailIndex(e.active ?? s.active, count),
        count,
        collapsible: e.collapsible ?? s.collapsible,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.width === s.width &&
        next.animating === s.animating &&
        next.active === s.active &&
        next.count === s.count &&
        next.collapsible === s.collapsible &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'expand': {
      if (s.disabled || s.width === 'expanded') return s;
      return { ...s, width: 'expanded', animating: true };
    }
    case 'collapse': {
      if (s.disabled || s.width === 'collapsed') return s;
      return { ...s, width: 'collapsed', animating: true };
    }
    case 'toggle': {
      if (s.disabled || !s.collapsible) return s;
      return {
        ...s,
        width: s.width === 'expanded' ? 'collapsed' : 'expanded',
        animating: true,
      };
    }
    case 'animation-complete': {
      if (!s.animating) return s;
      return { ...s, animating: false };
    }
    case 'select': {
      if (s.disabled) return s;
      const active = clampNavRailIndex(e.index, s.count);
      if (active === s.active) return s;
      return { ...s, active };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
