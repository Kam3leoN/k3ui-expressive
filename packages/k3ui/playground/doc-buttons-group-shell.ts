/**
 * Buttons Group doc shell — Overview · Specs · Guidelines · Accessibility.
 */
import type { K3Tabs } from '../src/components/navigation/tabs.js';
import type { K3Toc } from '../src/components/navigation/toc.js';
import type { ColorMode } from '../src/theme/apply.js';
import { wireButtonsGroupOverviewLive } from './doc-buttons-group-overview-live.js';
import { revealActiveDocTab } from './doc-tabs-reveal.js';
import {
  DOC_BUTTONS_GROUP_CONTRACT,
  applyScopedDocTheme,
  docM3T,
  docM3TabPinScrollTop,
  docM3TocItems,
  releaseScopedDocTheme,
  setMsIcon,
  syncDocM3TocScrollOffset,
  wireDocM3StickyTabs,
  type DocM3StickyHandle,
  type DocM3TocSpec,
} from './doc-m3-shell.js';
import {
  docPageTabsFor,
  docRouteHash,
  parseDocRoute,
  type DocPageTab,
} from './doc-route.js';

const C = DOC_BUTTONS_GROUP_CONTRACT;

const INDEX_TAB: DocPageTab[] = [...C.tabs];

const TAB_INDEX: Partial<Record<DocPageTab, number>> = Object.fromEntries(
  INDEX_TAB.map((tab, i) => [tab, i]),
);

const TOC_SPECS: Partial<Record<DocPageTab, DocM3TocSpec[]>> = {
  overview: [
    { key: 'doc.button-group.tab.overview', href: '#bgrp-overview-intro', fallback: 'Overview' },
    {
      key: 'doc.button-group.option.variant',
      href: '#bgrp-overview-variant',
      fallback: 'Variant',
    },
    {
      key: 'doc.button-group.option.selection',
      href: '#bgrp-overview-selection',
      fallback: 'Selection',
    },
    {
      key: 'doc.button-group.option.shape',
      href: '#bgrp-overview-shape',
      fallback: 'Shape',
    },
    { key: 'doc.button-group.option.size', href: '#bgrp-overview-size', fallback: 'Size' },
    {
      key: 'doc.button-group.option.orientation',
      href: '#bgrp-overview-orientation',
      fallback: 'Orientation',
    },
    {
      key: 'doc.button-group.option.labels',
      href: '#bgrp-overview-labels',
      fallback: 'Labels',
    },
    { key: 'doc.button-group.option.arrows', href: '#bgrp-overview-arrows', fallback: 'Arrows' },
  ],
  specs: [
    {
      key: 'doc.button-group.section.variants',
      href: '#bgrp-specs-variants',
      fallback: 'Variants',
    },
    { key: 'doc.button-group.specs.gaps', href: '#bgrp-specs-gaps', fallback: 'Gaps' },
    {
      key: 'doc.button-group.specs.configurations',
      href: '#bgrp-specs-configurations',
      fallback: 'Configurations',
    },
    {
      key: 'doc.button-group.specs.motion',
      href: '#bgrp-specs-motion',
      fallback: 'Motion',
    },
    { key: 'doc.usage.title', href: '#bgrp-develop-usage', fallback: 'Usage' },
    { key: 'doc.button-group.toc.api', href: '#bgrp-develop-api', fallback: 'API' },
    { key: 'doc.section.theming', href: '#bgrp-develop-theming', fallback: 'Theming' },
  ],
  guidelines: [
    { key: 'doc.button-group.guidelines.when', href: '#bgrp-guidelines-when', fallback: 'When' },
    {
      key: 'doc.button-group.guidelines.behavior',
      href: '#bgrp-guidelines-behavior',
      fallback: 'Behavior',
    },
    {
      key: 'doc.button-group.guidelines.shape',
      href: '#bgrp-guidelines-shape',
      fallback: 'Shape',
    },
    {
      key: 'doc.button-group.guidelines.connected',
      href: '#bgrp-guidelines-connected',
      fallback: 'Connected',
    },
    {
      key: 'doc.button-group.guidelines.adaptive',
      href: '#bgrp-guidelines-adaptive',
      fallback: 'Adaptive',
    },
    {
      key: 'doc.button-group.guidelines.duo',
      href: '#bgrp-guidelines-duo',
      fallback: 'Two actions',
    },
  ],
  accessibility: [
    {
      key: 'doc.button-group.a11yIntro.title',
      href: '#bgrp-a11y-intro',
      fallback: 'Use cases',
    },
    { key: 'doc.section.keyboard', href: '#bgrp-a11y-keyboard', fallback: 'Keyboard' },
    { key: 'doc.section.focus', href: '#bgrp-a11y-focus', fallback: 'Focus' },
    { key: 'doc.section.a11y', href: '#bgrp-a11y-a11y', fallback: 'Accessibility' },
  ],
};

