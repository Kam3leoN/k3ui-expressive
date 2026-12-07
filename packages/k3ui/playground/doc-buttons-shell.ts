/**
 * Buttons doc shell — scoped hero theme + Overview / Specs / Guidelines / A11y + TOC.
 * Built on shared `doc-m3-shell` primitives (see skill `k3ui-doc-m3-page`).
 */
import type { K3Tabs } from '../src/components/navigation/tabs.js';
import type { K3Toc } from '../src/components/navigation/toc.js';
import type { ColorMode } from '../src/theme/apply.js';
import { wireButtonsDocLabs } from './doc-buttons-labs.js';
import { revealActiveDocTab } from './doc-tabs-reveal.js';
import { wireButtonsGuidelinesLive } from './doc-buttons-guidelines-live.js';
import { wireButtonsOverviewLive } from './doc-buttons-overview-live.js';
import {
  DOC_BUTTONS_CONTRACT,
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
import { docRouteHash, isDocPageTab, parseDocRoute, type DocPageTab } from './doc-route.js';

const C = DOC_BUTTONS_CONTRACT;

const TAB_INDEX: Record<DocPageTab, number> = {
  overview: 0,
  specs: 1,
  guidelines: 2,
  accessibility: 3,
};

const INDEX_TAB: DocPageTab[] = ['overview', 'specs', 'guidelines', 'accessibility'];

const TOC_SPECS: Record<DocPageTab, DocM3TocSpec[]> = {
  overview: [
    { key: 'doc.button.tab.overview', href: '#btn-overview-intro', fallback: 'Overview' },
    { key: 'doc.button.option.variant', href: '#btn-overview-variant', fallback: 'Color' },
    { key: 'doc.button.option.size', href: '#btn-overview-size', fallback: 'Size' },
    { key: 'doc.button.option.padding', href: '#btn-overview-padding', fallback: 'Padding' },
    { key: 'doc.button.option.shape', href: '#btn-overview-shape', fallback: 'Shape' },
    { key: 'doc.button.option.icon', href: '#btn-overview-icon', fallback: 'Icon' },
    { key: 'doc.button.option.toggle', href: '#btn-overview-toggle', fallback: 'Toggle' },
    { key: 'doc.section.states', href: '#btn-overview-state', fallback: 'States' },
  ],
  specs: [
    { key: 'doc.button.section.variants', href: '#btn-specs-variants', fallback: 'Variants' },
    {
      key: 'doc.button.specs.configurations.title',
      href: '#btn-specs-configurations',
      fallback: 'Configurations',
    },
    { key: 'doc.usage.title', href: '#btn-develop-usage', fallback: 'Usage' },
    { key: 'doc.button.toc.api', href: '#btn-develop-api', fallback: 'API' },
    { key: 'doc.section.theming', href: '#btn-develop-theming', fallback: 'Theming' },
    {
      key: 'doc.button.measurements.title',
      href: '#btn-develop-measurements',
      fallback: 'Measurements',
    },
    { key: 'doc.button.colorMatrix.title', href: '#btn-specs-color-matrix', fallback: 'Color' },
    { key: 'doc.button.baseline.title', href: '#btn-specs-baseline', fallback: 'Baseline tokens' },
  ],
  guidelines: [
    { key: 'doc.button.guidelines.title', href: '#btn-guidelines', fallback: 'Usage' },
    {
      key: 'doc.button.guidelines.hierarchy.title',
      href: '#btn-guidelines-hierarchy',
      fallback: 'Hierarchy',
    },
    {
      key: 'doc.button.guidelines.toggle.title',
      href: '#btn-guidelines-toggle',
      fallback: 'Toggle',
    },
    {
      key: 'doc.button.guidelines.labels.title',
      href: '#btn-guidelines-labels',
      fallback: 'Labels',
    },
    {
      key: 'doc.button.guidelines.icon.title',
      href: '#btn-guidelines-icon',
      fallback: 'Icon',
    },
    {
      key: 'doc.button.guidelines.width.title',
      href: '#btn-guidelines-width',
      fallback: 'Width',
    },
    {
      key: 'doc.button.guidelines.styles.title',
      href: '#btn-guidelines-styles',
      fallback: 'Color styles',
    },
  ],
  accessibility: [
    { key: 'doc.button.a11yIntro.title', href: '#btn-a11y-intro', fallback: 'Use cases' },
    { key: 'doc.section.keyboard', href: '#btn-a11y-keyboard', fallback: 'Keyboard' },
    { key: 'doc.section.focus', href: '#btn-a11y-focus', fallback: 'Focus' },
    { key: 'doc.section.motion', href: '#btn-a11y-motion', fallback: 'Motion' },
    { key: 'doc.section.a11y', href: '#btn-a11y-a11y', fallback: 'Accessibility' },
    {
      key: 'doc.button.a11yContrast.title',
      href: '#btn-a11y-contrast',
      fallback: 'Contrast',
    },
    {
      key: 'doc.button.a11yTextScale.title',
      href: '#btn-a11y-text-scale',
      fallback: '200% text',
    },
    {
      key: 'doc.button.a11yRapid.title',
      href: '#btn-a11y-rapid',
      fallback: 'Rapid clicks',
    },
    {
      key: 'doc.button.a11yLabeling.title',
      href: '#btn-a11y-labeling',
      fallback: 'Labeling',
    },
    { key: 'doc.button.a11yLabs.title', href: '#btn-a11y-labs', fallback: 'Labs' },
  ],
};

let resolvedIsDarkFn: () => boolean = () => false;
/** Right-pane scoped scheme — follows page until the user toggles. */
let heroMode: ColorMode = 'light';
/** Skip document listener while we write the scoped card theme. */
let applyingHero = false;
/** Skip document listener while writing a demo-frame scoped theme. */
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
  const labelText = cardIsDark
    ? 'Show this block in light mode'
    : 'Show this block in dark mode';
  btn.setAttribute('aria-label', labelText);
  btn.dataset.i18nAriaLabel = labelKey;
  btn.setAttribute('aria-pressed', cardIsDark ? 'true' : 'false');
}

