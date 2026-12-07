/**
 * Buttons Grid doc shell — Overview · Specs · Guidelines · Accessibility.
 * Custom maison component — hero chips: Custom (filled) + Expressive (tonal).
 */
import type { K3Tabs } from '../src/components/navigation/tabs.js';
import type { K3Toc } from '../src/components/navigation/toc.js';
import type { ColorMode } from '../src/theme/apply.js';
import { wireButtonsGridOverviewLive } from './doc-buttons-grid-overview-live.js';
import { revealActiveDocTab } from './doc-tabs-reveal.js';
import {
  DOC_BUTTONS_GRID_CONTRACT,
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

const C = DOC_BUTTONS_GRID_CONTRACT;

const INDEX_TAB: DocPageTab[] = [...C.tabs];

const TAB_INDEX: Partial<Record<DocPageTab, number>> = Object.fromEntries(
  INDEX_TAB.map((tab, i) => [tab, i]),
);

const TOC_SPECS: Partial<Record<DocPageTab, DocM3TocSpec[]>> = {
  overview: [
    { key: 'doc.button-grid.tab.overview', href: '#bg-overview-intro', fallback: 'Overview' },
    { key: 'doc.button-grid.option.variant', href: '#bg-overview-variant', fallback: 'Variant' },
    { key: 'doc.button-grid.option.trigger', href: '#bg-overview-trigger', fallback: 'Trigger' },
    { key: 'doc.button-grid.option.count', href: '#bg-overview-count', fallback: 'Count' },
    {
      key: 'doc.button-grid.option.orientation',
      href: '#bg-overview-orientation',
      fallback: 'Orientation',
    },
    { key: 'doc.button-grid.option.order', href: '#bg-overview-order', fallback: 'Order' },
  ],
  specs: [
    { key: 'doc.button-grid.section.variants', href: '#bg-specs-variants', fallback: 'Variants' },
    {
      key: 'doc.button-grid.section.configurations',
      href: '#bg-specs-configurations',
      fallback: 'Configurations',
    },
    { key: 'doc.usage.title', href: '#bg-develop-usage', fallback: 'Usage' },
    { key: 'doc.button-grid.toc.api', href: '#bg-develop-api', fallback: 'API' },
    { key: 'doc.section.theming', href: '#bg-develop-theming', fallback: 'Theming' },
  ],
  guidelines: [
    { key: 'doc.button-grid.guidelines.limits', href: '#bg-guidelines-limits', fallback: 'Limits' },
    { key: 'doc.button-grid.guidelines.pin', href: '#bg-guidelines-pin', fallback: 'PIN pads' },
    { key: 'doc.button-grid.guidelines.duo', href: '#bg-guidelines-duo', fallback: 'Two actions' },
  ],
  accessibility: [
    { key: 'doc.button-grid.a11yIntro.title', href: '#bg-a11y-intro', fallback: 'Use cases' },
    { key: 'doc.section.keyboard', href: '#bg-a11y-keyboard', fallback: 'Keyboard' },
    { key: 'doc.section.focus', href: '#bg-a11y-focus', fallback: 'Focus' },
    { key: 'doc.section.a11y', href: '#bg-a11y-a11y', fallback: 'Accessibility' },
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

function gridTabFromHash(): DocPageTab {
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
  syncGridToc(tab);
}

function syncGridToc(tab: DocPageTab = gridTabFromHash()): void {
  const toc = tocEl();
  if (!toc) return;
  const items = docM3TocItems(TOC_SPECS[tab] ?? []);
  toc.items = items;
  toc.setAttribute('items', JSON.stringify(items));
}

export function buttonsGridTabPinScrollTop(scroll: HTMLElement): number {
  return docM3TabPinScrollTop(scroll, C.tabsSentinelId);
}

export function scrollButtonsGridTabPaneToTop(): void {
  const scroll = document.querySelector<HTMLElement>('.shell-scroll');
  const sticky = document.getElementById(C.tabsStickyId);
  if (!scroll) return;
  const pin = buttonsGridTabPinScrollTop(scroll);
  if (scroll.scrollTop <= pin) return;
  scroll.scrollTop = pin;
  sticky?.toggleAttribute('data-stuck', true);
}

export function applyButtonsGridDocTab(tab: DocPageTab): void {
  const tabs = tabsEl();
  const idx = TAB_INDEX[tab] ?? 0;
  if (tabs) tabs.index = idx;
  revealActiveDocTab(tabs);
  setTabPanels(tab);
  scrollButtonsGridTabPaneToTop();
}

export function syncButtonsGridDocFromHash(): void {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const { pageId, tab } = parseDocRoute(raw);
  if (pageId !== C.pageId || !tab) return;
  if (!INDEX_TAB.includes(tab)) {
    applyButtonsGridDocTab('overview');
    return;
  }
  applyButtonsGridDocTab(tab);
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
  applyButtonsGridDocTab(tab);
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
  frames.forEach((frame, i) => {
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
    void i;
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
    pinScrollTop: buttonsGridTabPinScrollTop,
  });
}

function syncTocScrollOffset(): void {
  const toc = tocEl();
  const buttonsPage = page();
  if (!toc || !buttonsPage) return;
  syncDocM3TocScrollOffset({ pageEl: buttonsPage, toc });
}

export async function wireButtonsGridDocShell(opts: {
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
    'k3-button-grid',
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
    wireButtonsGridOverviewLive();
  } catch {
    /* progressive */
  }
  syncButtonsGridDocFromHash();
  wireStickyDocTabs();
  syncTocScrollOffset();
  requestAnimationFrame(() => syncTocScrollOffset());
  page()?.setAttribute(C.shellReadyAttr, 'ready');
}

export function releaseButtonsGridHeroTheme(): void {
  releaseScopedDocTheme(heroCard());
}

export function releaseButtonsGridDemoFrameThemes(): void {
  const root = page();
  root
    ?.querySelectorAll<HTMLElement>('.demo-frame--themed')
    .forEach((frame) => releaseScopedDocTheme(frame));
}

export function releaseButtonsGridDocShell(): void {
  releaseButtonsGridHeroTheme();
  releaseButtonsGridDemoFrameThemes();
  stickyHandle?.disconnect();
  stickyHandle = null;
  const root = page();
  if (root) {
    root.removeAttribute(C.shellReadyAttr);
    delete root.dataset.overviewLiveWired;
    delete root.dataset.themeFollowWired;
  }
}

export { docM3T as buttonsGridDocT, docPageTabsFor };
