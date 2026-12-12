/**
 * Scroll wheel geometry — Material 3 Expressive TimeScroll / ScrollField.
 *
 * @source androidx compose/material3 @ 19991f2c — TimePicker.kt (TimeScrollImpl),
 *   ScrollField.kt; m3e-css time-picker.css (--m3e-comp-time-picker-scroll-*)
 * @see https://m3e.kyralabs.dev/components/time-picker/
 * @see https://m3.material.io/components/time-pickers/overview
 * Deviations: public API uses px / rem web vocabulary (no Dp); items may be
 *   arbitrary strings (scroll-picker), not only zero-padded integers; web adds
 *   a size ladder (xs–xl). Centre emphasis matches M3E typography (not CSS scale).
 */

/** Convention A size ladder for scroll wheels / scroll-picker columns. */
export type ScrollWheelSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** All supported sizes (xs → xl). */
export const SCROLL_WHEEL_SIZES: readonly ScrollWheelSize[] = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
] as const;

/**
 * Per-size geometry (dp @ 1×). Width matches M3E at XL (100).
 * Viewport is ~0.76 × ScrollFieldHeight so neighbours stay readable while clipped.
 */
export interface ScrollWheelSizeTokens {
  /** Field width (dp). */
  readonly widthDp: number;
  /** Visible viewport height (dp). */
  readonly heightDp: number;
  /** Compose-style scroll-field height used for item pitch (dp). */
  readonly scrollFieldDp: number;
}

/** Size token table — source for CSS custom properties. */
export const SCROLL_WHEEL_SIZE_TOKENS: Readonly<
  Record<ScrollWheelSize, ScrollWheelSizeTokens>
> = {
  xs: { widthDp: 52, heightDp: 84, scrollFieldDp: 112 },
  sm: { widthDp: 60, heightDp: 100, scrollFieldDp: 132 },
  md: { widthDp: 76, heightDp: 120, scrollFieldDp: 160 },
  lg: { widthDp: 88, heightDp: 136, scrollFieldDp: 180 },
  xl: { widthDp: 100, heightDp: 152, scrollFieldDp: 200 },
};

/**
 * Compose ScrollField · TimePickerTokens / M3E TimeScroll.
 * Viewport matches vibrant time fields (120dp); item pitch stays
 * ScrollFieldHeight / pages (200 / 3) so neighbours clip at the edges.
 */
export const ScrollWheelSpecs = {
  /** Default size — M3E TimeScroll vibrant field (XL). */
  defaultSize: 'xl' as ScrollWheelSize,
  /** Field width (100dp) at XL. */
  fieldWidthPx: 100,
  /**
   * Visible viewport height at XL — slightly taller than M3E vibrant 120 so
   * clipped neighbours remain readable (still &lt; ScrollFieldHeight 200).
   */
  fieldHeightPx: 152,
  /** Compose ScrollFieldHeight used for item pitch (200dp) at XL. */
  scrollFieldHeightPx: 200,
  /** Visible rows (Compose scrollFieldPages). */
  pages: 3,
  /** Item pitch = ScrollFieldHeight / pages (~66.67dp) at XL. */
  get itemHeightPx(): number {
    return this.scrollFieldHeightPx / this.pages;
  },
  /** Extra neighbour rows rendered past the visible window. */
  overscan: 1,
  /** Pointer move (px) before drag activates. */
  dragThresholdPx: 4,
  /**
   * Drag travel multiplier — higher = more finger movement per item
   * (prevents skipping digits on a short flick).
   */
  dragResistance: 1.35,
  /** Velocity (px/ms) that advances one step on a near-centre fling. */
  flingVelocityPxPerMs: 0.55,
  /** Default loop for cyclic ranges (hours, minutes, letters). */
  defaultLoop: true,
} as const;

/** Normalize a size attribute to the ladder (fallback XL). */
export function resolveScrollWheelSize(raw: string | null | undefined): ScrollWheelSize {
  const v = (raw ?? '').toLowerCase() as ScrollWheelSize;
  return SCROLL_WHEEL_SIZES.includes(v) ? v : ScrollWheelSpecs.defaultSize;
}

/** Resolved list of wheel labels from either `items` or a numeric range. */
export function resolveScrollWheelItems(opts: {
  items?: readonly string[] | null;
  min?: number;
  max?: number;
  step?: number;
  pad?: number;
}): string[] {
  if (opts.items?.length) return [...opts.items];
  const min = opts.min ?? 0;
  const max = opts.max ?? 0;
  const step = Math.max(1, opts.step ?? 1);
  const pad = opts.pad ?? 0;
  const out: string[] = [];
  for (let n = min; n <= max; n += step) {
    out.push(pad > 0 ? String(n).padStart(pad, '0') : String(n));
  }
  return out.length ? out : ['0'];
}

/**
 * Index of `value` in `items`, or closest numeric match, else 0.
 */
export function indexOfScrollWheelValue(items: readonly string[], value: string): number {
  const exact = items.indexOf(value);
  if (exact >= 0) return exact;
  const n = Number(value);
  if (Number.isFinite(n)) {
    const asPad = String(n);
    const i = items.findIndex((it) => Number(it) === n || it === asPad);
    if (i >= 0) return i;
  }
  return 0;
}
