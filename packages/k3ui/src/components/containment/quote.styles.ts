import { css } from 'lit';

/**
 * Material You quote — SVG rounder notch (K3ui_OLD_v1 / qt-rounder).
 *
 * Path overshoots straight edges by 1vb (viewBox -1 -1 32 32) to seal AA.
 * Rotation on .fillet-inner only — never on the fillet box.
 *
 * Inset rounders (both fillets share the transform):
 *   bottom-end rotate(90°) · bottom-start scale(-1) [=180°, better AA]
 *   top-end rotate(0°) · top-start scale(-1) rotate(90°) [=270°]
 * Start corners also bleed 1px past the card so overflow:hidden clips
 * through solid notch-fill (kills outer hairlines at fractional DPR).
 *
 * inset: author + rounders = notch-fill (stage); text on that chip.
 * tab: author = card color, inset (r + fillet) from the outer edge so the
 * card corner stays rounded and BOTH radial ears sit on the flat edge.
 */
export const quoteStyles = css`
  :host {
    display: block;
    position: relative;
    inline-size: 100%;
    max-inline-size: 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    --k3-quote-card: var(--k3-sys-color-primary-container, #d3e4ff);
    --k3-quote-on-card: var(--k3-sys-color-on-primary-container, #001c38);
    --k3-quote-on-chip: var(--k3-sys-color-on-surface-variant, #43474e);
    --k3-quote-notch-fill: var(
      --k3-sys-color-surface-container,
      var(--k3-sys-color-surface, #f5f5f5)
    );
    --k3-quote-fillet-size: 1.25rem;
    --k3-quote-author-h: 2.5rem;
    --k3-quote-author-w: 2.5rem;
    --k3-quote-r: var(--k3-quote-fillet-size);
    --k3-quote-fillet: var(--k3-quote-notch-fill);
  }

  /*
   * Tab = solid card-colored tab inset 1 fillet from the outer edge,
   * with radial-gradient ears on both sides of the join.
   */
  :host([chip='tab']) {
    --k3-quote-chip-bg: var(--k3-quote-card);
    --k3-quote-on-chip: var(--k3-quote-on-card);
    --k3-quote-fillet: var(--k3-quote-card);
    --k3-quote-fillet-size: 1.5rem;
    --k3-quote-r: var(--k3-quote-fillet-size);
  }

  .wrap {
    position: relative;
    isolation: isolate;
    overflow: visible;
  }

  .card {
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    min-block-size: 6.25rem;
    padding: var(--k3-sys-spacing-space250, 1.25rem);
    border-radius: var(--k3-quote-r);
    background: var(--k3-quote-card);
    color: var(--k3-quote-on-card);
    /* Inset: clip author outer corner (OLD_v1) */
    overflow: hidden;
  }

  :host([chip='tab']) .card {
    overflow: visible;
  }

  :host([chip='inset'][corner^='bottom']) .card {
    padding-block-end: calc(
      var(--k3-quote-author-h) + var(--k3-sys-spacing-space100, 0.5rem)
    );
  }
  :host([chip='inset'][corner^='top']) .card {
    padding-block-start: calc(
      var(--k3-quote-author-h) + var(--k3-sys-spacing-space100, 0.5rem)
    );
  }

  :host([chip='tab'][corner^='bottom']) .card {
    margin-block-end: var(--k3-quote-author-h);
  }
  :host([chip='tab'][corner^='top']) .card {
    margin-block-start: var(--k3-quote-author-h);
  }

  /* Tab keeps the card corner radius — tab sits past it on the flat edge */

  .body {
    position: relative;
    z-index: 1;
    margin: 0;
    font-family: var(--k3-sys-typescale-body-large-font, inherit);
    font-size: var(--k3-sys-typescale-body-large-size, 1rem);
    font-weight: var(--k3-sys-typescale-body-large-weight, 400);
    line-height: var(--k3-sys-typescale-body-large-line-height, 1.75rem);
    letter-spacing: var(--k3-sys-typescale-body-large-tracking, 0.03125rem);
    color: inherit;
  }

  .author-anchor {
    position: absolute;
    z-index: 3;
    display: flex;
    pointer-events: none;
  }

  :host([corner='bottom-end']) .author-anchor {
    inset-block-end: 0;
    inset-inline-end: 0;
    align-items: flex-end;
  }
  :host([corner='bottom-start']) .author-anchor {
    inset-block-end: 0;
    inset-inline-start: 0;
    align-items: flex-end;
  }
  :host([corner='top-end']) .author-anchor {
    inset-block-start: 0;
    inset-inline-end: 0;
    align-items: flex-start;
  }
  :host([corner='top-start']) .author-anchor {
    inset-block-start: 0;
    inset-inline-start: 0;
    align-items: flex-start;
  }

  /*
   * Start + inset: bleed 1px past the card edge. overflow:hidden then clips
   * through solid notch-fill — removes the two outer AA hairlines that show
   * on the left (end corners stay flush; 90°/0° don’t need this).
   */
  :host([chip='inset'][corner='bottom-start']) .author-anchor {
    inset-block-end: -1px;
    inset-inline-start: -1px;
  }
  :host([chip='inset'][corner='top-start']) .author-anchor {
    inset-block-start: -1px;
    inset-inline-start: -1px;
  }

  /*
   * Tab protrudes + clears the card corner radius (r + fillet) so the outer
   * scoop sits on the flat edge and the card corner stays rounded like the rest.
   */
  :host([chip='tab'][corner='bottom-end']) .author-anchor {
    inset-block-end: calc(-1 * var(--k3-quote-author-h) + 1px);
    inset-inline-end: calc(
      var(--k3-quote-r) + var(--k3-quote-fillet-size)
    );
  }
  :host([chip='tab'][corner='bottom-start']) .author-anchor {
    inset-block-end: calc(-1 * var(--k3-quote-author-h) + 1px);
    inset-inline-start: calc(
      var(--k3-quote-r) + var(--k3-quote-fillet-size)
    );
  }
  :host([chip='tab'][corner='top-end']) .author-anchor {
    inset-block-start: calc(-1 * var(--k3-quote-author-h) + 1px);
    inset-inline-end: calc(
      var(--k3-quote-r) + var(--k3-quote-fillet-size)
    );
  }
  :host([chip='tab'][corner='top-start']) .author-anchor {
    inset-block-start: calc(-1 * var(--k3-quote-author-h) + 1px);
    inset-inline-start: calc(
      var(--k3-quote-r) + var(--k3-quote-fillet-size)
    );
  }

  .author {
    position: relative;
    z-index: 2;
    box-sizing: border-box;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.125rem;
    block-size: var(--k3-quote-author-h);
    min-inline-size: var(--k3-quote-author-h);
    inline-size: var(--k3-quote-author-w);
    padding-block: 0.375rem;
    padding-inline: 1rem;
    background: var(--k3-quote-notch-fill);
    color: var(--k3-quote-on-chip);
    white-space: nowrap;
    overflow: visible;
    pointer-events: auto;
    border-radius: 0;
    transition: inline-size 400ms
      var(--k3-sys-motion-easing-standard, cubic-bezier(0.4, 0, 0.2, 1));
  }

  :host([chip='tab']) .author {
    background: var(--k3-quote-chip-bg);
  }

  /*
   * Inset — INNER corner only; outer clipped by card overflow:hidden
   * (avoids AA crescent — K3ui_OLD_v1).
   */
  :host([chip='inset'][corner='bottom-end']) .author {
    border-start-start-radius: var(--k3-quote-r);
  }
  :host([chip='inset'][corner='bottom-start']) .author {
    border-start-end-radius: var(--k3-quote-r);
    /*
     * rotate(180°) AA leaves sub-pixel gaps at fillet joins → card blue peeks
     * (the two hairlines). Seal by painting notch-fill 1px into the fillets.
     * End corners (90°) don’t need this.
     */
    box-shadow:
      1px 0 0 var(--k3-quote-notch-fill),
      0 -1px 0 var(--k3-quote-notch-fill),
      1px -1px 0 var(--k3-quote-notch-fill);
  }
  :host([chip='inset'][corner='top-start']) .author {
    border-end-end-radius: var(--k3-quote-r);
    box-shadow:
      1px 0 0 var(--k3-quote-notch-fill),
      0 1px 0 var(--k3-quote-notch-fill),
      1px 1px 0 var(--k3-quote-notch-fill);
  }
  :host([chip='inset'][corner='top-end']) .author {
    border-end-start-radius: var(--k3-quote-r);
  }

  /*
   * Tab — folder-tab radii: round the two corners away from the card;
   * join edge stays square for the SVG ears (OLD_v1 notch-label-radii inverted).
   */
  :host([chip='tab'][corner='bottom-end']) .author,
  :host([chip='tab'][corner='bottom-start']) .author {
    border-end-start-radius: var(--k3-quote-r);
    border-end-end-radius: var(--k3-quote-r);
  }
  :host([chip='tab'][corner='top-end']) .author,
  :host([chip='tab'][corner='top-start']) .author {
    border-start-start-radius: var(--k3-quote-r);
    border-start-end-radius: var(--k3-quote-r);
  }

  .author__name {
    margin: 0;
    font-family: var(--k3-sys-typescale-label-large-font, inherit);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    line-height: 1.25rem;
    letter-spacing: var(--k3-sys-typescale-label-large-tracking, 0.00625rem);
    color: inherit;
  }

  .author__name:empty,
  .author__name[hidden] {
    display: none;
  }

  .author__role {
    margin: 0;
    font-family: var(--k3-sys-typescale-label-small-font, inherit);
    font-size: var(--k3-sys-typescale-label-small-size, 0.6875rem);
    font-weight: var(--k3-sys-typescale-label-small-weight, 500);
    line-height: 1rem;
    color: inherit;
    opacity: 0.8;
  }

  .author__role:empty,
  .author__role[hidden] {
    display: none;
  }

  .fillet {
    position: absolute;
    z-index: 3;
    width: var(--k3-quote-fillet-size);
    height: var(--k3-quote-fillet-size);
    pointer-events: none;
    color: var(--k3-quote-fillet);
    overflow: visible;
  }

  .fillet-inner {
    display: block;
    width: 100%;
    height: 100%;
    /* Kill rotate() AA seams (esp. 180° / 270° on start corners) */
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }

  .fillet svg {
    display: block;
    width: calc(var(--k3-quote-fillet-size) + 2px);
    height: calc(var(--k3-quote-fillet-size) + 2px);
    max-width: none;
    margin: -1px;
    overflow: visible;
  }

  /*
   * Start corners sit on the card’s inline-start / block-end edges.
   * Uniform -1px SVG bleed gets clipped by .card overflow:hidden → hairlines.
   * Keep bleed only toward the card interior.
   */
  :host([chip='inset'][corner='bottom-start']) .fillet--a svg {
    margin: -1px -1px 0 -1px;
  }
  :host([chip='inset'][corner='bottom-start']) .fillet--b svg {
    margin: -1px -1px -1px 0;
  }
  :host([chip='inset'][corner='top-start']) .fillet--a svg {
    margin: 0 -1px -1px -1px;
  }
  :host([chip='inset'][corner='top-start']) .fillet--b svg {
    margin: -1px -1px -1px 0;
  }

  .fillet path {
    fill: currentColor;
    stroke: none;
  }

  /* ── Inset — OLD_v1 notch-rounders-* ───────────────────────── */

  /* bottom-end · 90° · A left / B top */
  :host([chip='inset'][corner='bottom-end']) .fillet--a {
    inset-inline-start: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-end: auto;
    inset-block-end: 0;
    inset-block-start: auto;
  }
  :host([chip='inset'][corner='bottom-end']) .fillet--a .fillet-inner {
    transform: rotate(90deg);
  }
  :host([chip='inset'][corner='bottom-end']) .fillet--b {
    inset-inline-end: 0;
    inset-inline-start: auto;
    inset-block-start: calc(-1 * var(--k3-quote-fillet-size));
    inset-block-end: auto;
  }
  :host([chip='inset'][corner='bottom-end']) .fillet--b .fillet-inner {
    transform: rotate(90deg);
  }

  /* bottom-start · scale(-1) ≡ 180° · A right / B top · +1px overlap */
  :host([chip='inset'][corner='bottom-start']) .fillet--a {
    inset-inline-end: calc(-1 * var(--k3-quote-fillet-size) + 1px);
    inset-inline-start: auto;
    inset-block-end: 0;
    inset-block-start: auto;
  }
  :host([chip='inset'][corner='bottom-start']) .fillet--a .fillet-inner {
    transform: scale(-1);
  }
  :host([chip='inset'][corner='bottom-start']) .fillet--b {
    inset-inline-start: 0;
    inset-inline-end: auto;
    inset-block-start: calc(-1 * var(--k3-quote-fillet-size) + 1px);
    inset-block-end: auto;
  }
  :host([chip='inset'][corner='bottom-start']) .fillet--b .fillet-inner {
    transform: scale(-1);
  }

  /* top-end · 0° · A left / B bottom */
  :host([chip='inset'][corner='top-end']) .fillet--a {
    inset-inline-start: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-end: auto;
    inset-block-start: 0;
    inset-block-end: auto;
  }
  :host([chip='inset'][corner='top-end']) .fillet--a .fillet-inner {
    transform: rotate(0deg);
  }
  :host([chip='inset'][corner='top-end']) .fillet--b {
    inset-inline-end: 0;
    inset-inline-start: auto;
    inset-block-end: calc(-1 * var(--k3-quote-fillet-size));
    inset-block-start: auto;
  }
  :host([chip='inset'][corner='top-end']) .fillet--b .fillet-inner {
    transform: rotate(0deg);
  }

  /* top-start · scale(-1) rotate(90°) ≡ 270° · A right / B bottom · +1px overlap */
  :host([chip='inset'][corner='top-start']) .fillet--a {
    inset-inline-end: calc(-1 * var(--k3-quote-fillet-size) + 1px);
    inset-inline-start: auto;
    inset-block-start: 0;
    inset-block-end: auto;
  }
  :host([chip='inset'][corner='top-start']) .fillet--a .fillet-inner {
    transform: scale(-1) rotate(90deg);
  }
  :host([chip='inset'][corner='top-start']) .fillet--b {
    inset-inline-start: 0;
    inset-inline-end: auto;
    inset-block-end: calc(-1 * var(--k3-quote-fillet-size) + 1px);
    inset-block-start: auto;
  }
  :host([chip='inset'][corner='top-start']) .fillet--b .fillet-inner {
    transform: scale(-1) rotate(90deg);
  }

  /*
   * Tab ears — radial-gradient inverted radii (reliable concave scoops).
   * Hide SVG path; paint the fillet box itself. Author clears the card
   * corner radius (r + fillet) so both ears sit on the flat edge.
   */
  :host([chip='tab']) .fillet {
    background: transparent;
    overflow: hidden;
  }
  :host([chip='tab']) .fillet-inner,
  :host([chip='tab']) .fillet svg {
    display: none;
  }

  /* bottom-end: A left (circle@0 100%) · B right (circle@100% 100%) */
  :host([chip='tab'][corner='bottom-end']) .fillet--a {
    inset-inline-start: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-end: auto;
    /* -1px into the card seals the join against AA hairlines */
    inset-block-start: -1px;
    inset-block-end: auto;
    background: radial-gradient(
      circle at 0 100%,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }
  :host([chip='tab'][corner='bottom-end']) .fillet--b {
    inset-inline-end: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-start: auto;
    inset-block-start: -1px;
    inset-block-end: auto;
    background: radial-gradient(
      circle at 100% 100%,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }

  /* bottom-start: A right · B left */
  :host([chip='tab'][corner='bottom-start']) .fillet--a {
    inset-inline-end: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-start: auto;
    inset-block-start: -1px;
    inset-block-end: auto;
    background: radial-gradient(
      circle at 100% 100%,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }
  :host([chip='tab'][corner='bottom-start']) .fillet--b {
    inset-inline-start: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-end: auto;
    inset-block-start: -1px;
    inset-block-end: auto;
    background: radial-gradient(
      circle at 0 100%,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }

  /* top-end: A left · B right */
  :host([chip='tab'][corner='top-end']) .fillet--a {
    inset-inline-start: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-end: auto;
    inset-block-end: -1px;
    inset-block-start: auto;
    background: radial-gradient(
      circle at 0 0,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }
  :host([chip='tab'][corner='top-end']) .fillet--b {
    inset-inline-end: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-start: auto;
    inset-block-end: -1px;
    inset-block-start: auto;
    background: radial-gradient(
      circle at 100% 0,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }

  /* top-start: A right · B left */
  :host([chip='tab'][corner='top-start']) .fillet--a {
    inset-inline-end: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-start: auto;
    inset-block-end: -1px;
    inset-block-start: auto;
    background: radial-gradient(
      circle at 100% 0,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }
  :host([chip='tab'][corner='top-start']) .fillet--b {
    inset-inline-start: calc(-1 * var(--k3-quote-fillet-size));
    inset-inline-end: auto;
    inset-block-end: -1px;
    inset-block-start: auto;
    background: radial-gradient(
      circle at 0 0,
      transparent var(--k3-quote-fillet-size),
      var(--k3-quote-card) calc(var(--k3-quote-fillet-size) + 0.5px)
    );
  }

  @media (prefers-reduced-motion: reduce) {
    .author {
      transition: none;
    }
  }
`;
