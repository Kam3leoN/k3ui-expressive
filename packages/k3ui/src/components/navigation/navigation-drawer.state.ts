/**
 * Navigation drawer open/closed state (Compose `DrawerState` / `DrawerValue`).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (DrawerState, DrawerValue Open/Closed, ModalNavigationDrawer,
 *   PermanentNavigationDrawer), tokens/NavigationDrawerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-drawer/overview
 * Deviations: web `variant` standard|modal maps Permanent vs Modal; dismiss
 *   via Escape/scrim is APG + FocusTrap (Compose back + scrim click).
 */

/** Compose `DrawerValue` as web vocabulary. */
export type NavigationDrawerValue = 'open' | 'closed';

/** Drawer chrome. */
export type NavigationDrawerVariantState = 'standard' | 'modal';

/** Immutable model — no DOM. */
export interface NavigationDrawerState {
  readonly value: NavigationDrawerValue;
  /** Target while animating open/close. */
  readonly target: NavigationDrawerValue;
  readonly variant: NavigationDrawerVariantState;
  readonly dismissible: boolean;
  /** Active destination value (web string id). */
  readonly activeValue: string;
  readonly disabled: boolean;
}

/** Inputs from show/hide / select / reconfigure. */
export type NavigationDrawerEvent =
  | { readonly type: 'request-open' }
  | { readonly type: 'request-close' }
  /** Scrim / Escape — respects `dismissible` on modal drawers. */
  | { readonly type: 'dismiss' }
  | { readonly type: 'open-complete' }
  | { readonly type: 'close-complete' }
  | { readonly type: 'select'; readonly value: string }
  | {
      readonly type: 'reconfigure';
      readonly value?: NavigationDrawerValue;
      readonly target?: NavigationDrawerValue;
      readonly variant?: NavigationDrawerVariantState;
      readonly dismissible?: boolean;
      readonly activeValue?: string;
      readonly disabled?: boolean;
    };

/**
 * Whether the drawer is fully open.
 * @param s - Current state.
 */
export function navigationDrawerIsOpen(
  s: Pick<NavigationDrawerState, 'value'>,
): boolean {
  return s.value === 'open';
}

/**
 * Whether a dismiss (scrim / Escape) is allowed.
 * @param s - Current state.
 */
export function navigationDrawerCanDismiss(
  s: Pick<NavigationDrawerState, 'variant' | 'dismissible' | 'disabled'>,
): boolean {
  return !s.disabled && s.variant === 'modal' && s.dismissible;
}

/**
 * Create the initial closed drawer state.
 * @param partial - Overrides for defaults.
 */
export function createNavigationDrawerState(
  partial: Partial<NavigationDrawerState> = {},
): NavigationDrawerState {
  const value = partial.value ?? 'closed';
  return {
    value,
    target: partial.target ?? value,
    variant: partial.variant ?? 'standard',
    dismissible: partial.dismissible ?? true,
    activeValue: partial.activeValue ?? '',
    disabled: partial.disabled ?? false,
  };
}

/**
 * Pure transition for drawer open/close + selection.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceNavigationDrawer(
  s: NavigationDrawerState,
  e: NavigationDrawerEvent,
): NavigationDrawerState {
  switch (e.type) {
    case 'reconfigure': {
      const value = e.value ?? s.value;
      const next: NavigationDrawerState = {
        value,
        target: e.target ?? value,
        variant: e.variant ?? s.variant,
        dismissible: e.dismissible ?? s.dismissible,
        activeValue: e.activeValue ?? s.activeValue,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.value === s.value &&
        next.target === s.target &&
        next.variant === s.variant &&
        next.dismissible === s.dismissible &&
        next.activeValue === s.activeValue &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'request-open': {
      if (s.disabled || s.target === 'open') return s;
      return { ...s, target: 'open' };
    }
    case 'request-close': {
      if (s.disabled || s.target === 'closed') return s;
      return { ...s, target: 'closed' };
    }
    case 'dismiss': {
      if (s.disabled || s.target === 'closed') return s;
      if (!navigationDrawerCanDismiss(s)) return s;
      return { ...s, target: 'closed' };
    }
    case 'open-complete': {
      if (s.value === 'open' && s.target === 'open') return s;
      return { ...s, value: 'open', target: 'open' };
    }
    case 'close-complete': {
      if (s.value === 'closed' && s.target === 'closed') return s;
      return { ...s, value: 'closed', target: 'closed' };
    }
    case 'select': {
      if (s.disabled) return s;
      if (e.value === s.activeValue) return s;
      return { ...s, activeValue: e.value };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
