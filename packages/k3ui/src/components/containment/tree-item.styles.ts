import { css } from 'lit';

/**
 * Tree item chrome — file-explorer row (VS Code / Cursor) on k3ui tokens:
 * - 26px rows, 18px indent, 24px Material Icon Theme icons, 16px chevron
 * - SVG elbow connectors (2px, 50% opacity), mirrored in RTL
 * - body-medium **emphasized** in the code face (JetBrains Mono), tracking -0.06em
 * - Material 3 Expressive springs (chevron · checkbox · group height in JS)
 * Roomy M3 densities ('0' … '-3') keep their 48 → 32px heights.
 */
export const treeItemStyles = css`
  :host {
    display: block;
    flex: none;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }
  :host([hidden]) {
    display: none !important;
  }
  /* Item-level density overrides (the tree host sets the inherited default). */
  :host([density='0']) {
    --k3-tree-item-height: 3rem;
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

  .base {
    contain: layout style;
    display: flex;
    align-items: center;
    position: relative;
    box-sizing: border-box;
    height: var(--k3-tree-item-height, 1.625rem);
    padding-inline-start: var(--k3-tree-item-leading-space, 0.5rem);
    padding-inline-end: var(--k3-tree-item-trailing-space, 0.75rem);
    padding-block-start: var(--k3-tree-item-top-space, 0);
    padding-block-end: var(--k3-tree-item-bottom-space, 0);
    border-radius: var(--k3-tree-item-shape, var(--k3-sys-shape-corner-none, 0));
    font-family: var(
      --k3-tree-item-font-family,
      var(
        --k3-ref-typeface-code,
        'JetBrains Mono',
        ui-monospace,
        SFMono-Regular,
        Menlo,
        Consolas,
        monospace
      )
    );
    font-size: var(--k3-tree-item-font-size, var(--k3-sys-typescale-body-medium-size, 0.875rem));
    font-weight: var(
      --k3-tree-item-font-weight,
      var(--k3-sys-typescale-body-medium-emphasized-weight, 500)
    );
    line-height: var(
      --k3-tree-item-line-height,
      var(--k3-sys-typescale-body-medium-line-height, 1.25rem)
    );
    letter-spacing: var(--k3-tree-item-tracking, -0.06em);
    color: var(--k3-tree-item-label-color, var(--k3-sys-color-on-surface));
    white-space: nowrap;
    transition:
      color var(--k3-sys-motion-duration-effects-fast, 150ms)
        var(--k3-sys-motion-easing-effects, ease),
      background-color var(--k3-sys-motion-duration-effects-fast, 150ms)
        var(--k3-sys-motion-easing-effects, ease);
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
  /* Single selection paints the row; multi selection lives in the checkbox only. */
  :host([selected]:not([disabled]):not([data-multi])) .base {
    color: var(--k3-tree-item-selected-label-color, var(--k3-sys-color-on-secondary-container));
    background-color: var(
      --k3-tree-item-selected-container-color,
      var(--k3-sys-color-secondary-container)
    );
  }
  :host([selected]:not([disabled]):not([data-multi])) .base.k3-state-layer::after {
    background: var(
      --k3-tree-item-selected-container-hover-color,
      var(--k3-sys-color-on-secondary-container)
    );
  }
  :host(:not([selected]):not([disabled])) .base.k3-state-layer::after,
  :host([data-multi]:not([disabled])) .base.k3-state-layer::after {
    background: var(
      --k3-tree-item-unselected-container-hover-color,
      var(--k3-sys-color-on-surface)
    );
  }
  :host([data-active][data-focus-visible]:not([disabled])) .base {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: -2px;
  }

  .inset {
    flex: none;
    margin-inline-start: calc(var(--k3-tree-item-inset, 1.125rem) * var(--k3-tree-item-level, 0));
  }

  .content {
    display: flex;
    align-items: center;
    flex: 1 1 auto;
    min-width: 0;
  }

  /* ── Connectors (SVG) ─────────────────────────────────────────────── */
  .connectors {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    overflow: visible;
    pointer-events: none;
    opacity: var(--k3-tree-connector-opacity, 0.5);
  }
  /* SVG is drawn left-to-right; mirror it inside its inline-start box in RTL. */
  :host([data-rtl]) .connectors {
    transform: scaleX(-1);
  }
  .connectors path {
    fill: none;
    stroke: var(--k3-tree-connector-color, var(--k3-sys-color-outline));
    stroke-width: var(--k3-tree-connector-width, 2px);
    shape-rendering: crispEdges;
  }
  .connectors .elbow {
    stroke-dasharray: 1;
  }
  .base:hover .connectors .elbow {
    stroke: var(--k3-tree-connector-hover-color, var(--k3-sys-color-on-surface-variant));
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
    width: var(--k3-tree-item-toggle-size, 1rem);
    height: var(--k3-tree-item-toggle-size, 1rem);
    margin-inline-end: var(--k3-tree-item-toggle-label-space, 0.125rem);
    color: var(--k3-tree-item-toggle-color, var(--k3-sys-color-on-surface-variant));
  }
  :host([data-with-items]) .toggle,
  :host([lazy]) .toggle {
    display: inline-flex;
  }
  :host(:not([data-with-items]):not([lazy])) .toggle {
    visibility: hidden;
  }
  .toggle-icon,
  ::slotted([slot='toggle-icon']),
  ::slotted([slot='open-toggle-icon']) {
    width: 1em;
    height: 1em;
    font-size: var(--k3-tree-item-toggle-size, 1rem);
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  /* Default chevron — Material Symbols (not the label face). */
  .toggle-icon {
    font-family: var(
      --k3-sys-icon-font-family,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-weight: 400;
    font-style: normal;
    letter-spacing: normal;
    font-feature-settings: 'liga';
    font-variation-settings:
      'FILL' 0,
      'wght' 400,
      'GRAD' 0,
      'opsz' 20;
    /* Spatial-fast spring — the chevron bounces past 90° and settles. */
    transition: transform var(--k3-sys-motion-duration-spatial-fast, 350ms)
      var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9));
  }
  .toggle-icon.error {
    color: var(--k3-sys-color-error);
    transition: none;
  }
  /* RTL: chevron points to the inline start (left) and still turns down when open. */
  :host([data-rtl]) .toggle-icon:not(.error) {
    transform: rotate(180deg);
  }
  :host([open]) .toggle-icon:not(.error),
  :host([open][data-rtl]) .toggle-icon:not(.error) {
    transform: rotate(90deg);
  }
  :host([data-with-open-toggle][open]) slot[name='toggle-icon'],
  :host([data-with-open-toggle]:not([open])) slot[name='open-toggle-icon'] {
    display: none;
  }
  .spinner {
    --k3-loading-size: var(--k3-tree-item-toggle-size, 1rem);
  }

  .checkbox {
    flex: none;
    display: inline-flex;
    align-items: center;
    margin-inline-end: var(--k3-tree-item-checkbox-label-space, 0.25rem);
  }
  :host(:not([data-multi])) .checkbox {
    display: none;
  }
  .checkbox k3-checkbox {
    /* Fit the dense row — the whole row is the hit target. */
    --k3-sys-touch-target: var(--k3-tree-item-checkbox-target, 1.5rem);
  }

  .icon {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--k3-tree-item-icon-size, 1.5rem);
    height: var(--k3-tree-item-icon-size, 1.5rem);
    margin-inline-end: var(--k3-tree-item-icon-label-space, 0.375rem);
    color: inherit;
  }
  :host([data-no-icon]) .icon {
    display: none;
  }
  .theme-icon {
    width: 100%;
    height: 100%;
    display: block;
  }
  .theme-icon:not([src]) {
    visibility: hidden;
  }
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

  /*
   * File names keep their own direction inside an RTL tree ('.github' never
   * becomes 'github.'); the box hugs the text so it stays next to the icon.
   */
  .label {
    flex: 0 1 auto;
    display: block;
    position: relative;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
    unicode-bidi: plaintext;
  }
  ::slotted(a[slot='label']) {
    all: unset;
    cursor: inherit;
  }

  .group {
    display: block;
  }
  :host(:not([data-with-items])) .group,
  :host(:not([open]):not([data-closing])) .group {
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
    .connectors path {
      stroke: CanvasText;
    }
  }
`;
