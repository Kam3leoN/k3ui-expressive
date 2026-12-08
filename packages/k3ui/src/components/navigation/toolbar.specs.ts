/**
 * Material 3 Expressive Toolbar — token constants.
 *
 * @see https://m3.material.io/components/toolbars/overview
 * @see https://m3.material.io/components/toolbars/specs
 *
 * Bottom app bar is **not recommended** in use 'variant="docked"'.
 * Do not show a toolbar at the same time as a navigation bar.
 */

export type ToolbarVariant = 'docked' | 'floating';
export type ToolbarColor = 'standard' | 'vibrant';
export type ToolbarOrientation = 'horizontal' | 'vertical';
/** Docked item distribution — cluster (fixed gaps) · spread (leading / fill / trailing). */
export type ToolbarLayout = 'cluster' | 'spread';
/**
 * Docked item arrangement:
 * - 'spread' — items spread across the full width
 * - 'center' — items centred, 32dp apart (same as legacy layout="cluster")
 */
export type ToolbarArrangement = 'spread' | 'center';
/**
 * Position inside a 'position: relative' container.
 * 'none' keeps the toolbar in flow. Docked only accepts 'bottom'.
 */
export type ToolbarPlacement = 'none' | 'bottom' | 'top' | 'start' | 'end';
/** Which end of the toolbar the paired FAB sits at. */
export type ToolbarFabPosition = 'start' | 'end';
/**
 * Reaction to scrolling:
 * - 'none' — always on screen
 * - 'exit' — hides on scroll down, returns on scroll up
 * - 'collapse' — docked only: 64dp → 48dp (floating resolves to 'none')
 */
export type ToolbarScrollBehavior = 'none' | 'exit' | 'collapse';
/**
 * Floating bar corners:
 * - 'full' — pill (CornerFull)
 * - 'rounded' — Extra large 28dp (Meet-like flatter capsule)
 */
export type ToolbarShape = 'full' | 'rounded';

export const ToolbarSpecs = {
  /** Container height — all variants. */
  heightDp: 64,
  /** Floating inline pad (Meet ~12). */
  floatingPadInlineDp: 12,
  /** Floating block pad (Meet ~8 — vertical breathing room). */
  floatingPadBlockDp: 8,
  /** @deprecated Prefer floatingPadInlineDp. */
  floatingPadDp: 12,
  /** Floating inter-item gap. */
  floatingGapDp: 4,
  /** Gap between floating toolbar and paired FAB. */
  fabGapDp: 8,
  /** Paired FAB height (default FAB). */
  fabHeightDp: 56,
  /** Floating rounded shape radius (extra-large). */
  floatingRoundedRadiusDp: 28,
  /** Docked outside horizontal pad. */
  dockedOutsidePadDp: 16,
  /** Docked inter-item gap when layout=cluster. */
  dockedGapDp: 32,
  /** Floating min viewport inset (sides / bottom). */
  floatingMarginDp: 16,
  /** Docked height once collapsed on scroll. */
  collapsedHeightDp: 48,
  /** Scroll distance (px) that triggers exit / collapse and the way back. */
  scrollThreshold: 40,
  /** Horizontal floating — distance from the placed edge. */
  placementEdgeDp: 16,
  /** Vertical floating — distance from the placed side. */
  placementSideDp: 24,
  defaultVariant: 'floating' as ToolbarVariant,
  defaultColor: 'standard' as ToolbarColor,
  defaultOrientation: 'horizontal' as ToolbarOrientation,
  defaultLayout: 'cluster' as ToolbarLayout,
  defaultArrangement: 'center' as ToolbarArrangement,
  defaultPlacement: 'none' as ToolbarPlacement,
  defaultFabPosition: 'end' as ToolbarFabPosition,
  defaultScrollBehavior: 'none' as ToolbarScrollBehavior,
  defaultOverflowLabel: 'More options',
  defaultOverflowIcon: 'more_vert',
  defaultLabel: 'Toolbar',
  defaultShape: 'full' as ToolbarShape,
} as const;
