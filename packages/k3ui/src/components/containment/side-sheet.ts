import { K3Sheet } from './sheet.js';
import {
  createSideSheetState,
  reduceSideSheet,
  type SideSheetEvent,
  type SideSheetState,
} from './side-sheet.state.js';

/**
 * @deprecated Prefer 'k3-sheet placement="side"'.
 *
 * Thin alias of {@link K3Sheet} locked to side placement.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — SheetState (side sheets)
 *   + SheetBottomTokens roles, tokens/SheetBottomTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/side-sheets/overview
 * Deviations: prefer `k3-sheet`; state via `side-sheet.state.ts` → sheet.
 */
export class K3SideSheet extends K3Sheet {
  private sideModel: SideSheetState = createSideSheetState({
    placement: 'side',
  });

  /**
   * Applies one side-sheet transition (placement locked).
   * @param e - Event for the reducer.
   */
  applySideSheetEvent(e: SideSheetEvent): SideSheetState {
    const event: SideSheetEvent =
      e.type === 'reconfigure' ? { ...e, placement: 'side' } : e;
    this.sideModel = reduceSideSheet(this.sideModel, event);
    return this.sideModel;
  }

  override connectedCallback(): void {
    this.placement = 'side';
    this.applySideSheetEvent({ type: 'reconfigure', placement: 'side' });
    super.connectedCallback();
  }
}
export default K3SideSheet;

if (!customElements.get('k3-side-sheet')) {
  customElements.define('k3-side-sheet', K3SideSheet);
}
