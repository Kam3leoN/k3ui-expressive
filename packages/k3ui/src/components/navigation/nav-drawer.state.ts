/**
 * Legacy `k3-nav-drawer` open/closed state — same DrawerValue model as
 * {@link reduceNavigationDrawer}; web API stays a start-side sheet alias.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (DrawerState, DrawerValue), tokens/NavigationDrawerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-drawer/overview
 * Deviations: tag is deprecated — prefer `k3-sheet placement="side"` or
 *   `k3-navigation-drawer`; reducer mirrors modal drawer dismiss rules.
 */

import {
  createNavigationDrawerState,
  navigationDrawerCanDismiss,
  navigationDrawerIsOpen,
  reduceNavigationDrawer,
  type NavigationDrawerEvent,
  type NavigationDrawerState,
  type NavigationDrawerValue,
} from './navigation-drawer.state.js';

/** @deprecated Prefer NavigationDrawerValue. */
export type NavDrawerValue = NavigationDrawerValue;

/** Alias of {@link NavigationDrawerState} for the legacy tag. */
export type NavDrawerState = NavigationDrawerState;

/** Alias of {@link NavigationDrawerEvent}. */
export type NavDrawerEvent = NavigationDrawerEvent;

export {
  createNavigationDrawerState as createNavDrawerState,
  navigationDrawerCanDismiss as navDrawerCanDismiss,
  navigationDrawerIsOpen as navDrawerIsOpen,
  reduceNavigationDrawer as reduceNavDrawer,
};