let resolvedIsDarkFn: () => boolean = () => false;
let heroMode: ColorMode = 'light';
let applyingHero = false;
let applyingDemoFrame = false;
let stickyHandle: DocM3StickyHandle | null = null;

function page(): HTMLElement | null {
  return document.getElementById(C.pageElId);
}

function heroCard(): HTMLElement | null {
  return document.getElementById(C.heroThemeId);
}

function tabsEl(): (K3Tabs & HTMLElement) | null {
  return document.getElementById(C.tabsId) as (K3Tabs & HTMLElement) | null;
}

function tocEl(): (K3Toc & HTMLElement) | null {
  return document.getElementById(C.tocId) as (K3Toc & HTMLElement) | null;
}

function groupTabFromHash(): DocPageTab {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const { pageId, tab } = parseDocRoute(raw);
  if (pageId === C.pageId && tab && INDEX_TAB.includes(tab)) return tab;
  return 'overview';
}

function applyHeroTheme(mode: ColorMode): void {
  const card = heroCard();
  if (!card) return;
  heroMode = mode === 'dark' ? 'dark' : 'light';
  card.dataset.heroColorMode = heroMode;
  applyingHero = true;
  try {
    applyScopedDocTheme(card, heroMode, { amoled: false });
  } finally {
    applyingHero = false;
  }
  syncHeroToggleChrome();
}

function syncHeroThemeFromGlobal(): void {
  applyHeroTheme(resolvedIsDarkFn() ? 'dark' : 'light');
}

function syncHeroToggleChrome(): void {
  const btn = document.getElementById(C.heroToggleId);
  const icon = btn?.querySelector<HTMLElement>('[data-k3-icon], .ms') ?? null;
  if (!btn) return;
  const cardIsDark = heroMode === 'dark';
  setMsIcon(icon, cardIsDark ? 'light_mode' : 'dark_mode');
  const labelKey = cardIsDark ? 'doc.button.hero.theme.light' : 'doc.button.hero.theme.dark';
  btn.setAttribute(
    'aria-label',
    cardIsDark ? 'Show this block in light mode' : 'Show this block in dark mode',
  );
  btn.dataset.i18nAriaLabel = labelKey;
  btn.setAttribute('aria-pressed', cardIsDark ? 'true' : 'false');
}

function setTabPanels(tab: DocPageTab): void {
  const root = page();
  if (!root) return;
  root.querySelectorAll<HTMLElement>(`[${C.tabAttr}]`).forEach((panel) => {
    const match = panel.getAttribute(C.tabAttr) === tab;
    panel.hidden = !match;
    panel.toggleAttribute('data-active', match);
  });
  syncButtonsGroupToc(tab);
}

function syncButtonsGroupToc(tab: DocPageTab = groupTabFromHash()): void {
  const toc = tocEl();
  if (!toc) return;
  const items = docM3TocItems(TOC_SPECS[tab] ?? []);
  toc.items = items;
  toc.setAttribute('items', JSON.stringify(items));
}

export function buttonsGroupTabPinScrollTop(scroll: HTMLElement): number {
  return docM3TabPinScrollTop(scroll, C.tabsSentinelId);
}

