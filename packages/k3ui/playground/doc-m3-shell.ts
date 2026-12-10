/**
 * Shared primitives for Material 3–style component doc pages
 * (hero · sticky pill tabs · TOC · scoped theme).
 *
 * Buttons is the reference implementation (`doc-buttons-shell.ts`).
 * Clone via the `k3ui-doc-m3-page` skill — keep page-specific IDs stable
 * for tests / deep links.
 */

import type { K3Toc } from '../src/components/navigation/toc.js';
import type { TocItem } from '../src/components/navigation/toc.specs.js';
import { themeApi, type ColorMode } from '../src/theme/apply.js';

/** TOC row: i18n key + anchor (text resolved at paint). */
export type DocM3TocSpec = { key: string; href: string; fallback: string };

export type DocM3ThemeHost = HTMLElement & {
  colorMode: string;
  primarySeed: string;
  colorVariant?: string;
  contrast?: string;
  motion?: string;
  amoled?: boolean;
};

/** Translate with fallback when the key is missing / untranslated. */
export function docM3T(key: string, fallback: string): string {
  const v = window.K3UI?.i18n.t(key);
  return v && v !== key ? v : fallback;
}

export function docM3TocItems(specs: readonly DocM3TocSpec[]): TocItem[] {
  return specs.map(({ key, href, fallback }) => ({
    text: docM3T(key, fallback),
    href,
  }));
}

/** Material Symbols ligature — Translate-safe (playground subset). */
export function setMsIcon(el: HTMLElement | null, name: string): void {
  if (!el) return;
  el.classList.add('ms', 'notranslate');
  el.setAttribute('translate', 'no');
  el.setAttribute('lang', 'zxx');
  el.setAttribute('data-k3-icon', name);
  el.textContent = '';
  el.setAttribute('aria-hidden', 'true');
}

export function readGlobalThemeHost(): DocM3ThemeHost | null {
  return document.getElementById('theme') as DocM3ThemeHost | null;
}

/**
 * Apply a light/dark scheme onto a scoped target (hero card or demo frame).
 * Does not flip `document.documentElement` color mode.
 */
export function applyScopedDocTheme(
  target: HTMLElement,
  mode: ColorMode,
  opts?: { amoled?: boolean },
): void {
  const global = readGlobalThemeHost();
  const next = mode === 'dark' ? 'dark' : 'light';
  themeApi.apply({
    seed: global?.primarySeed || global?.getAttribute('primary-seed') || undefined,
    secondarySeed: undefined,
    mode: next,
    motion: (global?.motion as 'expressive' | 'standard' | undefined) || undefined,
    variant: (global?.colorVariant as 'tonalspot' | undefined) || undefined,
    contrast: (global?.contrast as 'default' | undefined) || undefined,
    amoled: opts?.amoled ?? false,
    target,
  });
  target.style.removeProperty('background-color');
  target.style.removeProperty('background');
  target.style.removeProperty('background-image');
}

export function releaseScopedDocTheme(target: HTMLElement | null | undefined): void {
  if (target) themeApi.release(target);
}

/**
 * Scroll Y where sticky tabs pin under the appbar (hero scrolled away).
 * Uses a non-sticky sentinel so layout Y is correct even when tabs are stuck.
 */
export function docM3TabPinScrollTop(scroll: HTMLElement, sentinelId: string): number {
  const sentinel = document.getElementById(sentinelId);
  if (!sentinel) return 0;
  const pad = Math.max(0, Math.round(parseFloat(getComputedStyle(scroll).paddingBlockStart) || 0));
  const layoutY =
    sentinel.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
  return Math.max(0, Math.round(layoutY - pad));
}

export type DocM3StickyHandle = {
  disconnect: () => void;
  sync: () => void;
};

