import { css, type CSSResultGroup } from 'lit';
import { enterScaleY } from '../../motion/enter.js';

/**
 * Material 3 Expressive Toolbar styles — docked / floating · standard / vibrant · H/V.
 *
 * Tokens live as host CSS vars so layout variants can override gaps/pads.
 * Expand panel ('slot=expand') uses the same scaleY enter as menus.
 */
export const toolbarStyles: CSSResultGroup = [
  /* Bottom origin — strip grows upward (toolbars sit at screen bottom). */
  enterScaleY('.expand-surface', ':host([expanded]) .expand-surface', {
    origin: 'bottom center',
    openTransform: 'scaleY(1)',
  }),
  css`
    :host {
      /* Specs — 64 · 12/8 · 4 · 16 · 32 */
      --k3-toolbar-height: 4rem; /* 64 */
      --k3-toolbar-pad-inline: 0.75rem; /* 12 floating */
      --k3-toolbar-pad-block: 0.5rem; /* 8 floating */
      --k3-toolbar-pad: var(--k3-toolbar-pad-inline); /* legacy alias */
      --k3-toolbar-gap: 0.25rem; /* 4 floating default */
      --k3-toolbar-expand-gap: 0.5rem; /* 8 between expand + actions */
      --k3-toolbar-fab-gap: 0.5rem; /* 8 */
      --k3-toolbar-radius: var(--k3-sys-shape-corner-full);
      --k3-toolbar-bg: var(--k3-sys-color-surface-container);
      --k3-toolbar-fg: var(--k3-sys-color-on-surface);
      --k3-toolbar-elev: var(--k3-sys-elevation-level2);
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
    /* Meet-like flatter capsule — Extra large 28dp */
    :host([variant='floating'][shape='rounded']) {
      --k3-toolbar-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    }
    :host([variant='floating'][shape='full']),
    :host([variant='floating']:not([shape])) {
      --k3-toolbar-radius: var(--k3-sys-shape-corner-full);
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
    :host([orientation='vertical']) .shell {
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
    :host([orientation='vertical']) .fab {
      margin-block-start: var(--k3-toolbar-fab-gap);
      margin-inline-start: 0;
    }

    .shell {
      display: inline-flex;
      /* FAB 56 + bar 64 — center by default so the FAB sits mid-bar */
      align-items: center;
      gap: var(--k3-toolbar-fab-gap);
      max-width: 100%;
    }
    /* Expand grows the bar upward — pin FAB to the actions row (bottom) */
    :host([expanded]) .shell {
      align-items: flex-end;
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
      /* Clip press-morph; open allows menu scaleY spring overshoot */
      overflow: hidden;
      gap: 0;
    }
    :host([expanded]) .bar {
      gap: var(--k3-toolbar-expand-gap);
      overflow: visible;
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

    /*
     * Expand panel (Meet reactions strip) — grid 0fr→1fr grows the bar;
     * inner surface uses menu-identical scaleY enter (enterScaleY above).
     */
    .expand {
      display: grid;
      grid-template-rows: 0fr;
      /* Grow bar without bounce — strip itself uses enterScaleY (menu spring). */
      transition: grid-template-rows var(--k3-sys-motion-duration-spatial-fast, 350ms)
        var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1));
    }
    :host([expanded]) .expand {
      grid-template-rows: 1fr;
    }
    .expand:not(.has) {
      display: none;
    }
    .expand-clip {
      overflow: hidden;
      min-height: 0;
    }
    /* Let spatial-fast bounce past 1 (same as menus) at end of enter */
    :host([expanded]) .expand-clip {
      overflow: visible;
    }
    .expand-surface {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
      width: 100%;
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
    /* Cluster / floating — single default slot lives in .middle */
    :host(:not([arrangement='spread'])) .leading,
    :host(:not([arrangement='spread'])) .trailing {
      display: none;
    }
    :host(:not([arrangement='spread'])) .middle {
      display: inline-flex;
      flex: 0 1 auto;
    }

    .fab {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
    }
    .fab:not(.has) {
      display: none;
    }


    /* —— FAB placement — start puts the FAB before the bar (RTL mirrors) —— */
    :host([fab-position='start']) .shell {
      flex-direction: row-reverse;
    }
    :host([orientation='vertical'][fab-position='start']) .shell {
      flex-direction: column-reverse;
    }
    :host([orientation='vertical'][fab-position='start']) .fab {
      margin-block-start: 0;
      margin-block-end: var(--k3-toolbar-fab-gap);
    }

    /* —— Placement inside a position:relative container ——
     * The host becomes a strip along the placed edge and centres the bar with
     * grid (no margin:auto — an outer reset would win over :host rules). The
     * strip lets pointer events through; only the shell takes them. */
    :host([placement]:not([placement='none'])) {
      position: absolute;
      z-index: 10;
      display: grid;
      place-content: center;
      pointer-events: none;
      max-width: none;
    }
    :host([placement]:not([placement='none'])) .shell {
      pointer-events: auto;
    }
    :host([placement='bottom']) {
      inset-inline: 0;
      inset-block-end: 1rem; /* 16 from the edge */
    }
    :host([placement='top']) {
      inset-inline: 0;
      inset-block-start: 1rem;
    }
    :host([placement='start']) {
      inset-block: 0;
      inset-inline-start: 1.5rem; /* 24 from the side */
    }
    :host([placement='end']) {
      inset-block: 0;
      inset-inline-end: 1.5rem;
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
    .shell {
      transition:
        translate var(--k3-sys-motion-duration-spatial-fast, 350ms)
          var(--k3-sys-motion-easing-emphasized, cubic-bezier(0.2, 0, 0, 1)),
        visibility 0s linear 0s;
    }
    :host([data-hidden]) .shell {
      visibility: hidden;
      translate: 0 calc(100% + 2rem);
      transition:
        translate var(--k3-sys-motion-duration-spatial-fast, 350ms)
          var(--k3-sys-motion-easing-emphasized, cubic-bezier(0.2, 0, 0, 1)),
        visibility 0s linear var(--k3-sys-motion-duration-spatial-fast, 350ms);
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
    .bar {
      transition: min-height var(--k3-sys-motion-duration-spatial-fast, 350ms)
        var(--k3-sys-motion-easing-emphasized, cubic-bezier(0.2, 0, 0, 1));
    }

    /* Overflow ("more") button follows the toolbar colour */
    .overflow-btn {
      flex: 0 0 auto;
    }
    :host([color='vibrant']) .overflow-btn {
      --k3-sys-color-primary: var(--k3-sys-color-on-primary-container);
      --k3-sys-color-on-surface: var(--k3-sys-color-on-primary-container);
      --k3-sys-color-on-surface-variant: var(--k3-sys-color-on-primary-container);
    }

    /* Soften child chrome color on vibrant surface */
    :host([color='vibrant']) ::slotted(k3-icon-button),
    :host([color='vibrant']) ::slotted(k3-button) {
      --k3-sys-color-primary: var(--k3-sys-color-on-primary-container);
      --k3-sys-color-on-surface: var(--k3-sys-color-on-primary-container);
      --k3-sys-color-on-surface-variant: var(--k3-sys-color-on-primary-container);
    }

    @media (prefers-reduced-motion: reduce) {
      .bar,
      .expand,
      .shell,
      :host([data-hidden]) .shell {
        transition-duration: 0.01ms;
        transition-delay: 0s;
      }
      :host([expanded]) .expand {
        transition: none;
      }
    }
  `,
];
