import { property } from 'lit/decorators.js';
import type { PropertyValues } from 'lit';
import { K3Sheet, type SheetPlacement, type SheetSide } from '../containment/sheet.js';
import {
  createNavDrawerState,
  reduceNavDrawer,
  type NavDrawerEvent,
  type NavDrawerState,
} from './nav-drawer.state.js';

/**
 * @deprecated M3 Expressive — drawers are gone; use
 * '<k3-sheet placement="side" side="start">' instead.
 *
 * Thin alias: same surface + open/close motion as a start side sheet.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (DrawerState, DrawerValue), tokens/NavigationDrawerTokens.kt (VERSION 41.1.19)
 */
export class K3NavDrawer extends K3Sheet {
  /** Forced to side sheet . */
  @property({ reflect: true }) override placement: SheetPlacement = 'side';
  /** Slide in from inline-start (RTL-aware). */
  @property({ reflect: true }) override side: SheetSide = 'start';

  /**
   * Legacy API — 'standard' → non-modal sheet; 'modal' → scrim.
   * Prefer the 'modal' boolean on 'k3-sheet'.
   */
  @property({ reflect: true }) mode: 'modal' | 'standard' = 'modal';

  private drawerModel: NavDrawerState = createNavDrawerState({
    variant: 'modal',
  });

  /**
   * Applies one legacy drawer open/close transition.
   * @param e - Event for the reducer.
   */
  applyNavDrawerEvent(e: NavDrawerEvent): NavDrawerState {
    this.drawerModel = reduceNavDrawer(this.drawerModel, e);
    return this.drawerModel;
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('mode')) {
      this.modal = this.mode === 'modal';
      this.applyNavDrawerEvent({
        type: 'reconfigure',
        variant: this.mode === 'modal' ? 'modal' : 'standard',
      });
    }
    /* Keep legacy tag locked to start-side sheet */
    this.placement = 'side';
    this.side = 'start';
  }
}
export default K3NavDrawer;

if (!customElements.get('k3-nav-drawer')) {
  customElements.define('k3-nav-drawer', K3NavDrawer);
}
