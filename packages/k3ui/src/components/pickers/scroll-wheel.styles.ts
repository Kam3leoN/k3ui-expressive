import { css } from 'lit';

/**
 * Scroll wheel visuals — TimeScroll ScrollField contract (Material 3 Expressive / Compose).
 *
 * Viewport shorter than ScrollFieldHeight so neighbours clip (overflow:hidden).
 * Centre emphasis = larger type + glyph scale. Soft edge fade keeps neighbours readable.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt (TimeScroll / ScrollField)
 */
export const scrollWheelStyles = css`
  :host {
    display: inline-block;
    box-sizing: border-box;
    inline-size: var(--k3-scroll-wheel-width, 6.25rem); /* 100dp · xl */
    /* Taller than vibrant 120 so ~½ of each neighbour stays readable */
    block-size: var(--k3-scroll-wheel-height, 9.5rem); /* 152dp · xl */
    --_k3-scroll-wheel-page: var(
      --k3-scroll-wheel-item-height,
      calc(12.5rem / var(--k3-scroll-wheel-pages, 3))
    ); /* 200dp / 3 · xl */
    --_k3-scroll-wheel-fade: var(--k3-scroll-wheel-fade, 12%);
    --k3-scroll-wheel-selected-scale: 1.14;
    position: relative;
    overflow: hidden;
    border-radius: var(--k3-sys-shape-corner-large, 1rem);
    background-color: var(
      --k3-scroll-wheel-container,
      var(--k3-sys-color-surface-container-lowest)
    );
    color: var(--k3-sys-color-on-surface);
    touch-action: none;
    user-select: none;
    cursor: grab;
    -webkit-tap-highlight-color: transparent;
    outline: none;
  }

  /*
   * Size ladder (convention A).
   * Height ≈ scrollField × 0.76 so top/bottom glyphs stay readable while clipped.
   * Selected centre: larger type + glyph scale for clear emphasis.
   */

  :host([size='xs']) {
    --k3-scroll-wheel-width: 3.25rem; /* 52 */
    --k3-scroll-wheel-height: 5.25rem; /* 84 */
    --k3-scroll-wheel-item-height: calc(7rem / 3); /* ~37 */
    --k3-scroll-wheel-size: 1.25rem;
    --k3-scroll-wheel-line-height: 1.5rem;
    --k3-scroll-wheel-weight: 400;
    --k3-scroll-wheel-selected-size: 1.875rem;
    --k3-scroll-wheel-selected-line-height: 2.25rem;
    --k3-scroll-wheel-selected-weight: 600;
    --k3-scroll-wheel-selected-scale: 1.12;
    border-radius: var(--k3-sys-shape-corner-medium, 0.75rem);
  }

  :host([size='sm']) {
    --k3-scroll-wheel-width: 3.75rem; /* 60 */
    --k3-scroll-wheel-height: 6.25rem; /* 100 */
    --k3-scroll-wheel-item-height: calc(8.25rem / 3);
    --k3-scroll-wheel-size: 1.5rem;
    --k3-scroll-wheel-line-height: 1.875rem;
    --k3-scroll-wheel-weight: 400;
    --k3-scroll-wheel-selected-size: 2.25rem;
    --k3-scroll-wheel-selected-line-height: 2.625rem;
    --k3-scroll-wheel-selected-weight: 600;
    --k3-scroll-wheel-selected-scale: 1.12;
    border-radius: var(--k3-sys-shape-corner-medium, 0.75rem);
  }

  :host([size='md']) {
    --k3-scroll-wheel-width: 4.75rem; /* 76 */
    --k3-scroll-wheel-height: 7.5rem; /* 120 */
    --k3-scroll-wheel-item-height: calc(10rem / 3);
    --k3-scroll-wheel-size: 1.875rem;
    --k3-scroll-wheel-line-height: 2.25rem;
    --k3-scroll-wheel-weight: 400;
    --k3-scroll-wheel-selected-size: 2.75rem;
    --k3-scroll-wheel-selected-line-height: 3.25rem;
    --k3-scroll-wheel-selected-weight: 600;
    --k3-scroll-wheel-selected-scale: 1.14;
  }

  :host([size='lg']) {
    --k3-scroll-wheel-width: 5.5rem; /* 88 */
    --k3-scroll-wheel-height: 8.5rem; /* 136 */
    --k3-scroll-wheel-item-height: calc(11.25rem / 3);
    --k3-scroll-wheel-size: 2.25rem;
    --k3-scroll-wheel-line-height: 2.75rem;
    --k3-scroll-wheel-weight: 400;
    --k3-scroll-wheel-selected-size: 3.25rem;
    --k3-scroll-wheel-selected-line-height: 3.75rem;
    --k3-scroll-wheel-selected-weight: 600;
    --k3-scroll-wheel-selected-scale: 1.14;
  }

  :host([size='xl']) {
    --k3-scroll-wheel-width: 6.25rem; /* 100 — Material 3 Expressive */
    --k3-scroll-wheel-height: 9.5rem; /* 152 — more neighbour than vibrant 120 */
    --k3-scroll-wheel-item-height: calc(12.5rem / 3); /* 200/3 — Material 3 Expressive page */
    --k3-scroll-wheel-size: var(--k3-sys-typescale-display-medium-size, 2.8125rem);
    --k3-scroll-wheel-line-height: var(
      --k3-sys-typescale-display-medium-line-height,
      3.25rem
    );
    --k3-scroll-wheel-weight: var(--k3-sys-typescale-display-medium-weight, 400);
    /* Bigger than stock display-large-emphasized for a clearer centre pop */
    --k3-scroll-wheel-selected-size: 4rem; /* 64dp */
    --k3-scroll-wheel-selected-line-height: 4.5rem;
    --k3-scroll-wheel-selected-weight: 600;
    --k3-scroll-wheel-selected-scale: 1.16;
  }

  :host([data-dragging]) {
    cursor: grabbing;
  }

  :host([disabled]) {
    cursor: default;
    opacity: var(--k3-sys-state-disabled-opacity, 0.38);
    pointer-events: none;
  }

  :host(:focus-visible) {
    outline: var(--k3-sys-state-focus-indicator-thickness, 0.1875rem) solid
      var(--k3-sys-color-secondary);
    outline-offset: calc(var(--k3-sys-state-focus-indicator-thickness, 0.1875rem) * -1);
  }

  /* Soft edge fade — lighter than before so neighbours stay readable. */
  :host::before,
  :host::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    z-index: 2;
    pointer-events: none;
    block-size: var(--_k3-scroll-wheel-fade);
    background: linear-gradient(
      to bottom,
      var(
        --k3-scroll-wheel-container,
        var(--k3-sys-color-surface-container-lowest)
      ),
      transparent
    );
  }

  :host::before {
    inset-block-start: 0;
  }

  :host::after {
    inset-block-end: 0;
    background: linear-gradient(
      to top,
      var(
        --k3-scroll-wheel-container,
        var(--k3-sys-color-surface-container-lowest)
      ),
      transparent
    );
  }

  .item {
    position: absolute;
    inset-inline: 0;
    top: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: var(--_k3-scroll-wheel-page);
    margin-block-start: calc(var(--_k3-scroll-wheel-page) / -2);
    color: var(--k3-scroll-wheel-label, var(--k3-sys-color-outline));
    font-family: var(
      --k3-scroll-wheel-font,
      var(--k3-sys-typescale-display-medium-font, inherit)
    );
    font-size: var(
      --k3-scroll-wheel-size,
      var(--k3-sys-typescale-display-medium-size, 2.8125rem)
    );
    font-weight: var(--k3-scroll-wheel-weight, 400);
    line-height: var(
      --k3-scroll-wheel-line-height,
      var(--k3-sys-typescale-display-medium-line-height, 3.25rem)
    );
    letter-spacing: var(
      --k3-scroll-wheel-tracking,
      var(--k3-sys-typescale-display-medium-tracking, 0)
    );
    font-variant-numeric: tabular-nums;
    cursor: grab;
    will-change: transform, font-size, font-weight, color;
    /* Material 3 Expressive: type lerps on fast spatial when the centred row changes */
    transition-property: color, font-size, font-weight, line-height, letter-spacing;
    transition-duration: var(--k3-sys-motion-duration-medium2, 300ms);
    transition-timing-function: var(
      --k3-sys-motion-easing-emphasized,
      var(--k3-sys-motion-easing-standard, ease)
    );
  }

  .glyph {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transform: scale(1);
    transform-origin: center center;
    transition: transform var(--k3-sys-motion-duration-medium2, 300ms)
      var(
        --k3-sys-motion-easing-emphasized,
        var(--k3-sys-motion-easing-standard, ease)
      );
  }

  .item[data-selected] {
    color: var(--k3-scroll-wheel-label-selected, var(--k3-sys-color-on-surface));
    font-family: var(
      --k3-scroll-wheel-selected-font,
      var(--k3-sys-typescale-display-large-emphasized-font, inherit)
    );
    font-size: var(--k3-scroll-wheel-selected-size, 4rem);
    font-weight: var(--k3-scroll-wheel-selected-weight, 600);
    line-height: var(--k3-scroll-wheel-selected-line-height, 4.5rem);
    letter-spacing: var(
      --k3-scroll-wheel-selected-tracking,
      var(--k3-sys-typescale-display-large-emphasized-tracking, 0)
    );
  }

  .item[data-selected] .glyph {
    transform: scale(var(--k3-scroll-wheel-selected-scale, 1.14));
  }

  @media (prefers-reduced-motion: reduce) {
    .item,
    .glyph {
      transition: none;
    }
  }

  :host([data-k3-reduce-motion]) .item,
  :host([data-k3-reduce-motion]) .glyph {
    transition: none;
  }

  /* Full-size hit target — receives pointer + wheel (items stay visual only). */
  .hit {
    position: absolute;
    inset: 0;
    z-index: 1;
    touch-action: none;
  }
`;