function flipHeroTheme(): void {
  applyHeroTheme(heroMode === 'dark' ? 'light' : 'dark');
}

function setTabPanels(tab: DocPageTab): void {
  const root = page();
  if (!root) return;
  root.querySelectorAll<HTMLElement>(`[${C.tabAttr}]`).forEach((panel) => {
    const match = panel.getAttribute(C.tabAttr) === tab;
    panel.hidden = !match;
    panel.toggleAttribute('data-active', match);
  });
  syncButtonsToc(tab);
}

function syncButtonsToc(tab: DocPageTab = buttonsTabFromHash()): void {
  const toc = tocEl();
  if (!toc) return;
  const items = docM3TocItems(TOC_SPECS[tab]);
  toc.items = items;
  toc.setAttribute('items', JSON.stringify(items));
}

/**
 * Scroll Y where sticky tabs pin under the appbar (hero scrolled away).
 * Uses the non-sticky sentinel so layout Y is correct even when tabs are stuck.
 */
export function buttonsTabPinScrollTop(scroll: HTMLElement): number {
  return docM3TabPinScrollTop(scroll, C.tabsSentinelId);
}

/**
 * After a tab switch while scrolled past the hero: jump to the pin so the new
 * pane starts under the stuck tabs — not mid-page, and not back on the cards.
 */
export function scrollButtonsTabPaneToTop(): void {
  const scroll = document.querySelector<HTMLElement>('.shell-scroll');
  const sticky = document.getElementById(C.tabsStickyId);
  if (!scroll) return;
  const pin = buttonsTabPinScrollTop(scroll);
  if (scroll.scrollTop <= pin) return;
  scroll.scrollTop = pin;
  sticky?.toggleAttribute('data-stuck', true);
}

/** Apply tab UI + panels from a DocPageTab (does not write location). */
export function applyButtonsDocTab(tab: DocPageTab): void {
  const tabs = tabsEl();
  if (tabs) tabs.index = TAB_INDEX[tab];
  revealActiveDocTab(tabs);
  setTabPanels(tab);
  scrollButtonsTabPaneToTop();
}

/** Read tab from hash and sync UI. */
export function syncButtonsDocFromHash(): void {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const { pageId, tab } = parseDocRoute(raw);
  if (pageId !== C.pageId || !tab) return;
  applyButtonsDocTab(tab);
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
  applyButtonsDocTab(tab);
  writeTabHash(tab);
}

function wireHeroToggle(): void {
  const btn = document.getElementById(C.heroToggleId);
  if (!btn || btn.dataset.wired === '1') return;
  btn.dataset.wired = '1';
  const flip = (): void => {
    flipHeroTheme();
  };
  btn.addEventListener('k3-click', flip);
  if (!customElements.get('k3-icon-button')) {
    btn.addEventListener('click', flip);
    void customElements.whenDefined('k3-icon-button').then(() => {
      btn.removeEventListener('click', flip);
    });
  }
}

