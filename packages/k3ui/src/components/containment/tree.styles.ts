import { css } from 'lit';
import { edgeScrollbarStyles } from '../../core/index.js';

/** Host tree — plain scrollport (M3 Expressive 'tree' parity). */
export const treeStyles = [
  edgeScrollbarStyles,
  css`
    :host {
      --k3-tree-scrollbar-width: var(--k3-scroll-size, 0.375rem);
      --k3-tree-scrollbar-color: color-mix(
        in srgb,
        var(--k3-sys-color-on-surface) 40%,
        transparent
      );
      /* Inherited by k3-tree-item (replaces :host-context density). */
      --k3-tree-item-height: 3rem;
      display: block;
      outline: none;
      min-height: 0;
      --k3-scroll-size: var(--k3-tree-scrollbar-width);
      color: var(--k3-sys-color-on-surface);
    }
    :host([density='-1']),
    :host([density='compact']) {
      --k3-tree-item-height: 2.5rem;
    }
    :host([density='-2']) {
      --k3-tree-item-height: 2.25rem;
    }
    :host([density='-3']) {
      --k3-tree-item-height: 2rem;
    }
    :host(.k3-scroll) {
      overflow-x: hidden;
      overflow-y: auto;
    }
    :host([hidden]) {
      display: none !important;
    }
    .base {
      contain: layout style;
      width: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      min-height: inherit;
      box-sizing: border-box;
    }
  `,
];
