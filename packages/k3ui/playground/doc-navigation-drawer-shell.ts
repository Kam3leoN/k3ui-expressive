/**
 * Navigation drawer doc shell — Overview · Specs · Guidelines · Accessibility.
 */
import type { K3Tabs } from '../src/components/navigation/tabs.js';
import type { K3Toc } from '../src/components/navigation/toc.js';
import type { ColorMode } from '../src/theme/apply.js';
import { wireNavigationDrawerOverviewLive } from './doc-navigation-drawer-overview-live.js';
import { revealActiveDocTab } from './doc-tabs-reveal.js';
import {
  DOC_NAVIGATION_DRAWER_CONTRACT,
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

const C = DOC_NAVIGATION_DRAWER_CONTRACT;

const INDEX_TAB: DocPageTab[] = [...C.tabs];

const TAB_INDEX: Partial<Record<DocPageTab, number>> = Object.fromEntries(
  INDEX_TAB.map((tab, i) => [tab, i]),
);

const TOC_SPECS: Partial<Record<DocPageTab, DocM3TocSpec[]>> = {
  overview: [
    {
      key: 'doc.navigation-drawer.tab.overview',
      href: '#nd-overview-intro',
      fallback: 'Overview',
    },
    {
      key: 'doc.navigation-drawer.option.density',
      href: '#nd-overview-density',
      fallback: 'Density',
    },
    {
      key: 'doc.navigation-drawer.option.icons',
      href: '#nd-overview-icons',
      fallback: 'Icons',
    },
    {
      key: 'doc.navigation-drawer.option.sections',
      href: '#nd-overview-sections',
      fallback: 'Sections',
    },
    {
      key: 'doc.navigation-drawer.option.variant',
      href: '#nd-overview-variant',
      fallback: 'Variant',
    },
    {
      key: 'doc.navigation-drawer.option.position',
      href: '#nd-overview-position',
      fallback: 'Position',
    },
  ],
  specs: [
    {
      key: 'doc.navigation-drawer.specs.measurements',
      href: '#nd-specs-measurements',
      fallback: 'Measurements',
    },
    { key: 'doc.usage.title', href: '#nd-develop-usage', fallback: 'Usage' },
    { key: 'doc.navigation-drawer.toc.api', href: '#nd-develop-api', fallback: 'API' },
    { key: 'doc.section.theming', href: '#nd-develop-theming', fallback: 'Theming' },
  ],
  guidelines: [
    {
      key: 'doc.navigation-drawer.guidelines.when',
      href: '#nd-guidelines-when',
      fallback: 'When',
    },
    {
      key: 'doc.navigation-drawer.guidelines.adaptive',
      href: '#nd-guidelines-adaptive',
      fallback: 'Adaptive',
    },
    {
      key: 'doc.navigation-drawer.guidelines.density',
      href: '#nd-guidelines-density',
      fallback: 'Density',
    },
  ],
  accessibility: [
    {
      key: 'doc.navigation-drawer.a11yIntro.title',
      href: '#nd-a11y-intro',
      fallback: 'Use cases',
    },
    { key: 'doc.section.keyboard', href: '#nd-a11y-keyboard', fallback: 'Keyboard' },
    { key: 'doc.section.focus', href: '#nd-a11y-focus', fallback: 'Focus' },
    { key: 'doc.section.a11y', href: '#nd-a11y-a11y', fallback: 'Accessibility' },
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

function drawerTabFromHash(): DocPageTab {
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
  syncNavigationDrawerToc(tab);
}

function syncNavigationDrawerToc(tab: DocPageTab = drawerTabFromHash()): void {
  const toc = tocEl();
  if (!toc) return;
  const items = docM3TocItems(TOC_SPECS[tab] ?? []);
  toc.items = items;
  toc.setAttribute('items', JSON.stringify(items));
}

export function navigationDrawerTabPinScrollTop(scroll: HTMLElement): number {
  return docM3TabPinScrollTop(scroll, C.tabsSentinelId);
}

export function scrollNavigationDrawerTabPaneToTop(): void {
  const scroll = document.querySelector<HTMLElement>('.shell-scroll');
  const sticky = document.getElementById(C.tabsStickyId);
  if (!scroll) return;
  const pin = navigationDrawerTabPinScrollTop(scroll);
  if (scroll.scrollTop <= pin) return;
  scroll.scrollTop = pin;
  sticky?.toggleAttribute('data-stuck', true);
}

export function applyNavigationDrawerDocTab(tab: DocPageTab): void {
  const tabs = tabsEl();
  const idx = TAB_INDEX[tab] ?? 0;
  if (tabs) tabs.index = idx;
  revealActiveDocTab(tabs);
  setTabPanels(tab);
  scrollNavigationDrawerTabPaneToTop();
}

export function syncNavigationDrawerDocFromHash(): void {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const { pageId, tab } = parseDocRoute(raw);
  if (pageId !== C.pageId || !tab) return;
  if (!INDEX_TAB.includes(tab)) {
    applyNavigationDrawerDocTab('overview');
    return;
  }
  applyNavigationDrawerDocTab(tab);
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
  applyNavigationDrawerDocTab(tab);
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
    pinScrollTop: navigationDrawerTabPinScrollTop,
  });
}

function syncTocScrollOffset(): void {
  const toc = tocEl();
  const drawerPage = page();
  if (!toc || !drawerPage) return;
  syncDocM3TocScrollOffset({ pageEl: drawerPage, toc });
}

export async function wireNavigationDrawerDocShell(opts: {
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
    'k3-navigation-drawer',
    'k3-navigation-drawer-item',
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
    wireNavigationDrawerOverviewLive();
  } catch {
    /* progressive */
  }
  syncNavigationDrawerDocFromHash();
  wireStickyDocTabs();
  syncTocScrollOffset();
  requestAnimationFrame(() => syncTocScrollOffset());
  page()?.setAttribute(C.shellReadyAttr, 'ready');
}

export function releaseNavigationDrawerHeroTheme(): void {
  releaseScopedDocTheme(heroCard());
}

export function releaseNavigationDrawerDemoFrameThemes(): void {
  const root = page();
  root?.querySelectorAll<HTMLElement>('.demo-frame--themed').forEach((frame) => {
    releaseScopedDocTheme(frame);
    delete frame.dataset.themeWired;
    delete frame.dataset.demoColorMode;
    frame.classList.remove('demo-frame--themed');
  });
}

export function releaseNavigationDrawerDocShell(): void {
  releaseNavigationDrawerHeroTheme();
  releaseNavigationDrawerDemoFrameThemes();
  stickyHandle?.disconnect();
  stickyHandle = null;
  const root = page();
  if (root) {
    root.removeAttribute(C.shellReadyAttr);
    delete root.dataset.overviewLiveWired;
    delete root.dataset.themeFollowWired;
    root.querySelectorAll<HTMLElement>('[data-nd-modal-open]').forEach((btn) => {
      delete btn.dataset.ndModalOpenWired;
    });
    root.querySelectorAll<HTMLElement>('.demo-frame__theme-toggle').forEach((btn) => {
      btn.remove();
    });
  }
}

export { docM3T as navigationDrawerDocT, docPageTabsFor };