export function scrollButtonsGroupTabPaneToTop(): void {
  const scroll = document.querySelector<HTMLElement>('.shell-scroll');
  const sticky = document.getElementById(C.tabsStickyId);
  if (!scroll) return;
  const pin = buttonsGroupTabPinScrollTop(scroll);
  if (scroll.scrollTop <= pin) return;
  scroll.scrollTop = pin;
  sticky?.toggleAttribute('data-stuck', true);
}

export function applyButtonsGroupDocTab(tab: DocPageTab): void {
  const tabs = tabsEl();
  const idx = TAB_INDEX[tab] ?? 0;
  if (tabs) tabs.index = idx;
  revealActiveDocTab(tabs);
  setTabPanels(tab);
  scrollButtonsGroupTabPaneToTop();
}

export function syncButtonsGroupDocFromHash(): void {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const { pageId, tab } = parseDocRoute(raw);
  if (pageId !== C.pageId || !tab) return;
  if (!INDEX_TAB.includes(tab)) {
    applyButtonsGroupDocTab('overview');
    return;
  }
  applyButtonsGroupDocTab(tab);
}

function writeTabHash(tab: DocPageTab): void {
  const next = docRouteHash(C.pageId, tab);
  if (location.hash === next) return;
  history.pushState(null, '', next);
}

function onTabsChange(e: Event): void {
  const detail = (e as CustomEvent<{ index?: number }>).detail;
  const index = typeof detail?.index === 'number' ? detail.index : (tabsEl()?.index ?? 0);
  const tab = INDEX_TAB[index] ?? 'overview';
  applyButtonsGroupDocTab(tab);
  writeTabHash(tab);
}

function wireHeroToggle(): void {
  const btn = document.getElementById(C.heroToggleId);
  if (!btn || btn.dataset.wired === '1') return;
  btn.dataset.wired = '1';
  const flip = (): void => {
    applyHeroTheme(heroMode === 'dark' ? 'light' : 'dark');
  };
  btn.addEventListener('k3-click', flip);
  if (!customElements.get('k3-icon-button')) {
    btn.addEventListener('click', flip);
    void customElements.whenDefined('k3-icon-button').then(() => {
      btn.removeEventListener('click', flip);
    });
  }
}

function applyDemoFrameTheme(frame: HTMLElement, mode: ColorMode): void {
  const next = mode === 'dark' ? 'dark' : 'light';
  frame.dataset.demoColorMode = next;
  applyingDemoFrame = true;
  try {
    applyScopedDocTheme(frame, next, { amoled: false });
  } finally {
    applyingDemoFrame = false;
  }
  const btn = frame.querySelector<HTMLElement>('.demo-frame__theme-toggle');
  const icon = btn?.querySelector<HTMLElement>('[data-k3-icon], .ms') ?? null;
  const isDark = next === 'dark';
  setMsIcon(icon, isDark ? 'light_mode' : 'dark_mode');
  if (btn) {
    const labelKey = isDark ? 'doc.button.demo.theme.light' : 'doc.button.demo.theme.dark';
    btn.setAttribute(
      'aria-label',
      isDark ? 'Show this demo in light mode' : 'Show this demo in dark mode',
    );
    btn.dataset.i18nAriaLabel = labelKey;
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  }
}

