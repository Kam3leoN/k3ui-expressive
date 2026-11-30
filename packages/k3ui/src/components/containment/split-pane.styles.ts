import { css } from 'lit';
import { edgeScrollbarStyles, stateLayerStyles } from '../../core/index.js';

/** Styles for `k3-split-pane` — M3E drag-handle chrome. */
export const splitPaneStyles = [
  stateLayerStyles,
  edgeScrollbarStyles,
  css`
    :host {
      display: block;
      --k3-split-pane-drag-handle-container-width: 1.5rem; /* 24 */
      --k3-split-pane-drag-handle-width: 0.25rem; /* 4 */
      --k3-split-pane-drag-handle-height: 3rem; /* 48 */
      --k3-split-pane-drag-handle-pressed-width: 0.75rem; /* 12 */
      --k3-split-pane-drag-handle-pressed-height: 3.25rem; /* 52 */
      --k3-split-pane-drag-handle-color: var(--k3-sys-color-outline);
      --k3-split-pane-drag-handle-pressed-color: var(--k3-sys-color-on-surface);
      --k3-split-pane-drag-handle-shape: var(--k3-sys-shape-corner-full, 999px);
      --k3-split-pane-drag-handle-pressed-shape: var(--k3-sys-shape-corner-medium, 0.75rem);
      min-block-size: 12rem;
    }
    :host([hidden]) {
      display: none !important;
    }
    .base {
      contain: layout style;
      display: flex;
      width: 100%;
      height: 100%;
      min-height: inherit;
      overflow: hidden;
      box-sizing: border-box;
    }
    :host(:not([data-vertical])) .base {
      flex-direction: row;
    }
    :host([data-vertical]) .base {
      flex-direction: column;
    }
    .start,
    .end {
      min-width: 0;
      min-height: 0;
      overflow: auto;
    }
    .start.k3-scroll,
    .end.k3-scroll {
      overflow: auto;
    }
    /*
     * Start pane % of the track; end takes leftover.
     * End MUST use flex-basis 0 (not auto) — otherwise content width blocks
     * collapse at value=100 (leading could shrink to 0, trailing could not).
     */
    :host([data-with-start][data-with-end]) .start {
      flex: 0 1
        calc(
          var(--k3-split-pane-value, 50%) -
            calc(var(--k3-split-pane-drag-handle-container-width) / 2)
        );
    }
    :host(:not([data-with-end])) .start {
      flex: 1 1 auto;
    }
    :host([data-with-end]) .end {
      flex: 1 1 0%;
      min-width: 0;
      min-height: 0;
    }
    :host(:not([data-with-end])) .end,
    :host(:not([data-with-start])) .start {
      display: none;
    }
    /* Collapsed pane (value 0 / 100) — M3E hides content, handle stays */
    .start[inert],
    .end[inert] {
      visibility: hidden;
    }
    .drag-handle {
      contain: layout style;
      flex: none;
      display: flex;
      align-items: center;
      justify-content: center;
      outline: none;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      position: relative;
    }
    :host(:not([data-with-start])),
    :host(:not([data-with-end])) {
      /* hide handle when a pane is missing */
    }
    :host(:not([data-with-start])) .drag-handle,
    :host(:not([data-with-end])) .drag-handle {
      display: none;
    }
    :host(:not([disabled]):not([data-pressed])) .drag-handle {
      cursor: grab;
    }
    :host([data-pressed]:not([disabled])) .drag-handle {
      cursor: grabbing;
    }
    :host([disabled]) .drag-handle {
      cursor: default;
      opacity: 0.38;
    }
    :host(:not([data-vertical])) .drag-handle {
      flex-direction: column;
      width: var(--k3-split-pane-drag-handle-container-width);
    }
    :host([data-vertical]) .drag-handle {
      height: var(--k3-split-pane-drag-handle-container-width);
      width: 100%;
    }
    .handle {
      position: relative;
      background-color: var(--k3-split-pane-drag-handle-color);
      border-radius: var(--k3-split-pane-drag-handle-shape);
      transition:
        background-color var(--k3-sys-motion-duration-short4, 200ms)
          var(--k3-sys-motion-easing-standard, ease),
        width var(--k3-sys-motion-duration-spatial-fast, 350ms)
          var(--k3-sys-motion-easing-expressive-spatial, ease),
        height var(--k3-sys-motion-duration-spatial-fast, 350ms)
          var(--k3-sys-motion-easing-expressive-spatial, ease);
    }
    :host([data-pressed]) .handle {
      background-color: var(--k3-split-pane-drag-handle-pressed-color);
      border-radius: var(--k3-split-pane-drag-handle-pressed-shape);
    }
    :host(:not([data-vertical]):not([data-pressed])) .handle {
      width: var(--k3-split-pane-drag-handle-width);
      height: var(--k3-split-pane-drag-handle-height);
    }
    :host(:not([data-vertical])[data-pressed]) .handle {
      width: var(--k3-split-pane-drag-handle-pressed-width);
      height: var(--k3-split-pane-drag-handle-pressed-height);
    }
    :host([data-vertical]:not([data-pressed])) .handle {
      width: var(--k3-split-pane-drag-handle-height);
      height: var(--k3-split-pane-drag-handle-width);
    }
    :host([data-vertical][data-pressed]) .handle {
      width: var(--k3-split-pane-drag-handle-pressed-height);
      height: var(--k3-split-pane-drag-handle-pressed-width);
    }
    .touch {
      position: absolute;
      inset: 0;
      margin: auto;
      width: 3rem;
      height: 3rem;
      touch-action: none;
    }
    .drag-handle:focus-visible .handle {
      outline: 3px solid var(--k3-sys-color-secondary);
      outline-offset: 2px;
    }
    .drag-handle.k3-state-layer::after {
      background: var(--k3-sys-color-on-surface);
    }
    @media (prefers-reduced-motion: reduce) {
      .handle {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      .handle {
        background-color: ButtonText;
      }
    }
  `,
];
