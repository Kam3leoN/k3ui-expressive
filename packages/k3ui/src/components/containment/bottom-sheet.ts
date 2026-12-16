import { K3Sheet } from './sheet.js';
import {
  createBottomSheetState,
  reduceBottomSheet,
  type BottomSheetEvent,
  type BottomSheetState,
} from './bottom-sheet.state.js';

/**
 * @deprecated Prefer 'k3-sheet placement="bottom"'.
 *
 * Thin alias of {@link K3Sheet} locked to bottom placement.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — BottomSheet.kt ·
 *   ModalBottomSheet.kt, tokens/SheetBottomTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/bottom-sheets/overview
 * Deviations: prefer `k3-sheet`; state via `bottom-sheet.state.ts` → sheet.
 */
export class K3BottomSheet extends K3Sheet {
  private bottomModel: BottomSheetState = createBottomSheetState({
    placement: 'bottom',
  });

  /**
   * Applies one bottom-sheet transition (placement locked).
   * @param e - Event for the reducer.
   */
  applyBottomSheetEvent(e: BottomSheetEvent): BottomSheetState {
    const event: BottomSheetEvent =
      e.type === 'reconfigure' ? { ...e, placement: 'bottom' } : e;
    this.bottomModel = reduceBottomSheet(this.bottomModel, event);
    return this.bottomModel;
  }

  override connectedCallback(): void {
    this.placement = 'bottom';
    this.applyBottomSheetEvent({ type: 'reconfigure', placement: 'bottom' });
    super.connectedCallback();
  }
}
export default K3BottomSheet;

if (!customElements.get('k3-bottom-sheet')) {
  customElements.define('k3-bottom-sheet', K3BottomSheet);
}
