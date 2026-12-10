import { css, type CSSResultGroup } from 'lit';
import { enterSheetBottom, enterSheetSide } from '../../motion/enter.js';

/**
 * Styles for `k3-sheet`.
 *
 * Enter / exit: translateY (bottom) · translateX (side) via
 * {@link enterSheetBottom} / {@link enterSheetSide}
 * (open: spatial-default · close: effects-fast).
 * Fluid adds free-edge curve only — no height/width jelly squash.
 */
export const sheetStyles: CSSResultGroup = [
  enterSheetBottom('.sheet.bottom'),
  enterSheetSide('.sheet.side'),
  css`
      :host {
        display: contents;
      }
      .backdrop {
        position: fixed;
        /* Leave the fixed banner band clear (pushed / retracted with --k3-banner-offset) */
        inset: var(--k3-banner-offset, 0px) 0 0 0;
        background: rgb(0 0 0 / 0.32);
        opacity: 0;
        pointer-events: none;
        /*
         * Above fixed shell chrome (fab-menu 1100 · scroll-to-top 1090 ·
         * dial/rail 1050) so FABs never paint over the enter animation.
         */
        z-index: 1200;
        transition: opacity var(--k3-sys-motion-duration-effects-fast, 150ms)
          var(--k3-sys-motion-easing-effects, var(--k3-sys-motion-easing-expressive-effects));
      }
      .backdrop.open {
        opacity: 1;
        pointer-events: auto;
        transition: opacity var(--k3-sys-motion-duration-effects-default, 200ms)
          var(--k3-sys-motion-easing-effects, var(--k3-sys-motion-easing-expressive-effects));
      }
      .backdrop.dragging {
        transition: none;
      }
      /*
       * Docs / Settings “animations off” → data-k3-reduce-motion on :root,
       * mirrored onto the host. Instant show/hide — no slide.
       */
      :host([data-k3-reduce-motion]) .backdrop,
      :host([data-k3-reduce-motion]) .sheet,
      :host([data-k3-reduce-motion]) .sheet:not(.open),
      :host([data-k3-reduce-motion]) .sheet.open {
        transition: none !important;
        animation: none !important;
      }
      .sheet {
        position: fixed;
        z-index: 1201;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        background: var(--k3-sys-color-surface-container-low);
        color: var(--k3-sys-color-on-surface);
        pointer-events: none;
        will-change: transform;
      }
      .sheet.open {
        pointer-events: auto;
      }
      /*
       * Fluid free-edge lens (nav-rail recipe) — always positioned (no flash).
       * Room extends past the free edge; coords match fluid-edge-curve.
       */
      .edge {
        position: absolute;
        z-index: -1;
        background: inherit;
        pointer-events: none;
        opacity: 0;
        clip-path: inset(50%);
      }
      :host([data-curve]) .sheet {
        position: fixed;
        isolation: isolate;
        overflow: visible;
      }
      :host([data-curve]) .edge {
        opacity: 1;
      }
      :host([data-curve-edge='inline-end']) .edge {
        inset-block: 0;
        inset-inline-start: 0;
        width: calc(100% + 3rem);
        height: auto;
      }
      :host([data-curve-edge='inline-start']) .edge {
        inset-block: 0;
        inset-inline-end: 0;
        width: calc(100% + 3rem);
        height: auto;
      }
      :host([data-curve-edge='block-end']) .edge {
        inset-inline: 0;
        inset-block-start: 0;
        width: auto;
        height: calc(100% + 3rem);
      }
      :host([data-curve-edge='block-start']) .edge {
        inset-inline: 0;
        inset-block-end: 0;
        width: auto;
        height: calc(100% + 3rem);
      }
      @media (prefers-reduced-motion: reduce) {
        .edge {
          opacity: 0 !important;
          clip-path: inset(50%) !important;
        }
      }
      .sheet.dragging {
        /* Inline translate owns transform — kill scale transition morph */
        transition: none !important;
        user-select: none;
      }
      .sheet.settling {
        /* Transition comes from inline style in animateDragTo */
        user-select: none;
      }

      /* Bottom sheet — M3: surface-container-low · 28dp top corners · handle 32×4 */
      .sheet.bottom {
        --k3-sheet-max-width: 40rem; /* 640dp */
        --k3-sheet-margin-wide: 3.5rem; /* 56dp when viewport > 640 */
        --k3-sheet-y: 0px; /* multi-height rest (enterSheetBottom) */
        left: 0;
        right: 0;
        bottom: 0;
        width: min(100%, var(--k3-sheet-max-width));
        max-width: var(--k3-sheet-max-width);
        margin-inline: auto;
        max-height: min(
          90dvh,
          calc(100dvh - var(--k3-sheet-margin-wide) - var(--k3-banner-offset, 0px))
        );
        padding: 0 1.5rem max(1.5rem, env(safe-area-inset-bottom));
        border-radius: var(--k3-sys-shape-corner-extra-large)
          var(--k3-sys-shape-corner-extra-large) 0 0;
        box-sizing: border-box;
      }
      /* Opt-in edge-to-edge (M3 documents 640dp max; full remains available) */
      .sheet.bottom.width-full {
        --k3-sheet-max-width: 100%;
        width: 100%;
        max-width: none;
        margin-inline: 0;
        max-height: calc(90dvh - var(--k3-banner-offset, 0px));
      }
      /* Modal detached — 16dp inset, all corners (m3epg / M3 floating sheet) */
      :host([modal][detached]) .sheet.bottom {
        bottom: 1rem;
        left: 1rem;
        right: 1rem;
        width: min(calc(100% - 2rem), var(--k3-sheet-max-width));
        margin-inline: auto;
        border-radius: var(--k3-sys-shape-corner-extra-large);
        padding-bottom: 1.5rem;
        box-shadow: var(--k3-sys-elevation-level1);
      }
      :host([modal][detached]) .sheet.bottom.width-full {
        width: calc(100% - 2rem);
        max-width: none;
      }
      /* Drag handle — 32×4 bar · 22dp pad → 48dp accessible target (M3) */
      .sheet.bottom .handle {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-shrink: 0;
        align-self: stretch;
        box-sizing: border-box;
        inline-size: 100%;
        min-height: 3rem; /* 48dp */
        padding-block: 1.375rem; /* 22dp */
        padding-inline: 0;
        margin-inline: -0.5rem;
        cursor: grab;
        touch-action: none;
        border: 0;
        border-radius: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        appearance: none;
        -webkit-appearance: none;
      }
      .sheet.bottom .handle:active {
        cursor: grabbing;
      }
      .sheet.bottom .handle:focus-visible {
        outline: 0.125rem solid var(--k3-sys-color-secondary);
        outline-offset: -0.125rem;
        border-radius: var(--k3-sys-shape-corner-extra-small);
      }
      .sheet.bottom .handle::after {
        content: '';
        width: 2rem; /* 32dp */
        height: 0.25rem; /* 4dp */
        border-radius: var(--k3-sys-shape-corner-full);
        background: var(--k3-sys-color-on-surface-variant);
        opacity: 0.4;
      }
      .sheet.bottom[data-draggable='false'] .handle {
        cursor: default;
      }

      /* Side sheet — standard: square; modal: round corners facing the page  */
      .sheet.side {
        --k3-sheet-pad-inline: 1.5rem; /* 24dp — both edges, always */
        inset-block-start: var(--k3-banner-offset, 0px);
        inset-block-end: 0;
        width: min(22rem, 100vw);
        padding-block: 1.5rem max(1.5rem, env(safe-area-inset-bottom));
        padding-inline: var(--k3-sheet-pad-inline);
        border-radius: 0;
      }
      /*
       * Standard (docked, non-modal) — 1dp divider on the content-facing edge
       * (m3epg / M3 standard side sheet). Modal uses scrim instead.
       */
      :host(:not([modal])) .sheet.side.start {
        border-inline-end: 1px solid var(--k3-sys-color-outline-variant);
      }
      :host(:not([modal])) .sheet.side.end {
        border-inline-start: 1px solid var(--k3-sys-color-outline-variant);
      }
      /*
       * Rail-attached only: flush page-facing edge so nav list + scrollbar
       * meet the rounded exterior. Demo / free sheets keep both paddings.
       */
      :host([rail-attached]) .sheet.side.start {
        padding-inline-end: 0;
      }
      :host([rail-attached]) .sheet.side.end {
        padding-inline-start: 0;
      }
      :host([rail-attached]) .sheet.side.start .header,
      :host([rail-attached]) .sheet.side.start .actions {
        padding-inline-end: var(--k3-sheet-pad-inline);
      }
      :host([rail-attached]) .sheet.side.end .header,
      :host([rail-attached]) .sheet.side.end .actions {
        padding-inline-start: var(--k3-sheet-pad-inline);
      }
      /* Modal: exterior edge toward content = extra-large (28dp) */
      :host([modal]) .sheet.side.start {
        border-start-end-radius: var(--k3-sys-shape-corner-extra-large);
        border-end-end-radius: var(--k3-sys-shape-corner-extra-large);
      }
      :host([modal]) .sheet.side.end {
        border-start-start-radius: var(--k3-sys-shape-corner-extra-large);
        border-end-start-radius: var(--k3-sys-shape-corner-extra-large);
      }
      /* Clear rounded exterior corners so the scrollbar does not clip them */
      :host([modal]) .sheet.side {
        padding-block-end: max(
          var(--k3-sys-shape-corner-extra-large),
          env(safe-area-inset-bottom, 0px)
        );
      }
      /* Modal detached — 16dp inset, all corners (m3epg side sheet) */
      :host([modal][detached]) .sheet.side {
        inset-block: calc(var(--k3-banner-offset, 0px) + 1rem) 1rem;
        border-radius: var(--k3-sys-shape-corner-extra-large);
        box-shadow: var(--k3-sys-elevation-level1);
        padding-block-end: 1.5rem;
      }
      :host([modal][detached]) .sheet.side.end {
        inset-inline-end: 1rem;
        inset-inline-start: auto;
      }
      :host([modal][detached]) .sheet.side.start {
        inset-inline-start: 1rem;
        inset-inline-end: auto;
      }
      /*
       * Detached closed slide must clear the 16dp inset too — plain ±100%
       * leaves a 1rem strip flashing at the end of close (and enter start).
       */
      :host([modal][detached]) .sheet.side.start:not(.open) {
        transform: translateX(calc(-100% - 1rem));
      }
      :host([modal][detached]) .sheet.side.end:not(.open) {
        transform: translateX(calc(100% + 1rem));
      }
      :host([modal][detached]) .sheet.bottom:not(.open) {
        transform: translateY(calc(100% + 1rem));
      }
      /* Docked edge — slide off toward that edge (enterSheetSide sets LTR ±100%) */
      .sheet.side.end {
        inset-inline-end: 0;
        inset-inline-start: auto;
      }
      .sheet.side.start {
        inset-inline-start: 0;
        inset-inline-end: auto;
      }
      /* RTL: physical translateX flips vs inline-start/end */
      :host(:dir(rtl)) .sheet.side.start:not(.open) {
        transform: translateX(100%);
      }
      :host(:dir(rtl)) .sheet.side.end:not(.open) {
        transform: translateX(-100%);
      }
      :host(:dir(rtl)[modal][detached]) .sheet.side.start:not(.open) {
        transform: translateX(calc(100% + 1rem));
      }
      :host(:dir(rtl)[modal][detached]) .sheet.side.end:not(.open) {
        transform: translateX(calc(-100% - 1rem));
      }
      .sheet.side .handle {
        display: none;
      }
      .sheet.side[data-draggable='true'] {
        touch-action: pan-y;
        cursor: grab;
      }
      .sheet.side[data-draggable='true']:active {
        cursor: grabbing;
      }

      /* Title start · close end — logical, mirrors with dir=rtl */
      .header {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 0.5rem;
        flex-shrink: 0;
        min-width: 0;
        box-sizing: border-box;
      }
      .headline {
        flex: 1 1 auto;
        min-width: 0;
        font-size: var(--k3-sys-typescale-headline-small-size, 1.5rem);
        font-weight: 400;
        color: var(--k3-sys-color-on-surface);
      }
      .headline:empty {
        /* Keep flex spacer so close stays at the trailing edge */
        min-height: 1.5rem;
      }
      .close {
        display: grid;
        place-items: center;
        flex: 0 0 auto;
        box-sizing: border-box;
        width: var(--k3-sys-touch-target, 3rem);
        height: var(--k3-sys-touch-target, 3rem);
        margin: 0;
        margin-inline-end: -0.5rem; /* optical align with 24dp pad */
        padding: 0;
        border: 0;
        border-radius: var(--k3-sys-shape-corner-full, 999px);
        background: transparent;
        color: var(--k3-sys-color-on-surface-variant);
        cursor: pointer;
        font: inherit;
      }
      .close:focus-visible {
        outline: 0.125rem solid var(--k3-sys-color-secondary);
        outline-offset: 0.125rem;
      }
      .close-glyph {
        display: block;
        font-family: var(--k3-sys-icon-font-family, 'Material Symbols Rounded', sans-serif);
        font-size: 1.5rem;
        line-height: 1;
        font-variation-settings:
          'FILL' 0,
          'wght' 400,
          'GRAD' 0,
          'opsz' 24;
        font-feature-settings: 'liga';
      }
      .close-glyph[data-k3-icon]::before {
        content: attr(data-k3-icon);
      }
      .content {
        flex: 1;
        min-width: 0; /* flex child — prevent horizontal overflow */
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        font-size: var(--k3-sys-typescale-body-large-size, 1rem);
        line-height: var(--k3-sys-typescale-body-large-line-height, 1.5rem);
        color: var(--k3-sys-color-on-surface-variant);
      }
      /* Side — edge scrollbar utility (.k3-scroll); slightly thicker for tall panes */
      .sheet.side .content.k3-scroll {
        --k3-scroll-size: 0.5rem; /* 8dp */
      }
      :host([modal]) .sheet.side .content.k3-scroll {
        /* Shorten track away from top/bottom exterior rounds */
        --k3-scroll-track-inset: 0.25rem;
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
      .actions:not(.has) {
        display: none;
      }
    `,
];