function wireDemoFrameThemes(): void {
  const root = page();
  if (!root) return;
  const frames = root.querySelectorAll<HTMLElement>(
    `[${C.tabAttr}="overview"] .demo-frame--cases, [${C.tabAttr}="overview"] .demo-frame--live`,
  );
  const pageDark = resolvedIsDarkFn();
  frames.forEach((frame) => {
    if (frame.dataset.themeWired === '1') return;
    frame.dataset.themeWired = '1';
    frame.classList.add('demo-frame--themed');
    let btn = frame.querySelector<HTMLElement>('.demo-frame__theme-toggle');
    if (!btn) {
      btn = document.createElement('k3-icon-button');
      btn.className = 'demo-frame__theme-toggle';
      btn.setAttribute('variant', 'tonal');
      btn.setAttribute('size', 'sm');
      btn.setAttribute('shape', 'round');
      const icon = document.createElement('span');
      icon.className = 'ms notranslate';
      icon.setAttribute('translate', 'no');
      icon.setAttribute('lang', 'zxx');
      icon.setAttribute('aria-hidden', 'true');
      btn.appendChild(icon);
      frame.appendChild(btn);
    }
    const initial: ColorMode = pageDark ? 'dark' : 'light';
    applyDemoFrameTheme(frame, initial);
    const flip = (): void => {
      const cur = frame.dataset.demoColorMode === 'dark' ? 'dark' : 'light';
      applyDemoFrameTheme(frame, cur === 'dark' ? 'light' : 'dark');
    };
    btn.addEventListener('k3-click', flip);
  });
}

function wireGlobalThemeFollow(): void {
  const root = page();
  if (!root || root.dataset.themeFollowWired === '1') return;
  root.dataset.themeFollowWired = '1';
  document.addEventListener('k3-theme-change', () => {
    if (applyingHero || applyingDemoFrame) return;
    if (!page()?.hasAttribute(C.shellReadyAttr)) return;
    syncHeroThemeFromGlobal();
  });
}

function wireTabsChange(): void {
  const tabs = tabsEl();
  if (!tabs || tabs.dataset.tabWired === '1') return;
  tabs.dataset.tabWired = '1';
  tabs.addEventListener('k3-change', onTabsChange);
}

function wireStickyDocTabs(): void {
  stickyHandle?.disconnect();
  stickyHandle = wireDocM3StickyTabs({
    stickyId: C.tabsStickyId,
    sentinelId: C.tabsSentinelId,
    pinScrollTop: buttonsGroupTabPinScrollTop,
  });
}

function syncTocScrollOffset(): void {
  const toc = tocEl();
  const groupPage = page();
  if (!toc || !groupPage) return;
  syncDocM3TocScrollOffset({ pageEl: groupPage, toc });
}

export async function wireButtonsGroupDocShell(opts: {
  resolvedIsDark: () => boolean;
  register: (tags: string[]) => Promise<unknown>;
}): Promise<void> {
  resolvedIsDarkFn = opts.resolvedIsDark;
  await opts.register([
    'k3-tabs',
    'k3-toc',
    'k3-button',
    'k3-icon-button',
    'k3-button-group',
    'k3-chip',
  ]);

  wireTabsChange();
  wireGlobalThemeFollow();
  syncHeroThemeFromGlobal();
  wireHeroToggle();
  try {
    wireDemoFrameThemes();
  } catch {
    /* progressive */
  }
  try {
    wireButtonsGroupOverviewLive();
  } catch {
    /* progressive */
  }
  syncButtonsGroupDocFromHash();
  wireStickyDocTabs();
  syncTocScrollOffset();
  requestAnimationFrame(() => syncTocScrollOffset());
  page()?.setAttribute(C.shellReadyAttr, 'ready');
}

export function releaseButtonsGroupHeroTheme(): void {
  releaseScopedDocTheme(heroCard());
}

export function releaseButtonsGroupDemoFrameThemes(): void {
  const root = page();
  root
    ?.querySelectorAll<HTMLElement>('.demo-frame--themed')
    .forEach((frame) => releaseScopedDocTheme(frame));
}

export function releaseButtonsGroupDocShell(): void {
  releaseButtonsGroupHeroTheme();
  releaseButtonsGroupDemoFrameThemes();
  stickyHandle?.disconnect();
  stickyHandle = null;
  const root = page();
  if (root) {
    root.removeAttribute(C.shellReadyAttr);
    delete root.dataset.overviewLiveWired;
    delete root.dataset.arrowWired;
    delete root.dataset.themeFollowWired;
    root.querySelectorAll<HTMLElement>('[data-arrow-step]').forEach((btn) => {
      delete btn.dataset.arrowStepWired;
    });
  }
}

export { docM3T as buttonsGroupDocT, docPageTabsFor };