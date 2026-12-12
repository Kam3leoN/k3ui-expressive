/**
 * Built-in table page range helper (replaces standalone k3-pagination).
 * Ellipsis compresses long ranges; indices are 1-based.
 */

/** Ellipsis glyph in page ranges. */
export const TABLE_PAGER_ELLIPSIS = '…';

/**
 * Build visible page numbers with ellipsis.
 */
export function buildTablePagerPages(
  current: number,
  total: number,
  siblingCount = 1,
): (number | typeof TABLE_PAGER_ELLIPSIS)[] {
  if (total <= 7) {
    return Array.from({ length: Math.max(0, total) }, (_, i) => i + 1);
  }

  const leftSiblingIdx = Math.max(current - siblingCount, 1);
  const rightSiblingIdx = Math.min(current + siblingCount, total);

  const showLeftDots = leftSiblingIdx > 2;
  const showRightDots = rightSiblingIdx < total - 1;

  if (!showLeftDots && showRightDots) {
    const leftRange = Array.from({ length: 3 + 2 * siblingCount }, (_, i) => i + 1);
    return [...leftRange, TABLE_PAGER_ELLIPSIS, total];
  }

  if (showLeftDots && !showRightDots) {
    const start = total - (3 + 2 * siblingCount) + 1;
    const rightRange = Array.from({ length: 3 + 2 * siblingCount }, (_, i) => start + i);
    return [1, TABLE_PAGER_ELLIPSIS, ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSiblingIdx - leftSiblingIdx + 1 },
    (_, i) => leftSiblingIdx + i,
  );
  return [1, TABLE_PAGER_ELLIPSIS, ...middleRange, TABLE_PAGER_ELLIPSIS, total];
}
