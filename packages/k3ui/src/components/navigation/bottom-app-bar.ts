import { K3FooterBar } from './footer-bar.js';
import {
  createBottomAppBarState,
  reduceBottomAppBar,
  type BottomAppBarEvent,
  type BottomAppBarState,
} from './bottom-app-bar.state.js';

/**
 * @deprecated prefer 'k3-toolbar variant="docked"' for action strips,
 * or 'k3-footer-bar' for sticky form footers. Bottom app bar is not recommended.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — AppBar.kt (BottomAppBar),
 *   tokens/BottomAppBarTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/bottom-app-bar/overview
 */
export class K3BottomAppBar extends K3FooterBar {
  private model: BottomAppBarState = createBottomAppBarState();

  /**
   * Applies one bottom-app-bar state transition (scrolled-under flag).
   * @param e - Event for the reducer.
   */
  applyBottomAppBarEvent(e: BottomAppBarEvent): BottomAppBarState {
    this.model = reduceBottomAppBar(this.model, e);
    this.toggleAttribute('data-scrolled-under', this.model.scrolledUnder);
    return this.model;
  }
}
export default K3BottomAppBar;

if (!customElements.get('k3-bottom-app-bar')) {
  customElements.define('k3-bottom-app-bar', K3BottomAppBar);
}
