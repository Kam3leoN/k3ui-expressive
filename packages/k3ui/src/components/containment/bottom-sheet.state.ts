/**
 * Deprecated bottom-sheet alias — same anchors as {@link reduceSheet}.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — BottomSheet.kt
 *   · ModalBottomSheet.kt, tokens/SheetBottomTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/bottom-sheets/overview
 * Deviations: prefer `k3-sheet placement="bottom"`; this module re-exports
 *   sheet state with placement locked to bottom.
 */

export {
  createSheetState as createBottomSheetState,
  reduceSheet as reduceBottomSheet,
  sheetClampValue as bottomSheetClampValue,
  sheetDefaultOpenValue as bottomSheetDefaultOpenValue,
  sheetIsOpen as bottomSheetIsOpen,
  type SheetEvent as BottomSheetEvent,
  type SheetState as BottomSheetState,
  type SheetValueState as BottomSheetValue,
} from './sheet.state.js';
