import { css } from 'lit';
import { edgeScrollbarStyles } from '../../core/index.js';

export const adaptiveLayoutStyles = [
  edgeScrollbarStyles,
  css`
    :host {
      display: block;
      box-sizing: border-box;
      min-height: 12rem;
      --k3-adaptive-list-min: min(22rem, 42%);
      --k3-adaptive-pane-gap: var(--k3-sys-spacing-space200, 1rem);
    }
    :host([hidden]) {
      display: none !important;
    }
    .root {
      display: grid;
      width: 100%;
      height: 100%;
      min-height: inherit;
      gap: var(--k3-adaptive-pane-gap);
      box-sizing: border-box;
    }
    .pane {
      min-width: 0;
      min-height: 0;
      overflow: auto;
    }
    .pane.k3-scroll {
      overflow: auto;
    }

    /* list-detail — side by side medium+ */
    :host([variant='list-detail']) .root {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr);
    }
    :host([variant='list-detail'][data-window='medium']) .root,
    :host([variant='list-detail'][data-window='expanded']) .root {
      grid-template-columns: var(--k3-adaptive-list-min) minmax(0, 1fr);
    }
    :host([variant='list-detail'][data-window='compact'][show='list']) .pane-detail {
      display: none;
    }
    :host([variant='list-detail'][data-window='compact'][show='detail']) .pane-list {
      display: none;
    }

    /* supporting-pane */
    :host([variant='supporting-pane']) .root {
      grid-template-columns: minmax(0, 1fr);
    }
    :host([variant='supporting-pane'][data-window='medium']) .root,
    :host([variant='supporting-pane'][data-window='expanded']) .root {
      grid-template-columns: minmax(0, 1fr) minmax(16rem, 28%);
    }
    :host([variant='supporting-pane'][data-window='compact']) .pane-supporting {
      display: none;
    }
    :host([variant='supporting-pane'][data-window='compact'][data-supporting-overlay]) .pane-supporting {
      display: block;
      position: fixed;
      inset: auto 0 0 0;
      max-height: min(70vh, 28rem);
      z-index: 12;
      border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem)
        var(--k3-sys-shape-corner-extra-large, 1.75rem) 0 0;
      background: var(--k3-sys-color-surface-container-high);
      box-shadow: var(--k3-sys-elevation-level3);
      padding: var(--k3-sys-spacing-space200, 1rem);
    }

    /* feed — column count grows with window */
    :host([variant='feed']) .root {
      display: block;
    }
    :host([variant='feed']) .pane-feed {
      column-gap: var(--k3-layout-gutter, var(--k3-sys-spacing-space100, 0.5rem));
      columns: 1;
    }
    :host([variant='feed'][data-window='medium']) .pane-feed {
      columns: 2;
    }
    :host([variant='feed'][data-window='expanded']) .pane-feed {
      columns: 3;
    }
    :host([variant='feed']) ::slotted(*) {
      break-inside: avoid;
      margin-block-end: var(--k3-layout-gutter, var(--k3-sys-spacing-space100, 0.5rem));
    }
  `,
];