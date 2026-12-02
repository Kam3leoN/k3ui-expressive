/**
 * Specs for 'k3-quote' — Material You style citation with concave author chip.
 *
 * Geometry mirrors Material You New Tab motivational quotes
 * (https://github.com/Kam3leoN/materialYouNewTab): 20dp fillets + cubics κ≈0.5523.
 */

/** Logical corner for the author chip. */
export type QuoteCorner =
  | 'bottom-end'
  | 'bottom-start'
  | 'top-end'
  | 'top-start';

/**
 * 'inset' — chip carved into the card (page surface shows through).
 * 'tab' — inset inverted: card-colored protruding tab; stage shows in scoops.
 */
export type QuoteChip = 'inset' | 'tab';

/** @deprecated Prefer corner + chip. Kept for migration. */
export type QuoteLayout = 'author-start' | 'author-end';

/** @deprecated Tilt removed from the Material You quote surface. */
export type QuoteTiltDir = 'auto' | 'ccw' | 'cw';

export const QuoteSpecs = {
  corners: [
    'bottom-end',
    'bottom-start',
    'top-end',
    'top-start',
  ] as const satisfies readonly QuoteCorner[],
  /** Default corner for chip="inset" (découpe bas-droite). */
  defaultCorner: 'bottom-end' as QuoteCorner,
  /** Default corner for chip="tab" (onglet haut-gauche). */
  defaultTabCorner: 'top-start' as QuoteCorner,
  chips: ['inset', 'tab'] as const satisfies readonly QuoteChip[],
  defaultChip: 'inset' as QuoteChip,
  /** Fillet box + outer corner radius (dp → rem). */
  filletDp: 20,
  filletRem: '1.25rem',
  /** Author chip height (MYNT 40). */
  authorHeightRem: '2.5rem',
  /**
   * Cubic concave quarter (qt-rounder / K3ui_OLD_v1).
   * Straight edges overshoot by 1vb so rotate/scaleX joins stay sealed under AA.
   * viewBox="-1 -1 32 32".
   */
  filletViewBox: '-1 -1 32 32',
  filletPath: 'M31 -1L-1 -1C16.5685 -1 31 13.4315 31 31L31 -1Z',
  /**
   * Logical rounder orientation (deg) for inset.
   * Implemented as scale(-1) [=180°] / scale(-1) rotate(90°) [=270°] on start
   * corners to avoid rotate(180|270) AA hairlines + 1px outer bleed under clip.
   * @see K3ui_OLD_v1 NOTCH_ROUNDER_ROTATIONS
   */
  rounderRotations: {
    'top-start': 270,
    'top-end': 0,
    'bottom-start': 180,
    'bottom-end': 90,
  } as const,
  /** Author width animation. */
  authorWidthMs: 400,
  authorPadInlineRem: '1rem',
  accessibility: {
    role: 'figure' as const,
  },
  /* Legacy — no longer drive visuals */
  defaultTilt: false,
  layouts: ['author-start', 'author-end'] as const satisfies readonly QuoteLayout[],
  defaultLayout: 'author-start' as QuoteLayout,
  tiltDirs: ['auto', 'ccw', 'cw'] as const satisfies readonly QuoteTiltDir[],
  defaultTiltDir: 'auto' as QuoteTiltDir,
  tiltDeg: 0,
  tiltHoverDeg: 0,
  offsetShift: '0',
  offsetHoverShift: '0',
} as const;

export function isQuoteCorner(value: string): value is QuoteCorner {
  return (QuoteSpecs.corners as readonly string[]).includes(value);
}

export function isQuoteChip(value: string): value is QuoteChip {
  return (QuoteSpecs.chips as readonly string[]).includes(value);
}

/** Inset → bottom-end · tab → top-start. */
export function defaultCornerForChip(chip: QuoteChip): QuoteCorner {
  return chip === 'tab'
    ? QuoteSpecs.defaultTabCorner
    : QuoteSpecs.defaultCorner;
}

export function isQuoteLayout(value: string): value is QuoteLayout {
  return (QuoteSpecs.layouts as readonly string[]).includes(value);
}

export function isQuoteTiltDir(value: string): value is QuoteTiltDir {
  return (QuoteSpecs.tiltDirs as readonly string[]).includes(value);
}

/** @deprecated */
export function resolveQuoteTiltDir(dir: QuoteTiltDir = 'auto'): 'ccw' | 'cw' {
  if (dir === 'ccw' || dir === 'cw') return dir;
  return Math.random() < 0.5 ? 'ccw' : 'cw';
}
