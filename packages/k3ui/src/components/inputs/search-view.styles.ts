import { css } from 'lit';
import { edgeScrollbarStyles } from '../../core/index.js';

export const searchViewStyles = [
  edgeScrollbarStyles,
  css`
    :host {
      display: contents;
    }
    .layer {
      position: fixed;
      inset: 0;
      z-index: 1100;
      display: flex;
      flex-direction: column;
      background: var(--k3-sys-color-surface);
      color: var(--k3-sys-color-on-surface);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition:
        opacity var(--k3-sys-motion-duration-effects-medium, 250ms)
          var(--k3-sys-motion-easing-effects, ease),
        visibility 0ms linear var(--k3-sys-motion-duration-effects-medium, 250ms);
    }
    .layer.open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transition:
        opacity var(--k3-sys-motion-duration-effects-medium, 250ms)
          var(--k3-sys-motion-easing-effects, ease),
        visibility 0ms;
    }
    .header {
      display: flex;
      align-items: center;
      gap: var(--k3-sys-spacing-space100, 0.5rem);
      flex: 0 0 auto;
      padding: var(--k3-sys-spacing-space150, 0.75rem) var(--k3-sys-spacing-space200, 1rem);
      border-block-end: 1px solid var(--k3-sys-color-outline-variant);
    }
    .search-host {
      flex: 1 1 auto;
      min-width: 0;
    }
    .body {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      padding: var(--k3-sys-spacing-space200, 1rem);
    }
    .body.k3-scroll {
      overflow: auto;
    }
  `,
];