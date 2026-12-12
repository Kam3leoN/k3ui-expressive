import { css } from 'lit';
import { edgeScrollbarStyles } from '../../core/index.js';

/**
 * Styles for `k3-drawer-layout` — M3 app shell with start/end drawers.
 * Host stays `overflow: visible` so tips/menus are not clipped; only panes scroll.
 */
export const drawerLayoutStyles = [
  edgeScrollbarStyles,
  css`
    :host {
      display: block;
      box-sizing: border-box;
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 12rem;
      overflow: visible;
      --k3-drawer-layout-start-width: 22.5rem;
      --k3-drawer-layout-end-width: 22.5rem;
      --k3-drawer-layout-duration: var(
        --k3-sys-motion-duration-spatial-default,
        var(--k3-sys-motion-duration-medium4, 400ms)
      );
      --k3-drawer-layout-easing: var(
        --k3-sys-motion-easing-expressive-spatial,
        var(--k3-sys-motion-easing-standard, cubic-bezier(0.2, 0, 0, 1))
      );
    }
    :host([hidden]) {
      display: none !important;
    }

    .root {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      grid-template-areas: 'start content end';
      width: 100%;
      height: 100%;
      min-height: inherit;
      position: relative;
      overflow: visible;
      box-sizing: border-box;
    }

    .drawer {
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
      height: 100%;
      background: var(--k3-sys-color-surface-container-low);
      color: var(--k3-sys-color-on-surface);
      z-index: 2;
      transition:
        transform var(--k3-drawer-layout-duration) var(--k3-drawer-layout-easing),
        width var(--k3-drawer-layout-duration) var(--k3-drawer-layout-easing),
        visibility var(--k3-drawer-layout-duration) var(--k3-drawer-layout-easing);
    }
    .drawer.k3-scroll {
      overflow: auto;
    }

    .drawer-start {
      grid-area: start;
      width: var(--k3-drawer-layout-start-width);
      border-inline-end: 1px solid var(--k3-sys-color-outline-variant, transparent);
    }
    .drawer-end {
      grid-area: end;
      width: var(--k3-drawer-layout-end-width);
      border-inline-start: 1px solid var(--k3-sys-color-outline-variant, transparent);
    }

    .content {
      grid-area: content;
      position: relative;
      min-width: 0;
      min-height: 0;
      height: 100%;
      z-index: 0;
      display: flex;
      flex-direction: column;
      overflow: visible;
      transition: transform var(--k3-drawer-layout-duration) var(--k3-drawer-layout-easing);
    }
    .content-inner {
      flex: 1 1 auto;
      min-height: 0;
      min-width: 0;
      overflow: auto;
    }
    .content-inner.k3-scroll {
      overflow: auto;
    }

    .scrim {
      position: absolute;
      inset: 0;
      z-index: 1;
      background: var(
        --k3-sys-scrim-fill,
        color-mix(in srgb, var(--k3-sys-color-scrim, #000) 32%, transparent)
      );
      -webkit-backdrop-filter: blur(var(--k3-sys-scrim-blur, 0px));
      backdrop-filter: blur(var(--k3-sys-scrim-blur, 0px));
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--k3-sys-motion-duration-effects-default, 200ms)
        var(--k3-sys-motion-easing-effects, var(--k3-sys-motion-easing-expressive-effects));
    }
    .scrim.visible {
      opacity: 1;
      pointer-events: auto;
    }

    /* —— side: permanent-ish, content shrinks, no overlay —— */
    :host([data-start-mode='side']:not([start-opened])) .drawer-start {
      width: 0;
      border: none;
      visibility: hidden;
      overflow: hidden;
      pointer-events: none;
    }
    :host([data-end-mode='side']:not([end-opened])) .drawer-end {
      width: 0;
      border: none;
      visibility: hidden;
      overflow: hidden;
      pointer-events: none;
    }

    /* —— push / over: absolute panes, no layout track —— */
    :host([data-start-mode='push']) .drawer-start,
    :host([data-start-mode='over']) .drawer-start {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      width: var(--k3-drawer-layout-start-width);
      max-width: 100%;
      transform: translateX(-100%);
      visibility: hidden;
      pointer-events: none;
      box-shadow: var(--k3-sys-elevation-level1);
    }
    :host([dir='rtl'][data-start-mode='push']) .drawer-start,
    :host([dir='rtl'][data-start-mode='over']) .drawer-start,
    :host(:dir(rtl)[data-start-mode='push']) .drawer-start,
    :host(:dir(rtl)[data-start-mode='over']) .drawer-start {
      transform: translateX(100%);
    }
    :host([data-start-mode='push'][start-opened]) .drawer-start,
    :host([data-start-mode='over'][start-opened]) .drawer-start {
      transform: none;
      visibility: visible;
      pointer-events: auto;
    }

    :host([data-end-mode='push']) .drawer-end,
    :host([data-end-mode='over']) .drawer-end {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      width: var(--k3-drawer-layout-end-width);
      max-width: 100%;
      transform: translateX(100%);
      visibility: hidden;
      pointer-events: none;
      box-shadow: var(--k3-sys-elevation-level1);
      z-index: 2;
    }
    :host([dir='rtl'][data-end-mode='push']) .drawer-end,
    :host([dir='rtl'][data-end-mode='over']) .drawer-end,
    :host(:dir(rtl)[data-end-mode='push']) .drawer-end,
    :host(:dir(rtl)[data-end-mode='over']) .drawer-end {
      transform: translateX(-100%);
    }
    :host([data-end-mode='push'][end-opened]) .drawer-end,
    :host([data-end-mode='over'][end-opened]) .drawer-end {
      transform: none;
      visibility: visible;
      pointer-events: auto;
    }

    /* Collapse absolute-pane tracks last so combined start+end wins */
    :host([data-start-mode='push']) .root,
    :host([data-start-mode='over']) .root {
      grid-template-columns: 0 minmax(0, 1fr) auto;
    }
    :host([data-end-mode='push']) .root,
    :host([data-end-mode='over']) .root {
      grid-template-columns: auto minmax(0, 1fr) 0;
    }
    :host([data-start-mode='push'][data-end-mode='push']) .root,
    :host([data-start-mode='push'][data-end-mode='over']) .root,
    :host([data-start-mode='over'][data-end-mode='push']) .root,
    :host([data-start-mode='over'][data-end-mode='over']) .root {
      grid-template-columns: 0 minmax(0, 1fr) 0;
    }

    /* push: content slides with the drawer */
    :host([data-start-mode='push'][start-opened]) .content {
      transform: translateX(var(--k3-drawer-layout-start-width));
    }
    :host([dir='rtl'][data-start-mode='push'][start-opened]) .content,
    :host(:dir(rtl)[data-start-mode='push'][start-opened]) .content {
      transform: translateX(calc(-1 * var(--k3-drawer-layout-start-width)));
    }
    :host([data-end-mode='push'][end-opened]) .content {
      transform: translateX(calc(-1 * var(--k3-drawer-layout-end-width)));
    }
    :host([dir='rtl'][data-end-mode='push'][end-opened]) .content,
    :host(:dir(rtl)[data-end-mode='push'][end-opened]) .content {
      transform: translateX(var(--k3-drawer-layout-end-width));
    }
    :host([data-start-mode='push'][start-opened][data-end-mode='push'][end-opened]) .content {
      transform: translateX(
        calc(var(--k3-drawer-layout-start-width) - var(--k3-drawer-layout-end-width))
      );
    }

    /* over: drawer above content; elevation */
    :host([data-start-mode='over'][start-opened]) .drawer-start,
    :host([data-end-mode='over'][end-opened]) .drawer-end {
      box-shadow: var(--k3-sys-elevation-level3);
      z-index: 3;
    }

    @media (prefers-reduced-motion: reduce) {
      .drawer,
      .content,
      .scrim {
        transition: none;
      }
    }
    :host([data-k3-reduce-motion]) .drawer,
    :host([data-k3-reduce-motion]) .content,
    :host([data-k3-reduce-motion]) .scrim {
      transition: none;
    }
  `,
];
