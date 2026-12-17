import { css, type CSSResultGroup } from 'lit';
import { enterScaleY } from '../../motion/enter.js';

/**
 * Styles for 'k3-menu-item' — row, divider, gap marker, submenu flyout.
 *
 * Vertical : item 48 · pad 12 · icon↔label 8 · hover 4 · selected 12.
 * Baseline: full-bleed radius 0 (CSS vars on k3-menu[variant=baseline], inherited).
 * Flyout enter via shared 'enterScaleY' (Material 3 Expressive scaleY + spatial spring).
 */
export const menuItemStyles: CSSResultGroup = [
  /*
   * Origin is set per flyout via [data-origin] after geometry place — do not
   * hardcode 'top left' here (RTL / flip-to-start would scale from the wrong edge).
   */
  enterScaleY('.flyout', ':host([submenu-open]) .flyout[data-placed]'),
  css`
  :host {
    position: relative;
    display: block;
    box-sizing: border-box;
    /*
     * Parent menu / flyout are width:max-content. width:100% can't resolve
     * against an indefinite CB → each host shrink-wraps to its own label, so
     * short items leave a hover gap on the inline-end (long siblings OK).
     * min-width:100% + width:auto stretches every item to the widest sibling.
     */
    width: auto;
    min-width: 100%;
    align-self: stretch;
    --k3-menu-item-h: var(--k3-menu-density-item-h, 3rem);
    /*
     * Own the row radius from the menu mid token — never inherit a sibling
     * parent's first/last/connected '--k3-menu-item-radius' into this host
     * (that leaked into flyout rows). Connected ::slotted may still override
     * this on direct menu children (higher specificity). Never --x: var(--x).
     */
    --k3-menu-item-radius: var(
      --k3-menu-row-radius,
      var(--k3-sys-shape-corner-extra-small, 0.25rem)
    );
  }

  /*
   * Hover edge morph (Material 3 Expressive vertical) — middle stays 4dp.
   * First / last (incl. against divider="gap") → 12 on the outer end.
   * Paint '.item' only (not a host custom property). Baseline zeros
   * '--k3-menu-item-radius-edge-*'. Connected menus skip data-menu-edge.
   */
  :host([data-menu-edge='first']) .item,
  :host([data-menu-edge='gap-first']) .item {
    border-radius: var(
      --k3-menu-item-radius-edge-first,
      var(--k3-sys-shape-corner-medium) var(--k3-sys-shape-corner-medium)
        var(--k3-sys-shape-corner-extra-small) var(--k3-sys-shape-corner-extra-small)
    ); /* 12 12 4 4 */
  }
  :host([data-menu-edge='last']) .item,
  :host([data-menu-edge='gap-last']) .item {
    border-radius: var(
      --k3-menu-item-radius-edge-last,
      var(--k3-sys-shape-corner-extra-small) var(--k3-sys-shape-corner-extra-small)
        var(--k3-sys-shape-corner-medium) var(--k3-sys-shape-corner-medium)
    ); /* 4 4 12 12 */
  }
  :host([data-menu-edge='only']) .item,
  :host([data-menu-edge='gap-only-start']) .item,
  :host([data-menu-edge='gap-only-end']) .item,
  :host([data-menu-edge='gap-only-mid']) .item {
    border-radius: var(
      --k3-menu-item-radius-edge-only,
      var(--k3-sys-shape-corner-medium)
    ); /* 12 */
  }

  :host([divider]),
  :host([gap]),
  :host([header]) {
    pointer-events: none;
  }

  /*
   * Section header — Compose DropdownMenuGroupLabel.
   * No state layer, no hover fill, no focus ring.
   */
  .header {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    min-height: var(--k3-menu-item-h, 3rem);
    padding: var(--k3-menu-item-pad-block, 0) var(--k3-menu-item-pad-inline, 0.75rem);
    color: var(--k3-sys-color-on-surface-variant);
    font-family: var(--k3-ref-typeface-plain, inherit);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    letter-spacing: var(--k3-sys-typescale-label-large-tracking, 0.00625rem);
    line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
    text-align: start;
    user-select: none;
    cursor: default;
  }

  /* Divider — 1dp line · band 8 (vertical) · baseline overrides band to 1px */
  .divider {
    box-sizing: border-box;
    height: var(--k3-menu-divider-band, 0.5rem);
    margin: 0;
    padding: 0;
    border: 0;
    background: linear-gradient(
        var(--k3-sys-color-outline-variant),
        var(--k3-sys-color-outline-variant)
      )
      center / auto 1px no-repeat;
    background-clip: content-box;
    padding-inline: var(--k3-menu-divider-inset, 0.75rem);
  }

  /*
   * Gap marker — removed when menu promotes siblings into elevated
   * surfaces (2dp transparent gap · each surface keeps pad 4).
   */
  .gap {
    height: 0.125rem; /* 2 — fallback if not normalized */
    margin: 0;
    padding: 0;
    flex-shrink: 0;
  }

  .item {
    display: flex;
    align-items: center;
    gap: var(--k3-menu-item-gap, 0.5rem);
    box-sizing: border-box;
    width: 100%;
    min-height: var(--k3-menu-item-h);
    height: var(--k3-menu-item-h);
    padding: var(--k3-menu-item-pad-block, 0) var(--k3-menu-item-pad-inline, 0.75rem);
    border: 0;
    border-radius: var(--k3-menu-item-radius, var(--k3-sys-shape-corner-extra-small));
    background: transparent;
    color: var(--k3-menu-item-fg, var(--k3-sys-color-on-surface));
    font-family: var(--k3-ref-typeface-plain, inherit);
    /* M3 menu label — label-large / 500 (not body-large / 400) */
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    letter-spacing: var(--k3-sys-typescale-label-large-tracking, 0.00625rem);
    line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
    text-align: start;
    cursor: pointer;
    /* short2 — short4 left a hover trail when sweeping the parent list */
    transition:
      border-radius var(--k3-sys-motion-duration-short2, 100ms)
        var(--k3-sys-motion-easing-expressive-spatial),
      background-color var(--k3-sys-motion-duration-short2, 100ms)
        var(--k3-sys-motion-easing-expressive-effects);
  }

  .item:hover {
    outline: none;
  }

  /*
   * Focus — visible keyboard state layer.
   * Shared k3-state-layer hides focus (nav destinations); menus need it.
   */
  .item:focus-visible {
    outline: none;
  }
  .item:focus-visible::after {
    opacity: var(--k3-sys-state-focus-opacity, 0.12);
  }

  /* Selected — 12dp all corners + tertiary fill */
  :host([selected]) .item {
    background: var(--k3-menu-item-selected-bg, var(--k3-sys-color-tertiary-container));
    color: var(--k3-menu-item-selected-fg, var(--k3-sys-color-on-tertiary-container));
    border-radius: var(
      --k3-menu-item-radius-selected,
      var(--k3-sys-shape-corner-medium)
    );
  }

  /*
   * Submenu open — same fill as selected, but keep first/last hover radii
   * (e.g. last → 4 top · 12 bottom). Drop fill immediately on data-closing so
   * sweeping parents does not leave a tertiary trail while the flyout exits
   * (children hover already uses short2 only — match that snap).
   */
  :host([submenu-open]:not([selected]):not([data-closing])) .item {
    background: var(--k3-menu-item-selected-bg, var(--k3-sys-color-tertiary-container));
    color: var(--k3-menu-item-selected-fg, var(--k3-sys-color-on-tertiary-container));
  }
  :host([submenu-open]:not([selected]):not([data-closing])) .icon,
  :host([submenu-open]:not([selected]):not([data-closing])) .supporting {
    color: inherit;
  }

  :host([disabled]) .item {
    opacity: 0.38;
    pointer-events: none;
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--k3-menu-item-icon, 1.25rem);
    height: var(--k3-menu-item-icon, 1.25rem);
    font-size: var(--k3-menu-item-icon, 1.25rem);
    color: var(--k3-menu-item-icon-fg, var(--k3-sys-color-on-surface-variant));
    flex-shrink: 0;
  }
  .icon:not(.has) {
    display: none;
  }
  :host([selected]) .icon {
    color: inherit;
  }
  ::slotted([slot='icon']) {
    display: inline-flex !important;
    place-items: center !important;
    box-sizing: border-box !important;
    width: var(--k3-menu-item-icon, 1.25rem) !important;
    height: var(--k3-menu-item-icon, 1.25rem) !important;
    font-size: var(--k3-menu-item-icon, 1.25rem) !important;
    line-height: 1 !important;
    overflow: hidden !important;
    font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif !important;
    font-feature-settings: 'liga' !important;
    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24 !important;
  }
  /* Flag / image icons — square crop + 4dp radius, no MS ligature force */
  ::slotted(img[slot='icon']),
  ::slotted(.flag-icon) {
    display: block !important;
    object-fit: cover !important;
    overflow: hidden !important;
    border-radius: 0.25rem !important; /* 4dp */
    font-family: inherit !important;
    font-size: 0 !important;
    color: transparent !important;
    line-height: 0 !important;
  }

  .label {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0.125rem; /* 2 — label ↔ supporting */
    flex: 1 1 auto;
    min-width: 0;
  }
  /* Primary line — title + optional badge stay on one row */
  .label > span:first-child {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem; /* 8 */
    min-width: 0;
  }
  .supporting {
    font-size: var(--k3-sys-typescale-body-small-size, 0.75rem);
    font-weight: 400;
    line-height: var(--k3-sys-typescale-body-small-line-height, 1rem);
    letter-spacing: var(--k3-sys-typescale-body-small-tracking, 0.025rem);
    color: var(--k3-menu-item-icon-fg, var(--k3-sys-color-on-surface-variant));
    opacity: 0.72; /* secondary gloss — quieter than label */
  }
  .supporting:not(.has) {
    display: none;
  }
  :host([selected]) .supporting {
    color: inherit;
    opacity: 0.8;
  }
  /*
   * Two-line item (slot supporting-text) — M3 allows this; caution is about
   * nested interactive controls, not a second text line.
   */
  :host([data-supporting]) .item {
    height: auto;
    min-height: max(3rem, var(--k3-menu-item-h));
    padding-block: 0.5rem; /* 8 — keep ≥48 hit target with two lines */
  }

  .trailing {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem; /* 8 — shortcut↔chevron */
    flex: 0 0 auto;
    margin-inline-start: auto;
    font-size: var(--k3-sys-typescale-label-small-size, 0.6875rem);
    color: var(--k3-menu-item-icon-fg, var(--k3-sys-color-on-surface-variant));
  }
  .trailing:not(.has) {
    display: none;
  }
  .shortcut {
    font-size: var(--k3-sys-typescale-label-small-size, 0.6875rem);
    letter-spacing: 0.04em;
    white-space: nowrap;
    opacity: 0.8;
  }
  .chevron,
  .check {
    font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
    font-size: var(--k3-menu-item-icon, 1.25rem);
    line-height: 1;
    width: var(--k3-menu-item-icon, 1.25rem);
    text-align: center;
    font-variation-settings:
      'FILL' 0,
      'wght' 400,
      'GRAD' 0,
      'opsz' 20;
  }
  /* Submenu opens toward start in RTL — mirror the chevron */
  :host(:dir(rtl)) .chevron {
    transform: scaleX(-1);
  }

  /*
   * Submenu flyout — position:fixed; slightly overlaps parent .
   * Enter motion via shared enterScaleY (.flyout / [data-placed]).
   */
  .flyout {
    position: fixed;
    z-index: 70;
    box-sizing: border-box;
    width: max-content;
    /* Inherit root menu min-width so nested flyouts match the parent panel */
    min-width: var(--k3-menu-min-w, 7rem);
    max-width: min(var(--k3-menu-max-w, 17.5rem), 90vw);
    padding: var(--k3-menu-flyout-pad, 0.25rem) !important; /* 4 · 0 baseline */
    border-radius: var(--k3-menu-surface-radius, var(--k3-sys-shape-corner-large)); /* 16 */
    background: var(--k3-menu-bg, var(--k3-sys-color-surface-container-low));
    color: var(--k3-menu-fg, var(--k3-sys-color-on-surface));
    /* Inherit --k3-menu-elev from root menu (nav-rail level1) */
    box-shadow: var(--k3-menu-elev, var(--k3-sys-elevation-level1));
    /* Always flex — display:none kills enter/exit transitions */
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--k3-menu-flyout-gap, 0.125rem); /* 2 · 0 baseline */
    overflow-x: hidden;
    overflow-y: hidden; /* clip hover radii; .k3-scroll unlocks Y when capped */
    visibility: hidden;
    pointer-events: none;
    transition: visibility 0s linear var(--k3-sys-motion-duration-spatial-fast);
    --k3-scroll-track-inset: var(
      --k3-menu-surface-radius,
      var(--k3-sys-shape-corner-large, 1rem)
    );
  }
  /* Top-layer — UA inset/margin would fight fixed left/top (nested L3+) */
  .flyout[popover] {
    margin: 0;
    border: none;
    inset: unset;
  }
  /* Reinforce stretch — slotted hosts are the flex items (slot = contents) */
  .flyout ::slotted(k3-menu-item) {
    width: auto;
    min-width: 100%;
    align-self: stretch;
    box-sizing: border-box;
  }
  .flyout.k3-scroll {
    overflow-y: auto;
  }
  /* Beat enterScaleY('.flyout') transform-origin so flip/RTL matches geometry */
  .flyout[data-origin='end'],
  :host([submenu-open]) .flyout[data-origin='end'],
  :host([data-closing]) .flyout[data-origin='end'] {
    transform-origin: top right;
  }
  .flyout[data-origin='start'],
  :host([submenu-open]) .flyout[data-origin='start'],
  :host([data-closing]) .flyout[data-origin='start'] {
    transform-origin: top left;
  }
  :host([submenu-open]) .flyout,
  :host([data-closing]) .flyout[data-placed] {
    visibility: visible;
    transition: visibility 0s;
  }
  :host([submenu-open]:not([data-closing])) .flyout[data-placed] {
    pointer-events: auto;
  }
`,
];
