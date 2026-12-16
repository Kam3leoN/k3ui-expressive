/**
 * Deprecated side-sheet alias — same anchors as {@link reduceSheet}.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — BottomSheet.kt
 *   (SheetState) + side-sheet guidelines, tokens/SheetBottomTokens.kt
 *   (VERSION 41.1.19) for shared drag-handle / elevation roles
 * @see https://m3.material.io/components/side-sheets/overview
 * Deviations: prefer `k3-sheet placement="side"`; this module re-exports
 *   sheet state with placement locked to side (hidden ↔ expanded).
 */

export {
  createSheetState as createSideSheetState,
  reduceSheet as reduceSideSheet,
  sheetClampValue as sideSheetClampValue,
  sheetDefaultOpenValue as sideSheetDefaultOpenValue,
  sheetIsOpen as sideSheetIsOpen,
  type SheetEvent as SideSheetEvent,
  type SheetState as SideSheetState,
  type SheetValueState as SideSheetValue,
} from './sheet.state.js';
