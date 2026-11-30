import { css } from 'lit';

/**
 * Tree item chrome — mirrors M3E `m3e-tree-item` (secondaryContainer selected,
 * label-large, density height, level indent, chevron rotate).
 */
export const treeItemStyles = css`
  :host {
    display: block;
    flex: none;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    /* Density: 0→48 · -1→40 · -2→36 · -3→32 (same ladder as k3-menu) */
    --k3-tree-item-height: 3rem;
  }
  :host([hidden]) {
    display: none !important;
  }
  :host-context(k3-tree[density='-1']),
  :host-context(k3-tree[density='compact']),
  :host([density='-1']),
  :host([density='compact']) {
    --k3-tree-item-height: 2.5rem;
  }
  :host-context(k3-tree[density='-2']),
  :host([density='-2']) {
    --k3-tree-item-height: 2.25rem;
  }
  :host-context(k3-tree[density='-3']),
  :host([density='-3']) {
    --k3-tree-item-height: 2rem;
  }

  .base {
    contain: layout style;
    display: flex;
    align-items: center;
    position: relative;
    box-sizing: border-box;
    height: var(--k3-tree-item-height, 3rem);
    padding-inline-start: var(
      --k3-tree-item-leading-space,
      var(--k3-sys-spacing-space200, 1rem)
    );
    padding-inline-end: var(
      --k3-tree-item-trailing-space,
      var(--k3-sys-spacing-space200, 1rem)
    );
    padding-block-start: var(--k3-tree-item-top-space, var(--k3-sys-spacing-space100, 0.5rem));
    padding-block-end: var(--k3-tree-item-bottom-space, var(--k3-sys-spacing-space100, 0.5rem));
    border-radius: var(--k3-tree-item-shape, var(--k3-sys-shape-corner-none, 0));
    font-size: var(--k3-tree-item-font-size, var(--k3-sys-typescale-label-large-size, 0.875rem));
    font-weight: var(
      --k3-tree-item-font-weight,
      var(--k3-sys-typescale-label-large-weight, 500)
    );
    line-height: var(
      --k3-tree-item-line-height,
      var(--k3-sys-typescale-label-large-line-height, 1.25rem)
    );
    letter-spacing: var(
      --k3-tree-item-tracking,
      var(--k3-sys-typescale-label-large-tracking, 0.00625rem)
    );
    color: var(--k3-tree-item-label-color, var(--k3-sys-color-on-surface-variant));
    transition:
      color var(--k3-sys-motion-duration-short4, 200ms) var(--k3-sys-motion-easing-standard, ease),
      background-color var(--k3-sys-motion-duration-short4, 200ms)
        var(--k3-sys-motion-easing-standard, ease);
  }
  :host(:not([disabled])) .base {
    cursor: pointer;
  }
  :host([disabled]) .base {
    color: color-mix(
      in srgb,
      var(--k3-tree-item-disabled-color, var(--k3-sys-color-on-surface))
        var(--k3-tree-item-disabled-color-opacity, 38%),
      transparent
    );
    pointer-events: none;
  }
  :host([selected]:not([disabled])) .base {
    color: var(--k3-tree-item-selected-label-color, var(--k3-sys-color-on-secondary-container));
    background-color: var(
      --k3-tree-item-selected-container-color,
      var(--k3-sys-color-secondary-container)
    );
  }
  :host([selected]:not([disabled])) .base.k3-state-layer::after {
    background: var(
      --k3-tree-item-selected-container-hover-color,
      var(--k3-sys-color-on-secondary-container)
    );
  }
  :host(:not([selected]):not([disabled])) .base.k3-state-layer::after {
    background: var(
      --k3-tree-item-unselected-container-hover-color,
      var(--k3-sys-color-on-surface)
    );
  }
  :host([data-active][data-focus-visible]:not([disabled])) .base {
    outline: 3px solid var(--k3-sys-color-secondary);
    outline-offset: 2px;
  }

  .inset {
    margin-inline-start: calc(
      var(--k3-tree-item-inset, var(--k3-sys-spacing-space400, 2rem)) *
        var(--k3-tree-item-level, 0)
    );
  }

  /*
   * Toggle column — always present when the tree has any expandable node
   * (--k3-tree-toggle-display on k3-tree), or when this item has children.
   * Leaves keep the slot (visibility:hidden) so labels stay aligned.
   */
  .toggle {
    flex: none;
    display: var(--k3-tree-toggle-display, none);
    align-items: center;
    justify-content: center;
    width: var(--k3-tree-item-icon-size, 1.5rem);
    height: var(--k3-tree-item-icon-size, 1.5rem);
    margin-inline-end: var(
      --k3-tree-item-toggle-label-space,
      var(--k3-sys-spacing-space100, 0.5rem)
    );
    color: inherit;
  }
  :host([data-with-items]) .toggle {
    display: inline-flex;
  }
  :host(:not([data-with-items])) .toggle {
    visibility: hidden;
  }
  .toggle-icon,
  ::slotted([slot='toggle-icon']),
  ::slotted([slot='open-toggle-icon']),
  ::slotted([slot='icon']),
  ::slotted([slot='selected-icon']) {
    width: 1em;
    height: 1em;
    font-size: var(--k3-tree-item-icon-size, 1.5rem);
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  /* Default chevron — Material Symbols (not Google Sans inherit) */
  .toggle-icon {
    font-family: var(
      --k3-sys-icon-font-family,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-weight: 400;
    font-style: normal;
    font-feature-settings: 'liga';
    font-variation-settings:
      'FILL' 0,
      'wght' 400,
      'GRAD' 0,
      'opsz' 24;
    transition: transform var(--k3-sys-motion-duration-medium1, 250ms)
      var(--k3-sys-motion-easing-standard, ease);
  }
  :host([open]) .toggle-icon {
    transform: rotate(90deg);
  }
  :host([data-with-open-toggle][open]) slot[name='toggle-icon'],
  :host([data-with-open-toggle]:not([open])) slot[name='open-toggle-icon'] {
    display: none;
  }

  .checkbox {
    flex: none;
    display: inline-flex;
    align-items: center;
    margin-inline-end: var(
      --k3-tree-item-checkbox-label-space,
      var(--k3-sys-spacing-space100, 0.5rem)
    );
  }
  :host(:not([data-multi])) .checkbox {
    display: none;
  }
  .checkbox k3-checkbox {
    /* Shrink touch chrome — row is the hit target */
    --k3-sys-touch-target: 2rem;
  }

  .icon {
    flex: none;
    display: none;
    align-items: center;
    justify-content: center;
    margin-inline-end: var(
      --k3-tree-item-icon-label-space,
      var(--k3-sys-spacing-space100, 0.5rem)
    );
    color: inherit;
  }
  :host([data-with-icon]) .icon {
    display: inline-flex;
  }
  :host([selected]:not([data-with-items]):not([data-multi])) slot[name='icon']:not(:empty)
    ~ * {
    /* selected-icon takes over when present — handled in template */
  }

  .label {
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    position: relative;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }
  ::slotted(a[slot='label']) {
    all: unset;
    cursor: inherit;
  }

  .group {
    display: block;
  }
  :host(:not([data-with-items])) .group,
  :host(:not([open])) .group {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .base,
    .toggle-icon {
      transition: none !important;
    }
  }
  @media (forced-colors: active) {
    :host([disabled]) .base {
      color: GrayText;
    }
    :host([selected]:not([disabled]):not([data-multi])) .base {
      color: Highlight;
      background: Canvas;
      outline: 1px solid Highlight;
    }
  }
`;