function demoFrameMode(frame: HTMLElement): ColorMode {
  return frame.dataset.demoColorMode === 'dark' ? 'dark' : 'light';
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

/** m3 Stage-style theme control — scoped to each overview demo frame. */
function wireDemoFrameThemes(): void {
  const root = page();
  if (!root) return;
  const frames = root.querySelectorAll<HTMLElement>(
    `[${C.tabAttr}="overview"] .demo-frame--cases, [${C.tabAttr}="overview"] .demo-frame--demo, [${C.tabAttr}="overview"] .demo-frame--live`,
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
      btn.setAttribute('aria-label', 'Show this demo in dark mode');
      btn.dataset.i18nAriaLabel = 'doc.button.demo.theme.dark';
      const icon = document.createElement('span');
      setMsIcon(icon, 'dark_mode');
      btn.appendChild(icon);
      frame.appendChild(btn);
    }

    applyDemoFrameTheme(frame, pageDark ? 'dark' : 'light');

    const flip = (): void => {
      applyDemoFrameTheme(frame, demoFrameMode(frame) === 'dark' ? 'light' : 'dark');
    };
    btn.addEventListener('k3-click', flip);
    if (!customElements.get('k3-icon-button')) {
      btn.addEventListener('click', flip);
      void customElements.whenDefined('k3-icon-button').then(() => {
        btn.removeEventListener('click', flip);
      });
    }
    if (!btn.id) btn.id = `btn-demo-theme-${i}`;
  });
}

function wireTabsChange(): void {
  const tabs = tabsEl();
  if (!tabs || tabs.dataset.buttonsTabsWired === '1') return;
  tabs.dataset.buttonsTabsWired = '1';
  tabs.addEventListener('k3-change', onTabsChange);
}

function wireGlobalThemeFollow(): void {
  const root = page();
  if (!root || root.dataset.buttonsThemeFollow === '1') return;
  root.dataset.buttonsThemeFollow = '1';
  document.addEventListener('k3-theme-change', (e) => {
    if (applyingHero || applyingDemoFrame) return;
    if (!page()?.classList.contains('is-active')) return;
    if (e.target !== document.documentElement) return;
    syncHeroThemeFromGlobal();
    syncDemoFramesFromGlobal();
  });
}

function syncDemoFramesFromGlobal(): void {
  const root = page();
  if (!root) return;
  const mode: ColorMode = resolvedIsDarkFn() ? 'dark' : 'light';
  root
    .querySelectorAll<HTMLElement>(`[${C.tabAttr}="overview"] .demo-frame--themed`)
    .forEach((frame) => applyDemoFrameTheme(frame, mode));
}

function wireStickyDocTabs(): void {
  stickyHandle?.disconnect();
  stickyHandle = wireDocM3StickyTabs({
    stickyId: C.tabsStickyId,
    sentinelId: C.tabsSentinelId,
    pinScrollTop: buttonsTabPinScrollTop,
  });
}

function syncTocScrollOffset(): void {
  const toc = tocEl();
  const buttonsPage = page();
  if (!toc || !buttonsPage) return;
  syncDocM3TocScrollOffset({ pageEl: buttonsPage, toc });
}

/**
 * One-shot wire for the Buttons doc shell. Call after CEs for the page are registered.
 */
export async function wireButtonsDocShell(opts: {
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
    'k3-switch',
  ]);

  wireTabsChange();
  wireGlobalThemeFollow();
  syncHeroThemeFromGlobal();
  wireHeroToggle();
  try {
    wireDemoFrameThemes();
  } catch {
    /* Scoped demo themes are progressive — shell stays usable without them. */
  }
  try {
    wireButtonsDocLabs();
  } catch {
    /* Labs are progressive enhancement. */
  }
  try {
    wireButtonsOverviewLive();
  } catch {
    /* Overview live playgrounds are progressive. */
  }
  try {
    wireButtonsGuidelinesLive();
  } catch {
    /* Guidelines / a11y live demos are progressive. */
  }
  syncButtonsDocFromHash();
  wireStickyDocTabs();
  syncTocScrollOffset();
  requestAnimationFrame(() => syncTocScrollOffset());
  document.addEventListener('k3-locale-change', () => syncButtonsToc());
  page()?.setAttribute(C.shellReadyAttr, 'ready');
}

export function releaseButtonsDemoFrameThemes(): void {
  const root = page();
  if (!root) return;
  root.querySelectorAll<HTMLElement>('.demo-frame--themed').forEach((frame) => {
    releaseScopedDocTheme(frame);
  });
}

export function buttonsTabFromHash(): DocPageTab {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const { tab } = parseDocRoute(raw);
  return isDocPageTab(tab) ? tab : 'overview';
}

export function releaseButtonsHeroTheme(): void {
  releaseScopedDocTheme(heroCard());
}

/** Release scoped themes when navigating away from Buttons. */
export function releaseButtonsDocShell(): void {
  releaseButtonsHeroTheme();
  releaseButtonsDemoFrameThemes();
  stickyHandle?.disconnect();
  stickyHandle = null;
}

/** Re-export i18n helper for labs / live modules that need the same fallback. */
export { docM3T as buttonsDocT };
