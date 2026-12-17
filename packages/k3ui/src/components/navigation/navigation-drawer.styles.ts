import { css } from 'lit';

/**
 * Navigation drawer host + modal sheet.
 * @see https://m3.material.io/components/navigation-drawer/specs
 */
export const navigationDrawerStyles = [
  css`
    :host {
      --k3-navigation-drawer-width: 22.5rem; /* 360dp */
      --k3-navigation-drawer-child-indent: 0.75rem; /* 12dp */
      --k3-navigation-drawer-section-child-indent: 0;
      --k3-navigation-drawer-selected-label-weight: 500;
      --k3-navigation-drawer-corner: var(--k3-sys-shape-corner-large, 1rem); /* 16dp */
      --k3-navigation-drawer-motion: var(--k3-sys-motion-duration-medium2, 300ms)
        var(--k3-sys-motion-easing-expressive-spatial, cubic-bezier(0.2, 0, 0, 1));
      display: block;
      box-sizing: border-box;
      flex-shrink: 0;
      width: 0;
      max-width: 100%;
      overflow: hidden;
      color: var(--k3-sys-color-on-surface-variant);
      transition: width var(--k3-navigation-drawer-motion);
    }

    :host([open]:not([variant='modal'])) {
      width: var(--k3-navigation-drawer-width);
    }

    :host([variant='modal']) {
      width: 0 !important;
      overflow: visible;
      position: fixed;
      inset: 0;
      pointer-events: none;
    }

    :host([variant='modal'][open]) {
      pointer-events: auto;
    }

    :host([hidden]) {
      display: none !important;
    }

    .scrim {
      position: fixed;
      inset: 0;
      background: var(
        --k3-sys-scrim-fill,
        color-mix(in srgb, var(--k3-sys-color-scrim, #000) 32%, transparent)
      );
      -webkit-backdrop-filter: blur(var(--k3-sys-scrim-blur, 0px));
      backdrop-filter: blur(var(--k3-sys-scrim-blur, 0px));
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--k3-sys-motion-duration-short4, 200ms) linear;
      z-index: var(--k3-z-offcanvas-backdrop, 1200);
    }
    :host([variant='modal'][open]) .scrim {
      opacity: 1;
      pointer-events: auto;
    }

    .sheet {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: var(--k3-navigation-drawer-width);
      max-width: 100%;
      height: 100%;
      min-height: 100%;
      margin: 0;
      padding: 0.75rem 0; /* 12dp block — M3 sheet pad */
      background: var(--k3-sys-color-surface-container-low, var(--k3-sys-color-surface));
      color: inherit;
      border: none;
      overflow: hidden;
      position: relative;
      z-index: 1;
    }

    :host(:not([variant='modal'])) .sheet {
      height: 100%;
      min-height: 100%;
    }

    /* Standard — corners on the free edge */
    :host([position='start']:not([variant='modal'])) .sheet {
      border-start-end-radius: var(--k3-navigation-drawer-corner);
      border-end-end-radius: var(--k3-navigation-drawer-corner);
    }
    :host([position='end']:not([variant='modal'])) .sheet {
      border-start-start-radius: var(--k3-navigation-drawer-corner);
      border-end-start-radius: var(--k3-navigation-drawer-corner);
      margin-inline-start: auto;
    }

    /* Modal — full-height panel sliding from edge; max = viewport − 56dp */
    :host([variant='modal']) .sheet {
      position: fixed;
      z-index: var(--k3-z-offcanvas, 1250);
      inset-block: 0;
      width: min(var(--k3-navigation-drawer-width), calc(100vw - 3.5rem));
      max-width: calc(100vw - 3.5rem);
      height: 100%;
      box-shadow: var(--k3-sys-elevation-level1);
      transform: translateX(-105%);
      transition: transform var(--k3-navigation-drawer-motion);
      --k3-scroll-track-inset: var(--k3-navigation-drawer-corner);
    }
    :host([variant='modal'][position='start']) .sheet {
      inset-inline-start: 0;
      inset-inline-end: auto;
      border-start-end-radius: var(--k3-navigation-drawer-corner);
      border-end-end-radius: var(--k3-navigation-drawer-corner);
      transform: translateX(-105%);
    }
    :host([variant='modal'][position='end']) .sheet {
      inset-inline-end: 0;
      inset-inline-start: auto;
      border-start-start-radius: var(--k3-navigation-drawer-corner);
      border-end-start-radius: var(--k3-navigation-drawer-corner);
      transform: translateX(105%);
    }
    :host([variant='modal'][open][position='start']) .sheet,
    :host([variant='modal'][open][position='end']) .sheet {
      transform: translateX(0);
    }

    :host([dir='rtl'][variant='modal'][position='start']) .sheet,
    :host(:dir(rtl)[variant='modal'][position='start']) .sheet {
      transform: translateX(105%);
    }
    :host([dir='rtl'][variant='modal'][position='end']) .sheet,
    :host(:dir(rtl)[variant='modal'][position='end']) .sheet {
      transform: translateX(-105%);
    }
    :host([dir='rtl'][variant='modal'][open]) .sheet,
    :host(:dir(rtl)[variant='modal'][open]) .sheet {
      transform: translateX(0);
    }

    .headline {
      box-sizing: border-box;
      flex-shrink: 0;
      margin: 0;
      padding: 0.5rem 1.75rem 1.125rem; /* 8 · 28 · 18 — M3 */
      font-family: var(--k3-sys-typescale-title-small-font, inherit);
      font-size: var(--k3-sys-typescale-title-small-size, 0.875rem);
      font-weight: var(--k3-sys-typescale-title-small-weight, 500);
      line-height: var(--k3-sys-typescale-title-small-line-height, 1.25rem);
      letter-spacing: var(--k3-sys-typescale-title-small-tracking, 0.00625rem);
      color: var(--k3-sys-color-on-surface-variant);
    }
    .headline:empty,
    .headline[hidden] {
      display: none;
    }

    .nav {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 0;
      padding: 0;
      margin: 0;
      list-style: none;
      /* Keep Y chaining (auto) so page scroll works when hovering an
         inline drawer that isn’t overflowing — contain only for modal. */
    }
    :host([variant='modal']) .nav {
      overscroll-behavior-y: contain;
    }

    ::slotted(k3-navigation-drawer-item) {
      display: block;
      flex-shrink: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      :host,
      .sheet,
      .scrim {
        transition: none !important;
      }
    }
    /* Mirrored from :root via K3UI.init — no :host-context (Firefox/Safari). */
    :host([data-k3-reduce-motion]),
    :host([data-k3-reduce-motion]) .sheet,
    :host([data-k3-reduce-motion]) .scrim {
      transition: none !important;
    }
  `,
];
