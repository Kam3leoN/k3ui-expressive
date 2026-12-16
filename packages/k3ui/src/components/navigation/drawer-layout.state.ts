/**
 * Drawer layout open/mode state — adaptive side · push · over · auto.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (ModalNavigationDrawer / PermanentNavigationDrawer / DismissibleDrawer)
 *   + adaptive window classes (compact &lt;600 · medium 600–904 · expanded ≥905)
 * @see https://m3.material.io/components/navigation-drawer/overview
 * Deviations: Compose splits Permanent / Modal / Dismissible into separate
 *   composables; web `k3-drawer-layout` unifies start/end with `mode` auto
 *   mapping window class → side|push|over. No dedicated Compose token object.
 */

/** Declared mode (includes auto). */
export type DrawerLayoutModeState = 'side' | 'push' | 'over' | 'auto';

/** Resolved mode after auto. */
export type DrawerLayoutResolvedModeState = 'side' | 'push' | 'over';

/** M3 window class used for auto mode. */
export type DrawerLayoutWindowClassState = 'compact' | 'medium' | 'expanded';

/** Immutable model — no DOM. */
export interface DrawerLayoutState {
  readonly mode: DrawerLayoutModeState;
  readonly windowClass: DrawerLayoutWindowClassState;
  readonly startOpened: boolean;
  readonly endOpened: boolean;
  readonly startMode: DrawerLayoutModeState | '';
  readonly endMode: DrawerLayoutModeState | '';
}

/** Inputs from API / media / reconfigure. */
export type DrawerLayoutEvent =
  | { readonly type: 'open'; readonly side: 'start' | 'end' }
  | { readonly type: 'close'; readonly side: 'start' | 'end' }
  | { readonly type: 'toggle'; readonly side: 'start' | 'end' }
  | { readonly type: 'set-window-class'; readonly windowClass: DrawerLayoutWindowClassState }
  | {
      readonly type: 'reconfigure';
      readonly mode?: DrawerLayoutModeState;
      readonly windowClass?: DrawerLayoutWindowClassState;
      readonly startOpened?: boolean;
      readonly endOpened?: boolean;
      readonly startMode?: DrawerLayoutModeState | '';
      readonly endMode?: DrawerLayoutModeState | '';
    };

/**
 * Map window class to resolved drawer mode (Compose adaptive guidance).
 * @param wc - Window class.
 */
export function drawerLayoutAutoMode(
  wc: DrawerLayoutWindowClassState,
): DrawerLayoutResolvedModeState {
  if (wc === 'expanded') return 'side';
  if (wc === 'medium') return 'push';
  return 'over';
}

/**
 * Resolve a side's mode (per-side override or default).
 * @param s - Current state.
 * @param side - Which drawer.
 */
export function drawerLayoutResolvedMode(
  s: DrawerLayoutState,
  side: 'start' | 'end',
): DrawerLayoutResolvedModeState {
  const override = side === 'start' ? s.startMode : s.endMode;
  const declared = override || s.mode;
  if (declared === 'auto') {
    return drawerLayoutAutoMode(s.windowClass);
  }
  return declared;
}

/**
 * Create the initial drawer-layout state.
 * @param partial - Overrides for defaults.
 */
export function createDrawerLayoutState(
  partial: Partial<DrawerLayoutState> = {},
): DrawerLayoutState {
  return {
    mode: 'auto',
    windowClass: 'compact',
    startOpened: false,
    endOpened: false,
    startMode: '',
    endMode: '',
    ...partial,
  };
}

/**
 * Pure transition for drawer-layout open flags + window class.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceDrawerLayout(
  s: DrawerLayoutState,
  e: DrawerLayoutEvent,
): DrawerLayoutState {
  switch (e.type) {
    case 'reconfigure': {
      const next: DrawerLayoutState = {
        mode: e.mode ?? s.mode,
        windowClass: e.windowClass ?? s.windowClass,
        startOpened: e.startOpened ?? s.startOpened,
        endOpened: e.endOpened ?? s.endOpened,
        startMode: e.startMode ?? s.startMode,
        endMode: e.endMode ?? s.endMode,
      };
      if (
        next.mode === s.mode &&
        next.windowClass === s.windowClass &&
        next.startOpened === s.startOpened &&
        next.endOpened === s.endOpened &&
        next.startMode === s.startMode &&
        next.endMode === s.endMode
      ) {
        return s;
      }
      return next;
    }
    case 'set-window-class': {
      if (e.windowClass === s.windowClass) return s;
      return { ...s, windowClass: e.windowClass };
    }
    case 'open': {
      if (e.side === 'start') {
        if (s.startOpened) return s;
        return { ...s, startOpened: true };
      }
      if (s.endOpened) return s;
      return { ...s, endOpened: true };
    }
    case 'close': {
      if (e.side === 'start') {
        if (!s.startOpened) return s;
        return { ...s, startOpened: false };
      }
      if (!s.endOpened) return s;
      return { ...s, endOpened: false };
    }
    case 'toggle': {
      if (e.side === 'start') {
        return { ...s, startOpened: !s.startOpened };
      }
      return { ...s, endOpened: !s.endOpened };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
