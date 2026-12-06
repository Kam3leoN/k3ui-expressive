import { css } from 'lit';

/**
 * M3 Expressive outward focus ring (grow-shrink).
 *
 * Usage — add class 'k3-focus-ring' on the focusable surface, and include
 * 'focusRingStyles' in 'static styles' (after 'stateLayerStyles' if both):
 *
 * ```ts
 * static styles = [hostReset, stateLayerStyles, focusRingStyles, myStyles];
 * // template: class="… k3-focus-ring"
 * ```
 *
 * Tokens (override on the element or a parent):
 * - '--k3-focus-ring-color' (default: secondary)
 * - '--k3-focus-ring-width' (rest, default: 3px)
 * - '--k3-focus-ring-active-width' (peak, default: 6px)
 * - '--k3-focus-ring-offset' (default: 2px)
 * - '--k3-focus-ring-duration' (default: long2 / 500ms)
 *
 * Illustrated demos (playground Focus sections): set 'data-k3-focus' on the
 * ring surface (e.g. 'k3-button[data-focus-demo]' forwards it) — same paint as
 * ':focus-visible'. Never fake an outline on the custom-element host.
 *
 * Clip containers (button-group morph, toc k3-scroll): also include
 * 'focusRingEscapeStyles' and put class 'k3-focus-escape' on the overflow
 * ancestor. Pill / inset tracks: add 'k3-focus-ring--inset' instead.
 */
export const focusRingStyles = css`
  .k3-focus-ring {
    --k3-focus-ring-color: var(--k3-sys-color-secondary);
    --k3-focus-ring-width: 3px;
    --k3-focus-ring-active-width: 6px;
    --k3-focus-ring-offset: 2px;
    --k3-focus-ring-duration: var(--k3-sys-motion-duration-long2, 500ms);
    /* Outward ring must not be clipped by state-layer overflow */
    overflow: visible;
    outline: none;
  }

  /* Keep the ring inside a clipping track (e.g. pill tabs overflow:hidden) */
  .k3-focus-ring--inset {
    --k3-focus-ring-offset: -5px;
  }

  .k3-focus-ring:focus {
    outline: none;
  }

  .k3-focus-ring:focus-visible,
  /* Illustrated / playground demos — same tokens, no fake host outline */
  .k3-focus-ring[data-k3-focus] {
    outline: var(--k3-focus-ring-width) solid var(--k3-focus-ring-color);
    outline-offset: var(--k3-focus-ring-offset);
    animation: k3-focus-ring-grow-shrink var(--k3-focus-ring-duration) ease-out;
  }

  @keyframes k3-focus-ring-grow-shrink {
    0%,
    100% {
      outline-width: var(--k3-focus-ring-width);
      outline-offset: var(--k3-focus-ring-offset);
    }
    50% {
      outline-width: var(--k3-focus-ring-active-width);
      outline-offset: var(--k3-focus-ring-offset);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .k3-focus-ring:focus-visible,
    .k3-focus-ring[data-k3-focus] {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    .k3-focus-ring:focus-visible,
    .k3-focus-ring[data-k3-focus] {
      outline: 2px solid Highlight;
      outline-offset: var(--k3-focus-ring-offset);
      animation: none;
    }
  }
`;

/**
 * Escape hatch when an ancestor uses 'overflow: hidden|auto' (morph clip,
 * k3-scroll). z-index alone cannot paint past that clip.
 *
 * ```ts
 * static styles = [hostReset, focusRingStyles, focusRingEscapeStyles, myStyles];
 * // <div class="group k3-focus-escape"> or <ol class="list k3-scroll k3-focus-escape">
 * ```
 */
export const focusRingEscapeStyles = css`
  :host {
    --k3-focus-ring-outset: calc(
      var(--k3-focus-ring-active-width, 6px) + var(--k3-focus-ring-offset, 2px)
    );
  }

  :host(:focus-within) {
    position: relative;
    z-index: 5;
  }

  .k3-focus-escape {
    box-sizing: border-box;
    padding: var(--k3-focus-ring-outset);
    margin: calc(-1 * var(--k3-focus-ring-outset));
  }

  /*
   * Focus wins over morph / scroll clip. Specificity beats '.k3-scroll'
   * (overflow-x: hidden clips the ring on all axes).
   */
  .k3-focus-escape:focus-within {
    overflow: visible;
    overflow-x: visible;
    overflow-y: visible;
  }
`;