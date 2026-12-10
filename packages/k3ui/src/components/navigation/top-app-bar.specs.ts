/**
 * Material 3 Expressive Top app bar — token constants (Compose AppBar*Tokens
 * + TopAppBarDefaults @ 19991f2c / m3epg COMPONENT_SPEC §11).
 *
 * @see https://m3.material.io/components/top-app-bar/overview
 * @see https://m3epg.kyralabs.dev/components/top-app-bar/
 */

export type TopAppBarVariant =
  | 'small'
  | 'center-aligned'
  | 'medium-flexible'
  | 'large-flexible'
  | 'two-rows';

/** @deprecated Prefer `variant`. Maps small / medium-flexible / large-flexible. */
export type AppBarSize = 'small' | 'medium' | 'large';

export type AppBarAlign = 'start' | 'center';

export type TopAppBarTitleAlign = 'start' | 'center';

/**
 * Scroll behaviors (TopAppBarDefaults.*ScrollBehavior).
 * - 'none' — static; no scroll listener
 * - 'pinned' — container color when content scrolls under (single-row)
 * - 'enter-always' — collapses on scroll down, returns on any scroll up
 * - 'exit-until-collapsed' — collapses with scroll; expands when content returns to start
 */
export type TopAppBarScrollBehavior =
  | 'none'
  | 'pinned'
  | 'enter-always'
  | 'exit-until-collapsed';

export const TopAppBarSpecs = {
  /** Small / collapsed row height. */
  collapsedHeightDp: 64,
  /** Medium flexible expanded (no subtitle). */
  mediumFlexibleExpandedDp: 112,
  /** Medium flexible + subtitle. */
  mediumFlexibleWithSubtitleDp: 136,
  /** Large flexible expanded (no subtitle). */
  largeFlexibleExpandedDp: 120,
  /** Large flexible + subtitle. */
  largeFlexibleWithSubtitleDp: 152,
  /** Two-rows default expanded (= medium without subtitle). */
  twoRowsExpandedDp: 112,
  twoRowsWithSubtitleDp: 136,
  /** Last-baseline padding under expanded title. */
  mediumTitleBottomPaddingDp: 24,
  largeTitleBottomPaddingDp: 28,
  twoRowsTitleBottomPaddingDp: 0,
  /** TopAppBarHorizontalPadding. */
  horizontalPaddingDp: 4,
  /** TopAppBarTitleInset when no navigation. */
  titleInsetDp: 12,
  defaultVariant: 'small' as TopAppBarVariant,
  defaultScrollBehavior: 'pinned' as TopAppBarScrollBehavior,
  defaultTitleAlign: 'start' as TopAppBarTitleAlign,
} as const;

/** Map legacy `size` to Expressive `variant`. */
export function sizeToVariant(size: AppBarSize): TopAppBarVariant {
  if (size === 'medium') return 'medium-flexible';
  if (size === 'large') return 'large-flexible';
  return 'small';
}

/** Map `variant` back to legacy `size` for callers still reading it. */
export function variantToSize(variant: TopAppBarVariant): AppBarSize {
  if (variant === 'medium-flexible' || variant === 'two-rows') return 'medium';
  if (variant === 'large-flexible') return 'large';
  return 'small';
}

export function isTwoRowsVariant(variant: TopAppBarVariant): boolean {
  return (
    variant === 'medium-flexible' ||
    variant === 'large-flexible' ||
    variant === 'two-rows'
  );
}