/** md3.io: sticky pill tabs shrink from full-bleed → body-max when stuck. */
export function wireDocM3StickyTabs(opts: {
  stickyId: string;
  sentinelId: string;
  /** CSS vars `--doc-tabs-stuck-width` / `--doc-tabs-stuck-margin-start` */
  pinScrollTop?: (scroll: HTMLElement) => number;
}): DocM3StickyHandle | null {
  const sticky = document.getElementById(opts.stickyId);
  const sentinel = document.getElementById(opts.sentinelId);
  if (!sticky || !sentinel) return null;

  const root = document.querySelector('.shell-scroll');
  const stickyTopPx = Math.max(
    0,
    Math.round(parseFloat(getComputedStyle(sticky).insetBlockStart) || 0),
  );
  const scrollPadPx =
    root instanceof Element
      ? Math.max(0, Math.round(parseFloat(getComputedStyle(root).paddingBlockStart) || 0))
      : 0;
  const pinOffsetPx = scrollPadPx + stickyTopPx;

  const syncInnerStuckLayout = (stuck: boolean): void => {
    const inner = sticky.querySelector<HTMLElement>('.doc-page-tabs-inner');
    if (!inner) return;
    if (!stuck) {
      inner.style.removeProperty('width');
      inner.style.removeProperty('max-width');
      inner.style.removeProperty('margin-inline-start');
      inner.style.removeProperty('margin-inline-end');
      return;
    }
    const cs = getComputedStyle(document.documentElement);
    const w = cs.getPropertyValue('--doc-tabs-stuck-width').trim() || '100%';
    const m = cs.getPropertyValue('--doc-tabs-stuck-margin-start').trim() || '0px';
    inner.style.width = w;
    inner.style.maxWidth = w;
    inner.style.marginInlineStart = m;
    inner.style.marginInlineEnd = 'auto';
  };

  const pinFn =
    opts.pinScrollTop ??
    ((scroll: HTMLElement) => docM3TabPinScrollTop(scroll, opts.sentinelId));

  const syncStuck = (): void => {
    let stuck = false;
    if (root instanceof HTMLElement) {
      const pin = pinFn(root);
      stuck = root.scrollTop >= Math.max(0, pin - 1);
    } else {
      stuck = sentinel.getBoundingClientRect().top <= pinOffsetPx + 0.5;
    }
    sticky.toggleAttribute('data-stuck', stuck);
    syncInnerStuckLayout(stuck);
  };

  const observer = new IntersectionObserver(() => syncStuck(), {
    root: root instanceof Element ? root : null,
    threshold: [0, 1],
    rootMargin: `-${pinOffsetPx}px 0px 0px 0px`,
  });
  observer.observe(sentinel);
  const scrollRoot = root instanceof Element ? root : null;
  scrollRoot?.addEventListener('scroll', syncStuck, { passive: true });
  syncStuck();

  return {
    sync: syncStuck,
    disconnect: () => {
      observer.disconnect();
      scrollRoot?.removeEventListener('scroll', syncStuck);
    },
  };
}

/** Publish sticky chrome height so TOC anchors clear appbar + tabs + gap. */
export function syncDocM3TocScrollOffset(opts: {
  pageEl: HTMLElement;
  toc: K3Toc & HTMLElement;
  /** Defaults to `--doc-sticky-chrome` */
  chromeVar?: string;
}): void {
  const chromeVar = opts.chromeVar ?? '--doc-sticky-chrome';
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText =
    `position:absolute;inset-block-start:0;inset-inline-start:0;visibility:hidden;pointer-events:none;block-size:var(${chromeVar})`;
  opts.pageEl.appendChild(probe);
  const px = Math.round(probe.getBoundingClientRect().height);
  probe.remove();
  if (px > 0) {
    opts.toc.scrollOffset = px;
    opts.toc.style.setProperty('--k3-toc-scroll-offset', `${px}px`);
  }
}

/**
 * Buttons reference contract — stable IDs / attrs for tests & deep links.
 * Duplicate for other pages with a new prefix (e.g. `ib-` for icon-button).
 */
export const DOC_BUTTONS_CONTRACT = {
  pageId: 'buttons',
  pageElId: 'page-buttons',
  shellReadyAttr: 'data-buttons-shell',
  tabAttr: 'data-buttons-tab',
  tabsId: 'buttons-doc-tabs',
  tabsStickyId: 'buttons-tabs-sticky',
  tabsSentinelId: 'buttons-tabs-sentinel',
  tocId: 'buttons-doc-toc',
  heroThemeId: 'btn-hero-theme',
  heroToggleId: 'btn-hero-theme-toggle',
  mounts: { specs: 'specs', a11y: 'a11y' } as const,
  tabs: ['overview', 'specs', 'guidelines', 'accessibility'] as const,
  overviewLiveKinds: [
    'variant',
    'size',
    'padding',
    'shape',
    'icon',
    'toggle',
    'state',
  ] as const,
} as const;

