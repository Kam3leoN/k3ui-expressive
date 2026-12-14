import { css, type CSSResult } from 'lit';

/**
 * Material 3 Expressive Toolbar styles — docked / floating · standard / vibrant · H/V.
 *
 * Tokens live as host CSS vars so layout variants can override gaps/pads.
 * Floating + FAB: 'expanded' folds the bar into the FAB (56 ↔ 80) like m3epg.
 */
export const toolbarStyles: CSSResult[] = [
  css`
    :host {
      /* Specs — 64 · 12/8 · 4 · 16 · 32 */
      --k3-toolbar-height: 4rem; /* 64 */
      --k3-toolbar-pad-inline: 0.75rem; /* 12 floating */
      --k3-toolbar-pad-block: 0.5rem; /* 8 floating */
      --k3-toolbar-pad: var(--k3-toolbar-pad-inline); /* legacy alias */
      --k3-toolbar-gap: 0.25rem; /* 4 floating default */
      --k3-toolbar-fab-gap: 0.5rem; /* 8 */
      --k3-toolbar-fab-size-min: 3.5rem; /* 56 expanded */
      --k3-toolbar-fab-size-max: 5rem; /* 80 collapsed into FAB */
      --k3-toolbar-radius: var(--k3-sys-shape-corner-full);
      --k3-toolbar-bg: var(--k3-sys-color-surface-container);
      --k3-toolbar-fg: var(--k3-sys-color-on-surface);
      --k3-toolbar-elev: var(--k3-sys-elevation-level2);
      /* Spring exit / visibility delay — matches SpringAnimatable fast spatial */
      --k3-toolbar-spring-duration: var(
        --k3-sys-motion-spring-fast-spatial-duration,
        420ms
      );
      --k3-toolbar-spring-easing: var(
        --k3-sys-motion-spring-fast-spatial-easing,
        var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9))
      );
      --k3-toolbar-exit-duration: var(--k3-sys-motion-duration-spatial-fast, 350ms);
      --k3-toolbar-exit-easing: var(
        --k3-sys-motion-easing-emphasized,
        cubic-bezier(0.2, 0, 0, 1)
      );
      display: inline-flex;
      max-width: 100%;
      vertical-align: middle;
      color: var(--k3-toolbar-fg);
    }

    /* —— Floating (default) —— */
    :host([variant='floating']) {
      --k3-toolbar-pad-inline: 0.75rem; /* 12 */
      --k3-toolbar-pad-block: 0.5rem; /* 8 */
      --k3-toolbar-pad: var(--k3-toolbar-pad-inline);
      --k3-toolbar-gap: 0.25rem; /* 4 */
      --k3-toolbar-radius: var(--k3-sys-shape-corner-full);
      --k3-toolbar-elev: var(--k3-sys-elevation-level1);
    }
    :host([variant='floating'][flat]) {
      --k3-toolbar-elev: var(--k3-sys-elevation-level0);
    }

    /* —— Docked — full-width bottom strip (replaces bottom app bar) —— */
    :host([variant='docked']) {
      display: flex;
      width: 100%;
      --k3-toolbar-pad-inline: 1rem; /* 16 outside */
      --k3-toolbar-pad-block: 0;
      --k3-toolbar-pad: var(--k3-toolbar-pad-inline);
      --k3-toolbar-gap: 2rem; /* 32 cluster */
      --k3-toolbar-radius: 0;
      --k3-toolbar-elev: var(--k3-sys-elevation-level0);
    }
    :host([variant='docked'][arrangement='spread']) {
      --k3-toolbar-gap: 0;
    }
    :host([variant='docked'][sticky]) {
      position: sticky;
      bottom: 0;
      z-index: 10;
    }

    /* —— Color —— */
    :host([color='standard']) {
      --k3-toolbar-bg: var(--k3-sys-color-surface-container);
      --k3-toolbar-fg: var(--k3-sys-color-on-surface);
    }
    :host([color='vibrant']) {
      --k3-toolbar-bg: var(--k3-sys-color-primary-container);
      --k3-toolbar-fg: var(--k3-sys-color-on-primary-container);
    }

    /* —— Orientation (floating vertical pill) —— */
    :host([orientation='vertical']) {
      flex-direction: column;
      align-items: center;
    }
    :host([orientation='vertical']:not([data-fab])) .shell {
      flex-direction: column;
      align-items: center;
    }
    :host([orientation='vertical']) .bar {
      flex-direction: column;
      align-items: center;
      width: var(--k3-toolbar-height);
      min-width: var(--k3-toolbar-height);
      max-width: var(--k3-toolbar-height);
      min-height: 0;
      height: auto;
      padding: var(--k3-toolbar-pad-inline);
    }
    :host([orientation='vertical']) .actions,
    :host([orientation='vertical']) .middle,
    :host([orientation='vertical']) .leading,
    :host([orientation='vertical']) .trailing {
      flex-direction: column;
      align-items: center;
      width: 100%;
    }
    :host([orientation='vertical']:not([data-fab])) .fab {
      margin-block-start: var(--k3-toolbar-fab-gap);
      margin-inline-start: 0;
    }

    .shell {
      display: inline-flex;
      /* FAB 56 + bar 64 — center by default so the FAB sits mid-bar */
      align-items: center;
      gap: var(--k3-toolbar-fab-gap);
      max-width: 100%;
      transition:
        translate var(--k3-toolbar-exit-duration) var(--k3-toolbar-exit-easing),
        visibility 0s linear 0s;
    }
    :host([variant='docked']) .shell {
      display: flex;
      width: 100%;
    }

    .bar {
      display: inline-flex;
      flex-direction: column;
      align-items: stretch;
      box-sizing: border-box;
      min-height: var(--k3-toolbar-height);
      padding: var(--k3-toolbar-pad-block) var(--k3-toolbar-pad-inline);
      background: var(--k3-toolbar-bg);
      color: var(--k3-toolbar-fg);
      /* --k3-toolbar-shape: public override of the container corners */
      border-radius: var(--k3-toolbar-shape, var(--k3-toolbar-radius));
      box-shadow: var(--k3-toolbar-elev);
      max-width: 100%;
      /* Clip press-morph on children */
      overflow: hidden;
      gap: 0;
      transition: min-height var(--k3-toolbar-spring-duration)
        var(--k3-toolbar-spring-easing);
    }
    :host([variant='docked']) .bar {
      display: flex;
      width: 100%;
      padding-inline: var(--k3-toolbar-pad-inline);
      padding-block: 0;
      padding-block-end: env(safe-area-inset-bottom, 0);
      border-radius: var(--k3-toolbar-shape, 0);
      box-shadow: none;
    }
    :host([variant='docked'][elevated]) .bar {
      box-shadow: var(--k3-sys-elevation-level2);
    }

    .actions {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--k3-toolbar-gap);
      min-width: 0;
      flex: 1 1 auto;
    }
    :host([variant='floating']) .actions {
      flex: 0 1 auto;
    }
    :host([variant='docked'][arrangement='spread']) .actions {
      justify-content: space-between;
      width: 100%;
    }

    .leading,
    .middle,
    .trailing {
      display: inline-flex;
      align-items: center;
      gap: var(--k3-toolbar-gap);
      min-width: 0;
    }
    :host([variant='docked'][arrangement='spread']) .leading,
    :host([variant='docked'][arrangement='spread']) .trailing {
      flex: 0 0 auto;
    }
    :host([variant='docked'][arrangement='spread']) .middle {
      flex: 1 1 auto;
      justify-content: center;
    }
    .leading:not(.has),
    .trailing:not(.has) {
      display: none;
    }
    /*
     * Docked cluster — only the default slot (middle). Spread keeps leading /
     * trailing. Floating always exposes leading / trailing when slotted (M3).
     */
    :host([variant='docked']:not([arrangement='spread'])) .leading,
    :host([variant='docked']:not([arrangement='spread'])) .trailing {
      display: none;
    }
    :host(:not([arrangement='spread'])) .middle {
      display: inline-flex;
      flex: 0 1 auto;
    }

    /*
     * Floating without FAB — scroll/collapse wings (m3epg leading/trailing).
     * --k3-toolbar-progress driven by SpringAnimatable (expressive fast spatial).
     * Wings shrink via max-size (not display:none) so the bar animates 3→1.
     * Pad-inline morphs toward pad-block → single icon lands on a 64 disc.
     */
    :host([variant='floating']:not([data-fab])) {
      --k3-toolbar-progress: 1;
      --k3-toolbar-wing-max: 12rem;
    }
    :host([variant='floating']:not([data-fab])) .bar {
      padding-inline: calc(
        var(--k3-toolbar-pad-block) +
          (var(--k3-toolbar-pad-inline) - var(--k3-toolbar-pad-block)) *
          var(--k3-toolbar-progress)
      );
    }
    :host([variant='floating']:not([data-fab])) .actions {
      gap: calc(var(--k3-toolbar-gap) * var(--k3-toolbar-progress));
    }
    :host([variant='floating']:not([data-fab])) .leading.has,
    :host([variant='floating']:not([data-fab])) .trailing.has {
      overflow: hidden;
      max-inline-size: calc(var(--k3-toolbar-wing-max) * var(--k3-toolbar-progress));
      opacity: var(--k3-toolbar-progress);
      pointer-events: auto;
      flex: 0 0 auto;
      min-inline-size: 0;
    }
    :host([variant='floating']:not([data-fab]):not([expanded])) .leading.has,
    :host([variant='floating']:not([data-fab]):not([expanded])) .trailing.has {
      pointer-events: none;
      visibility: hidden;
      transition: visibility 0s linear var(--k3-toolbar-spring-duration);
    }
    :host([variant='floating']:not([data-fab])[expanded]) .leading.has,
    :host([variant='floating']:not([data-fab])[expanded]) .trailing.has {
      visibility: visible;
      transition: visibility 0s linear 0s;
    }
    :host([variant='floating'][orientation='vertical']:not([data-fab])) .leading.has,
    :host([variant='floating'][orientation='vertical']:not([data-fab])) .trailing.has {
      max-inline-size: none;
      max-block-size: calc(var(--k3-toolbar-wing-max) * var(--k3-toolbar-progress));
    }
    :host([variant='floating']:not([data-fab]):not([expanded])) .middle {
      flex: 0 0 auto;
      justify-content: center;
    }

    .fab {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
    }
    .fab:not(.has) {
      display: none;
    }

    /*
     * Floating + FAB fold (m3epg):
     * - .fold-surface = rounded pill that grows FROM the FAB (never clipped —
     *   avoids the straight-edge cut of clip-path on the painted surface).
     * - .bar content only is clipped / slid into the FAB.
     * - FAB grows 56 → 80 toward the bar.
     * --k3-toolbar-progress: SpringAnimatable (expressive fast spatial · overshoot).
     */
    :host([variant='floating'][data-fab]) {
      --k3-toolbar-progress: 1;
      --k3-toolbar-fold: calc(1 - var(--k3-toolbar-progress));
      --k3-toolbar-fab-size-now: calc(
        var(--k3-toolbar-fab-size-min) +
          (var(--k3-toolbar-fab-size-max) - var(--k3-toolbar-fab-size-min)) *
          var(--k3-toolbar-fold)
      );
      --k3-toolbar-fab-grow-pull: calc(
        var(--k3-toolbar-fab-size-min) - var(--k3-toolbar-fab-size-now)
      );
    }
    :host([variant='floating'][data-fab]) .shell {
      /* bar | gap | fab — surface shares the bar cell, anchored to the FAB */
      display: grid;
      grid-template:
        'surface gap fab' var(--k3-toolbar-fab-size-max)
        / max-content var(--k3-toolbar-fab-gap) var(--k3-toolbar-fab-size-min);
      align-items: center;
      gap: 0;
      overflow: visible;
      position: relative;
    }
    :host([variant='floating'][data-fab][fab-position='start']) .shell {
      grid-template:
        'fab gap surface' var(--k3-toolbar-fab-size-max)
        / var(--k3-toolbar-fab-size-min) var(--k3-toolbar-fab-gap) max-content;
    }
    :host([variant='floating'][data-fab][orientation='vertical']) .shell {
      grid-template:
        'surface' max-content
        'gap' var(--k3-toolbar-fab-gap)
        'fab' var(--k3-toolbar-fab-size-min)
        / var(--k3-toolbar-fab-size-max);
      justify-items: center;
    }
    :host([variant='floating'][data-fab][orientation='vertical'][fab-position='start']) .shell {
      grid-template:
        'fab' var(--k3-toolbar-fab-size-min)
        'gap' var(--k3-toolbar-fab-gap)
        'surface' max-content
        / var(--k3-toolbar-fab-size-max);
    }
    .fold-surface {
      display: none;
    }
    :host([variant='floating'][data-fab]) .fold-surface {
      display: block;
      grid-area: surface;
      box-sizing: border-box;
      /* Grow from the FAB edge — pill corners stay round (no clip cut). */
      inline-size: calc(100% * max(var(--k3-toolbar-progress), 0));
      block-size: var(--k3-toolbar-height);
      justify-self: end;
      align-self: center;
      border-radius: var(--k3-toolbar-shape, var(--k3-toolbar-radius));
      background: var(--k3-toolbar-bg);
      box-shadow: var(--k3-toolbar-elev);
      pointer-events: none;
      z-index: 0;
      opacity: max(var(--k3-toolbar-progress), 0);
    }
    :host([variant='floating'][data-fab][fab-position='start']) .fold-surface {
      justify-self: start;
    }
    :host([variant='floating'][data-fab][orientation='vertical']) .fold-surface {
      inline-size: var(--k3-toolbar-height);
      block-size: calc(100% * max(var(--k3-toolbar-progress), 0));
      justify-self: center;
      align-self: end;
    }
    :host([variant='floating'][data-fab][orientation='vertical'][fab-position='start']) .fold-surface {
      align-self: start;
    }
    :host([variant='floating'][data-fab]) .bar {
      grid-area: surface;
      z-index: 1;
      background-color: transparent;
      box-shadow: none;
      /*
       * FAB end (default): surface grows from the FAB (end); clip + translate
       * keep icons locked to that surface (no early reveal).
       */
      clip-path: inset(0 calc(100% * max(var(--k3-toolbar-fold), 0)) 0 0);
      translate: calc(100% * var(--k3-toolbar-fold)) 0;
      visibility: visible;
      transition: visibility 0s linear 0s;
    }
    :host([variant='floating'][data-fab]:not([expanded])) .bar {
      visibility: hidden;
      transition: visibility 0s linear var(--k3-toolbar-spring-duration);
    }
    /* FAB start — exact mirror of FAB end (icons travel with the surface). */
    :host([variant='floating'][data-fab][fab-position='start']) .bar {
      clip-path: inset(0 0 0 calc(100% * max(var(--k3-toolbar-fold), 0)));
      translate: calc(-100% * var(--k3-toolbar-fold)) 0;
    }
    :host([variant='floating'][data-fab]:dir(rtl):not([fab-position='start'])) .bar {
      clip-path: inset(0 0 0 calc(100% * max(var(--k3-toolbar-fold), 0)));
      translate: calc(-100% * var(--k3-toolbar-fold)) 0;
    }
    :host([variant='floating'][data-fab][fab-position='start']:dir(rtl)) .bar {
      clip-path: inset(0 calc(100% * max(var(--k3-toolbar-fold), 0)) 0 0);
      translate: calc(100% * var(--k3-toolbar-fold)) 0;
    }
    /* Vertical — fold into bottom FAB / top FAB (start = mirror of end). */
    :host([variant='floating'][data-fab][orientation='vertical']) .bar {
      clip-path: inset(0 0 calc(100% * max(var(--k3-toolbar-fold), 0)) 0);
      translate: 0 calc(100% * var(--k3-toolbar-fold));
    }
    :host([variant='floating'][data-fab][orientation='vertical'][fab-position='start']) .bar {
      clip-path: inset(calc(100% * max(var(--k3-toolbar-fold), 0)) 0 0 0);
      translate: 0 calc(-100% * var(--k3-toolbar-fold));
    }
    :host([variant='floating'][data-fab]) .fab {
      grid-area: fab;
      z-index: 2;
      width: var(--k3-toolbar-fab-size-now);
      height: var(--k3-toolbar-fab-size-now);
      margin: 0;
      justify-self: start;
      /* Grow toward the bar so the outer FAB edge stays put */
      margin-inline-start: var(--k3-toolbar-fab-grow-pull);
    }
    :host([variant='floating'][data-fab][fab-position='start']) .fab {
      margin-inline: 0 var(--k3-toolbar-fab-grow-pull);
    }
    :host([variant='floating'][data-fab][orientation='vertical']) .fab {
      margin-inline: 0;
      margin-block-start: var(--k3-toolbar-fab-grow-pull);
      justify-self: center;
    }
    :host([variant='floating'][data-fab][orientation='vertical'][fab-position='start']) .fab {
      margin-block: 0 var(--k3-toolbar-fab-grow-pull);
    }
    :host([variant='floating'][data-fab]) ::slotted(k3-fab) {
      --k3-fab-size: 100%;
      width: 100%;
      height: 100%;
    }

    /* —— FAB placement without fold grid (no data-fab) —— */
    :host([fab-position='start']:not([data-fab])) .shell {
      flex-direction: row-reverse;
    }
    :host([orientation='vertical'][fab-position='start']:not([data-fab])) .shell {
      flex-direction: column-reverse;
    }
    :host([orientation='vertical'][fab-position='start']:not([data-fab])) .fab {
      margin-block-start: 0;
      margin-block-end: var(--k3-toolbar-fab-gap);
    }

    /*
     * Placement inside a relative container (m3epg ScreenOffset):
     * - top / bottom → horizontal bar, centered on the inline axis (16dp inset)
     * - start / end → vertical bar, centered on the block axis (24dp inset)
     */
    :host([placement]:not([placement='none'])) {
      position: absolute;
      z-index: 20;
      pointer-events: none;
    }
    :host([placement]:not([placement='none'])) .shell {
      pointer-events: auto;
    }
    :host([placement='top']),
    :host([placement='bottom']) {
      inset-inline: 0;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    :host([placement='top']) {
      inset-block-start: 1rem; /* 16 */
      inset-block-end: auto;
    }
    :host([placement='bottom']) {
      inset-block-end: 1rem; /* 16 */
      inset-block-start: auto;
    }
    :host([placement='start']),
    :host([placement='end']) {
      inset-block: 0;
      display: flex;
      flex-direction: column;
      justify-content: center; /* vertical center */
      align-items: center;
    }
    :host([placement='start']) {
      inset-inline-start: 1.5rem; /* 24 */
      inset-inline-end: auto;
    }
    :host([placement='end']) {
      inset-inline-end: 1.5rem; /* 24 */
      inset-inline-start: auto;
    }
    /* Docked is the full-width strip, flush with the bottom edge */
    :host([variant='docked'][placement]:not([placement='none'])) {
      display: flex;
      inset-inline: 0;
      inset-block-end: 0;
      width: 100%;
      pointer-events: none;
    }

    /* —— Off screen (hide() / scroll-behavior=exit) — shell slides out, inert —— */
    :host([data-hidden]) .shell {
      visibility: hidden;
      translate: 0 calc(100% + 2rem);
      transition:
        translate var(--k3-toolbar-exit-duration) var(--k3-toolbar-exit-easing),
        visibility 0s linear var(--k3-toolbar-exit-duration);
    }
    :host([data-hidden][placement='top']) .shell {
      translate: 0 calc(-100% - 2rem);
    }
    :host([data-hidden][placement='start']) .shell {
      translate: calc(-100% - 2rem) 0;
    }
    :host([data-hidden][placement='end']) .shell {
      translate: calc(100% + 2rem) 0;
    }
    :host([data-hidden][placement='start']:dir(rtl)) .shell {
      translate: calc(100% + 2rem) 0;
    }
    :host([data-hidden][placement='end']:dir(rtl)) .shell {
      translate: calc(-100% - 2rem) 0;
    }

    /* —— Collapsed docked bar (scroll-behavior=collapse): 64 → 48dp —— */
    :host([variant='docked'][collapsed]) {
      --k3-toolbar-height: 3rem; /* 48 */
    }

    /* Overflow ("more") + vibrant child chrome */
    .overflow-btn {
      flex: 0 0 auto;
    }
    /*
     * Vibrant remaps — also on k3-tooltip hosts so nested icon-buttons inherit
     * (CSS vars pierce; ::slotted(k3-icon-button) alone misses tooltip wraps).
     * Invert primary-container so [selected] stays on-chrome, not seed primary.
     */
    :host([color='vibrant']) {
      --k3-toolbar-vibrant-fg: var(--k3-sys-color-on-primary-container);
      --k3-toolbar-vibrant-bg: var(--k3-sys-color-primary-container);
    }
    :host([color='vibrant']) .overflow-btn,
    :host([color='vibrant']) ::slotted(k3-icon-button),
    :host([color='vibrant']) ::slotted(k3-button),
    :host([color='vibrant']) ::slotted(k3-tooltip) {
      --k3-sys-color-primary: var(--k3-toolbar-vibrant-fg);
      --k3-sys-color-on-primary: var(--k3-toolbar-vibrant-bg);
      --k3-sys-color-on-surface: var(--k3-toolbar-vibrant-fg);
      --k3-sys-color-on-surface-variant: var(--k3-toolbar-vibrant-fg);
      --k3-sys-color-primary-container: var(--k3-toolbar-vibrant-fg);
      --k3-sys-color-on-primary-container: var(--k3-toolbar-vibrant-bg);
    }

    @media (prefers-reduced-motion: reduce) {
      .bar,
      .shell,
      .fab,
      :host([data-hidden]) .shell,
      :host([variant='floating'][data-fab]) .bar,
      :host([variant='floating']:not([data-fab])) .leading.has,
      :host([variant='floating']:not([data-fab])) .trailing.has {
        transition-duration: 0.01ms;
        transition-delay: 0s;
      }
    }
  `,
];