/**
 * Buttons Grid contract — Overview · Specs · Guidelines · Accessibility.
 * Custom / maison component — hero title card carries status chips (Custom).
 */
export const DOC_BUTTONS_GRID_CONTRACT = {
  pageId: 'buttons-grid',
  pageElId: 'page-buttons-grid',
  shellReadyAttr: 'data-buttons-grid-shell',
  tabAttr: 'data-bg-tab',
  tabsId: 'buttons-grid-doc-tabs',
  tabsStickyId: 'buttons-grid-tabs-sticky',
  tabsSentinelId: 'buttons-grid-tabs-sentinel',
  tocId: 'buttons-grid-doc-toc',
  heroThemeId: 'bg-hero-theme',
  heroToggleId: 'bg-hero-theme-toggle',
  mounts: { specs: 'specs', a11y: 'a11y' } as const,
  tabs: ['overview', 'specs', 'guidelines', 'accessibility'] as const,
  overviewLiveKinds: ['variant', 'trigger', 'count', 'orientation', 'order'] as const,
} as const;

/**
 * Buttons Group contract — Overview · Specs · Guidelines · Accessibility.
 */
export const DOC_BUTTONS_GROUP_CONTRACT = {
  pageId: 'buttons-group',
  pageElId: 'page-buttons-group',
  shellReadyAttr: 'data-buttons-group-shell',
  tabAttr: 'data-bgrp-tab',
  tabsId: 'buttons-group-doc-tabs',
  tabsStickyId: 'buttons-group-tabs-sticky',
  tabsSentinelId: 'buttons-group-tabs-sentinel',
  tocId: 'buttons-group-doc-toc',
  heroThemeId: 'bgrp-hero-theme',
  heroToggleId: 'bgrp-hero-theme-toggle',
  mounts: { specs: 'specs', a11y: 'a11y' } as const,
  tabs: ['overview', 'specs', 'guidelines', 'accessibility'] as const,
  overviewLiveKinds: [
    'variant',
    'selection',
    'shape',
    'size',
    'orientation',
    'labels',
  ] as const,
} as const;

/**
 * Navigation drawer contract — Overview · Specs · Guidelines · Accessibility.
 */
export const DOC_NAVIGATION_DRAWER_CONTRACT = {
  pageId: 'navigation-drawer',
  pageElId: 'page-navigation-drawer',
  shellReadyAttr: 'data-navigation-drawer-shell',
  tabAttr: 'data-nd-tab',
  tabsId: 'navigation-drawer-doc-tabs',
  tabsStickyId: 'navigation-drawer-tabs-sticky',
  tabsSentinelId: 'navigation-drawer-tabs-sentinel',
  tocId: 'navigation-drawer-doc-toc',
  heroThemeId: 'nd-hero-theme',
  heroToggleId: 'nd-hero-theme-toggle',
  mounts: { specs: 'specs', a11y: 'a11y' } as const,
  tabs: ['overview', 'specs', 'guidelines', 'accessibility'] as const,
  overviewLiveKinds: ['density', 'icons', 'sections', 'variant', 'position'] as const,
} as const;

/**
 * Toolbar contract — Overview · Specs · Guidelines · Accessibility.
 */
export const DOC_TOOLBAR_CONTRACT = {
  pageId: 'toolbar',
  pageElId: 'page-toolbar',
  shellReadyAttr: 'data-toolbar-shell',
  tabAttr: 'data-tb-tab',
  tabsId: 'toolbar-doc-tabs',
  tabsStickyId: 'toolbar-tabs-sticky',
  tabsSentinelId: 'toolbar-tabs-sentinel',
  tocId: 'toolbar-doc-toc',
  heroThemeId: 'tb-hero-theme',
  heroToggleId: 'tb-hero-theme-toggle',
  mounts: { specs: 'specs', a11y: 'a11y' } as const,
  tabs: ['overview', 'specs', 'guidelines', 'accessibility'] as const,
  overviewLiveKinds: [
    'variant',
    'color',
    'orientation',
    'fab',
    'expanded',
    'arrangement',
    'placement',
    'scroll',
  ] as const,
} as const;
