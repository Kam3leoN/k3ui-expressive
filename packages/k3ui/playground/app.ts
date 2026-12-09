/* Playground app — booted by main.ts after the first paint. */
import { init } from '../src/bootstrap/init.js';
import { registerMessages } from '../src/i18n/index.js';
import playgroundDocEn from './i18n/en.json';
import playgroundDocFr from './i18n/fr.json';
import type { ColorSpecVersion } from '../src/theme/apply.js';
import { registry } from '../src/registry/register.js';
import { yieldToMain } from '../src/core/yield.js';
import {
  observeFloatingChromeInset,
  syncFloatingChromeInsetInlineEnd,
  syncNavChromeInsetBlockEnd,
} from '../src/core/floating-chrome-inset.js';
import { catalog as COMPONENT_CATALOG } from '../src/registry/catalog.js';
import { buildDynamicPalettes } from '../src/theme/palettes.js';
import {
  COLOR_ROLE_GROUPS,
  colorRoleToCssVar,
  type ColorMode,
  type ColorVariant,
  type ContrastLevel,
  type MotionScheme,
} from '../src/theme/apply.js';
import {
  M2_PALETTES,
  M2_PALETTE_NAMES,
  m2PaletteCssVar,
  type M2Tone,
} from '../src/theme/m2-palettes.js';
import {
  contrastGrade,
  contrastPairFor,
  contrastRatio,
  normalizeHex,
  swatchLabelColor,
} from './color-lab.js';
import {
  SPACING_TOKENS,
  ELEVATION_TOKENS,
  ICON_SIZE_TOKENS,
  SHAPE_CORNER_TOKENS,
  MOTION_DURATION_TOKENS,
  TYPE_ROLES,
  TYPE_EMPHASIZED_ROLES,
  TYPE_FAMILIES,
} from '../src/tokens/meta.js';
import {
  catalogSearchHits,
  catalogEntryProduct,
  componentsInCategory,
  orderedComponents,
  neighborComponents,
  findComponent,
  setDocProduct,
  DOC_COMPONENTS,
  type DocProduct,
} from './catalog.js';
import { docRouteHash, parseDocRoute } from './doc-route.js';
import { initToolbarScrollDemos } from './doc-toolbar-demo.js';
import {
  releaseButtonsDocShell,
  syncButtonsDocFromHash,
  wireButtonsDocShell,
} from './doc-buttons-shell.js';
import {
  releaseButtonsGridDocShell,
  syncButtonsGridDocFromHash,
  wireButtonsGridDocShell,
} from './doc-buttons-grid-shell.js';
import {
  releaseButtonsGroupDocShell,
  syncButtonsGroupDocFromHash,
  wireButtonsGroupDocShell,
} from './doc-buttons-group-shell.js';
import {
  releaseNavigationDrawerDocShell,
  syncNavigationDrawerDocFromHash,
  wireNavigationDrawerDocShell,
} from './doc-navigation-drawer-shell.js';
import {
  releaseToolbarDocShell,
  syncToolbarDocFromHash,
  wireToolbarDocShell,
} from './doc-toolbar-shell.js';
import { isAutoDocM3Page } from './doc-m3-auto-pages.js';
import {
  DEMO_ENHANCED_ATTR,
  completeAutoDocPage,
  currentAutoDocPage,
  prepareAutoDocPageBody,
  releaseAutoDocShell,
  syncAutoDocFromHash,
  syncAutoDocTabLabels,
  upgradeAutoDocPage,
  wireAutoDocShell,
} from './doc-m3-auto-shell.js';
import { bindChords } from '../src/core/keyboard.js';
import {
  NAV_DESTINATIONS,
  NAV_BAR_DESTINATIONS,
  navDestinationsForShell,
  COMPONENT_MENU_GROUPS,
  COMPONENTS_OVERVIEW_PAGE,
  START_HUB_PAGES,
  destinationForPage,
  iconForComponent,
  type NavDestination,
} from './nav-destinations.js';
import { mountMaterialSymbols } from './material-symbols.js';
import {
  activateA11yShowcase,
  restoreA11yShowcase,
  wireA11yShowcase,
} from './a11y-showcase.js';
import { docStore, DocKeys } from './doc-store.js';
import { ariaTabs, installTabKeyboard, selectTab } from './aria-tabs.js';
import {
  DEFAULT_THEME,
  THEME_CACHE_KEY,
  THEME_SEEDS,
  THEME_STORE_KEYS,
  THEME_STORE_PREFIX,
  defaultThemeSeed,
  isThemeAwayFromDefaults,
} from './theme-defaults.js';
import {
  FONT_AXIS_META,
  applyFontAxes,
  isFontAxesAwayFromDefaults,
  loadStoredFontAxes,
  normalizeFontAxes,
  persistFontAxes,
  resetFontAxes,
  type FontAxes,
  type FontAxisId,
} from './font-axes.js';
import {
  ICON_AXIS_META,
  applyIconAxes,
  isIconAxesAwayFromDefaults,
  loadStoredIconAxes,
  normalizeIconAxes,
  persistIconAxes,
  resetIconAxes,
  type IconAxes,
  type IconAxisId,
} from './icon-axes.js';
import { mountSponsors } from './sponsors.js';
import {
  mountComponentsOverview,
  syncComponentsOverviewI18n,
} from './components-overview.js';
import { enhanceAllDemos } from './demo-enhance.js';
import { wireNavRailLab } from './nav-rail-lab.js';
import {
  isShowcasePage,
  mountShowcaseDoc,
  showcaseRequiredTags,
  unmountShowcaseDoc,
} from './showcase-mount.js';
/* API tables + Usage / doc sections — component / style pages → own chunks */
const loadDocTables = () => import('./doc-tables.js');

import {
  coercePlaygroundLocale,
  isPlaygroundLocale,
  localeMenuEntry,
  mountLocaleFlags,
  playgroundToI18n,
  syncLocaleLeadingFlag,
  type PlaygroundLocale,
} from './locale-flags.js';
import { armNavActive, navItemFromEvent } from '../src/components/navigation/nav-selection.js';
import { wireSnackbarDemo } from './snackbar-demo.js';
import { wireToastDemo } from './toast-demo.js';
import { destroyPlaygroundLiveBanner, wireBannerDemo } from './banner-demo.js';
import { wireMotionDemos, refreshMotionSpringChart } from './motion-demo.js';
import type { K3NavItem } from '../src/components/navigation/nav-item.js';
import type { DocComponent } from './catalog.js';
import { canHoverOpen } from '../src/components/containment/menu.types.js';

initToolbarScrollDemos();

const k3uxSibling = import.meta.env.VITE_K3UX_SIBLING === '1';

type SoundFxCtl = {
  isMuted: () => boolean;
  setMuted: (m: boolean) => void;
  attach?: (root?: ParentNode) => void;
  setSoundsPath?: (path: string) => void;
  play?: (name: string, type?: 'click' | 'hover' | 'enter' | 'leave' | 'custom') => void;
};
const noopSoundFx: SoundFxCtl = { isMuted: () => true, setMuted: () => {} };
let soundFxCtl: SoundFxCtl = noopSoundFx;

/** Same navigate click as nav-rail / scheme chips. */
function playUiClick(): void {
  soundFxCtl.play?.('click', 'click');
}

async function primeSoundFx(): Promise<void> {
  if (!k3uxSibling) return;
  await ensureK3ux();
  try {
    const mod = (await import('k3ux')) as {
      getSoundFx?: (opts?: { soundsPath?: string }) => SoundFxCtl;
    };
    if (!mod.getSoundFx) return;
    soundFxCtl = mod.getSoundFx({ soundsPath: '/sounds/' });
    soundFxCtl.setSoundsPath?.('/sounds/');
    soundFxCtl.attach?.(document);
  } catch {
    /* ensureK3ux already warned once */
  }
}

/**
 * Shell-critical custom elements — enough for first paint (home + chrome).
 * Remaining catalog tags register on demand per doc page.
 */
const SHELL_COMPONENTS = [
  'k3-theme',
  /* Boot veil — upgrade ASAP so SoftBurst CE replaces the light-DOM stand-in. */
  'k3-loading-indicator',
  'k3-nav-rail',
  'k3-nav-bar',
  'k3-nav-item',
  'k3-fab',
  'k3-extended-fab',
  'k3-fab-menu',
  'k3-fab-menu-item',
  'k3-scroll-to-top',
  'k3-menu',
  'k3-menu-group',
  'k3-menu-item',
  'k3-icon-button',
  'k3-search',
  'k3-chip',
  'k3-chip-set',
  'k3-status',
  'k3-split-button',
  'k3-top-app-bar',
  'k3-button',
  'k3-button-group',
] as const;

/** Registered right after first paint — not needed for LCP text. */
/* Off-screen at first paint (dialogs, settings switches, page footer nav) */
const SHELL_DEFERRED = ['k3-tooltip', 'k3-snackbar', 'k3-dialog', 'k3-switch', 'k3-doc-nav'] as const;

const seeds: string[] = [...THEME_SEEDS];
let seedIdx = (() => {
  const idx = docStore.get<number>(DocKeys.themeSeedIdx, DEFAULT_THEME.seedIdx);
  return idx >= 0 && idx < seeds.length ? idx : 0;
})();
/* Restore last picked color into the active slot (picker mutates seeds[seedIdx]). */
{
  const saved = normalizeHex(docStore.get<string>(DocKeys.themeSeed, seeds[seedIdx]!));
  if (saved) seeds[seedIdx] = saved;
}
/** Persisted theme preference — light · dark · auto · system (OS). */
let themeMode: ColorMode = (() => {
  const saved = docStore.get<string>(DocKeys.themeMode, DEFAULT_THEME.mode);
  if (saved === 'light' || saved === 'dark' || saved === 'auto' || saved === 'system') {
    return saved;
  }
  return 'light';
})();
/** Animations on by default — opt out via rail foot (desktop) or app-bar (phone). */
let animationsOn = docStore.get<boolean>(DocKeys.uiAnimations, true);
/** Shell snowfall (settings) — never drives #demo-snow on the Snow page. */
let shellSnowOn = docStore.get<boolean>(DocKeys.uiSnow, false) === true;
/** Shell sparkle trail (settings) — never drives #demo-sparkle-mouse on its page. */
let shellSparkleOn = docStore.get<boolean>(DocKeys.uiSparkle, false) === true;
/** M3 motion scheme — Expressive (spring) default · Standard (utilitarian). */
/** Material color spec — 2025 (default) · 2026 (CMF) · 2021 (legacy). */
function parseColorSpec(raw: string | null | undefined): ColorSpecVersion {
  if (raw === '2021' || raw === '2026') return raw;
  return '2025';
}

let colorSpec: ColorSpecVersion = parseColorSpec(
  docStore.get<string>(DocKeys.themeSpec, DEFAULT_THEME.spec),
);

/** Second seed for MCU SchemeCmf (Spec 2026). */
let secondarySeed: string = (() => {
  const saved = normalizeHex(docStore.get<string>(DocKeys.themeSecondarySeed, ''));
  return saved || THEME_SEEDS[2] || '#8B1A4A';
})();

let motionScheme: MotionScheme = (() => {
  const saved = docStore.get<string>(DocKeys.themeMotion, 'expressive');
  return saved === 'standard' || saved === 'fluid' ? saved : 'expressive';
})();
const COLOR_VARIANTS: readonly ColorVariant[] = [
  'tonalspot',
  'vibrant',
  'fidelity',
  'expressive',
  'content',
  'monochrome',
  'neutral',
  'rainbow',
  'fruitsalad',
  'cmf',
] as const;

/**
 * Variants that MCU actually keeps for each spec (`maybeFallbackSpecVersion`):
 * - 2026 → CMF only
 * - 2025 → tonalspot / vibrant / expressive / neutral
 * - 2021 → everything except CMF (legacy + expressive family at 2021)
 */
const VARIANTS_BY_SPEC: Record<ColorSpecVersion, readonly ColorVariant[]> = {
  '2026': ['cmf'],
  '2025': ['tonalspot', 'vibrant', 'expressive', 'neutral'],
  '2021': [
    'tonalspot',
    'vibrant',
    'fidelity',
    'expressive',
    'content',
    'monochrome',
    'neutral',
    'rainbow',
    'fruitsalad',
  ],
};

function variantsForSpec(spec: ColorSpecVersion): readonly ColorVariant[] {
  return VARIANTS_BY_SPEC[spec] ?? VARIANTS_BY_SPEC['2025'];
}

function isVariantValidForSpec(variant: ColorVariant, spec: ColorSpecVersion): boolean {
  return variantsForSpec(spec).includes(variant);
}

/** Prefer current variant if still valid for `spec`, else first allowed (CMF / tonalspot). */
function coerceVariantForSpec(variant: ColorVariant, spec: ColorSpecVersion): ColorVariant {
  const allowed = variantsForSpec(spec);
  if (allowed.includes(variant)) return variant;
  return allowed[0] ?? DEFAULT_THEME.variant;
}

function parseColorVariant(raw: string | null | undefined): ColorVariant {
  return COLOR_VARIANTS.includes(raw as ColorVariant)
    ? (raw as ColorVariant)
    : DEFAULT_THEME.variant;
}

function parseContrast(raw: string | null | undefined): ContrastLevel {
  return raw === 'medium' || raw === 'high' ? raw : 'default';
}

let colorVariant: ColorVariant = coerceVariantForSpec(
  parseColorVariant(docStore.get<string>(DocKeys.themeVariant, DEFAULT_THEME.variant)),
  colorSpec,
);
let contrastLevel: ContrastLevel = parseContrast(
  docStore.get<string>(DocKeys.themeContrast, DEFAULT_THEME.contrast),
);
/** Pure black (OLED) dark theme — only visible while the resolved mode is dark. */
let amoledOn = docStore.get<boolean>(DocKeys.themeAmoled, DEFAULT_THEME.amoled) === true;

/** Google Sans Flex axes (playground Personalize → Type). */
let fontAxesState: FontAxes = loadStoredFontAxes();
/** Material Symbols axes (playground Personalize → Icons). */
let iconAxesState: IconAxes = loadStoredIconAxes();

function resolvedIsDark(): boolean {
  if (themeMode === 'dark') return true;
  if (themeMode === 'light') return false;
  if (themeMode === 'auto') {
    const h = new Date().getHours();
    return !(h >= 7 && h < 18);
  }
  return (
    typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
  );
}

/** M3 compact &lt;600 · medium 600–839 · expanded ≥840 */
const MQ_COMPACT = '(max-width: 599.98px)';
const MQ_MEDIUM = '(min-width: 600px) and (max-width: 839.98px)';
/** Body max-width (--k3-layout-body-max) — container toggle only then */
const MQ_BODY_CONTAINER = '(min-width: 905px)';

/** Persisted preference — applied only when MQ_BODY_CONTAINER matches */
let containerOn = true;
/** Layout grid overlay — settings sheet */
let gridOn = docStore.get<boolean>(DocKeys.uiGrid, false);

/** Mobile / tablet: no container concept — always full pane + edge gap. */
function applyContainerLayout(): void {
  const main = document.getElementById('doc-main');
  const row = document.getElementById('settings-container-row');
  const sw = document.getElementById('settings-container') as
    | (HTMLElement & { selected?: boolean; disabled?: boolean })
    | null;
  const available = matchMedia(MQ_BODY_CONTAINER).matches;
  if (row) {
    row.hidden = !available;
    row.setAttribute('aria-hidden', available ? 'false' : 'true');
  }
  if (sw) {
    sw.disabled = !available;
    if (available) sw.selected = containerOn;
  }
  if (!main) return;
  if (!available) {
    main.classList.remove('k3-container');
    main.classList.add('k3-container-none');
    syncBreakoutMetrics();
    return;
  }
  main.classList.toggle('k3-container', containerOn);
  main.classList.toggle('k3-container-none', !containerOn);
  syncBreakoutMetrics();
}

function t(key: string, vars?: Record<string, string | number>): string {
  return window.K3UI?.i18n.t(key, undefined, vars) ?? key;
}

/** en-US gloss for dual-line nav — omit when locale is EN or L1 === EN. */
function enUs(key: string): string | undefined {
  return window.K3UI?.i18n.enUs?.(key);
}

/** Append M3 supporting-text (smaller · muted) with en-US name when useful. */
function appendEnSupporting(host: HTMLElement, key: string): void {
  const gloss = enUs(key);
  if (!gloss) return;
  const span = document.createElement('span');
  span.slot = 'supporting-text';
  span.lang = 'en';
  span.translate = false;
  span.className = 'notranslate';
  span.textContent = gloss;
  host.append(span);
}

/**
 * Sheet label — localized only (no en-US gloss).
 * The compact nav-bar sheet must not mirror the rail dual-line FR+EN labels.
 */
function sheetLabel(key: string): HTMLElement {
  const wrap = document.createElement('span');
  wrap.className = 'label';
  const primary = document.createElement('span');
  primary.className = 'label-primary';
  primary.textContent = t(key);
  wrap.append(primary);
  return wrap;
}

function currentPageId(): string {
  const hash = location.hash.replace(/^#\/?/, '') || 'home';
  const raw = (hash === '' ? 'home' : hash).split('?')[0] || 'home';
  return parseDocRoute(raw === 'home' ? 'home' : raw).pageId;
}

/** Color family — Styles → Color submenu (each is its own page). */
const COLOR_SUBPAGES = [
  ['color-roles', 'doc.color-roles.title'],
  ['color-palettes', 'doc.color-palettes.title'],
  ['color-extras', 'doc.color-extras.title'],
] as const;

const COLOR_CHILD_IDS = new Set<string>(COLOR_SUBPAGES.map(([id]) => id));

/** Keyboard family — Utilities → Keyboard submenu (Basics + Media). */
const KEYBOARD_SUBPAGES = [
  ['keyboard', 'doc.keyboard.nav.basics'],
  ['keyboard-media', 'doc.keyboard.nav.media'],
] as const;

const KEYBOARD_CHILD_IDS = new Set<string>(KEYBOARD_SUBPAGES.map(([id]) => id));

/**
 * Cards family variants (k3ux) — nested under Containment → Cards.
 * k3ui: the main Cards page (`card`) is a normal leaf, no Standard submenu.
 */
const CARD_VARIANT_SUBPAGES = [
  ['card-holo', 'doc.cards.nav.holo'],
  ['card-lenticular', 'doc.cards.nav.lenticular'],
  ['card-scratch', 'doc.cards.nav.scratch'],
] as const;

const CARD_VARIANT_IDS = new Set<string>(CARD_VARIANT_SUBPAGES.map(([id]) => id));

/** Card effect leaves visible for the active docs pack (k3ux only). */
function cardSubpagesForProduct(): readonly (readonly [string, string])[] {
  return CARD_VARIANT_SUBPAGES.filter(([id]) => !!findComponent(id));
}

/** Nested `k3-menu-item` — Containment → Cards → holo / lenticular / scratch. */
function makeCardsFamilyMenuItem(
  pageId: string,
  selectCurrent: boolean,
): HTMLElement {
  const resolved = articlePageId(pageId);
  const cardsParent = document.createElement('k3-menu-item');
  cardsParent.setAttribute('value', 'cards');
  cardsParent.setAttribute('has-submenu', '');
  cardsParent.slot = 'submenu';
  cardsParent.append(menuItemIcon('dashboard'), t('doc.cards.title'));
  appendEnSupporting(cardsParent, 'doc.cards.title');
  if (selectCurrent && isCardFamilyPage(pageId)) {
    cardsParent.setAttribute('selected', '');
  }
  for (const [value, labelKey] of cardSubpagesForProduct()) {
    const child = document.createElement('k3-menu-item');
    child.setAttribute('value', value);
    child.slot = 'submenu';
    child.append(
      menuItemIcon(iconForComponent(value, 'Containment')),
      t(labelKey),
    );
    appendEnSupporting(child, labelKey);
    if (selectCurrent && resolved === value) child.setAttribute('selected', '');
    cardsParent.appendChild(child);
  }
  return cardsParent;
}

/** Resolve legacy hashes → title-aligned slugs (Family-Type). Strips doc tabs. */
function articlePageId(hashId: string): string {
  return parseDocRoute(hashId).pageId;
}

function isColorFamilyPage(hashId: string): boolean {
  return COLOR_CHILD_IDS.has(articlePageId(hashId));
}

function isKeyboardFamilyPage(hashId: string): boolean {
  return KEYBOARD_CHILD_IDS.has(articlePageId(hashId));
}

function isCardFamilyPage(hashId: string): boolean {
  return CARD_VARIANT_IDS.has(articlePageId(hashId));
}

function setCeProp(el: HTMLElement, prop: string, attr: string, value: string): void {
  const target = el as HTMLElement & Record<string, unknown>;
  if (prop in target) target[prop] = value;
  else el.setAttribute(attr, value);
}

/** Demo PIN — each `[data-pin-code]` validates on complete (success / error). */
function wirePinSuccessDemo(): void {
  type PinDemo = HTMLElement & {
    success: (message?: string) => void;
    error: string;
  };
  document.querySelectorAll<PinDemo>('k3-pin-field[data-pin-code]').forEach((el) => {
    if (el.dataset.pinSuccessWired === '1') return;
    el.dataset.pinSuccessWired = '1';
    const expected = (el.dataset.pinCode ?? '').toUpperCase();
    el.addEventListener('k3-complete', ((e: CustomEvent<{ value: string }>) => {
      const value = (e.detail?.value ?? '').toUpperCase();
      if (value === expected) {
        el.success(t('playground.demo.pin.success.message'));
      } else {
        el.error = t('playground.demo.pin.error.message');
      }
    }) as EventListener);
  });
}

/** Resolved playground string, or undefined when the catalog lacks the key. */
function resolvedT(key: string): string | undefined {
  const text = t(key);
  return text && text !== key ? text : undefined;
}

function applyPlaygroundI18n(): void {
  /* Ensure sponsors DOM exists before translating data-i18n nodes */
  mountSponsors();
  syncComponentsOverviewI18n();
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key || el.children.length > 0) return;
    const text = resolvedT(key);
    /* Missing key → keep HTML / live fallback (never paint raw keys). */
    if (text === undefined) return;
    if (el.textContent !== text) el.textContent = text;
  });
  /* Trusted catalog HTML only (e.g. <strong> option names in feature lists). */
  document.querySelectorAll<HTMLElement>('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (!key) return;
    const html = resolvedT(key);
    if (html === undefined) return;
    if (el.innerHTML !== html) el.innerHTML = html;
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    setCeProp(el, 'placeholder', 'placeholder', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-label');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    setCeProp(el, 'label', 'label', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-alt]').forEach((el) => {
    const key = el.getAttribute('data-i18n-alt');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    el.setAttribute('alt', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-aria-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria-label');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    el.setAttribute('aria-label', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-content]').forEach((el) => {
    const key = el.getAttribute('data-i18n-content');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    setCeProp(el, 'content', 'content', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    el.setAttribute('title', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-supporting-text]').forEach((el) => {
    const key = el.getAttribute('data-i18n-supporting-text');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    setCeProp(el, 'supportingText', 'supporting-text', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-error]').forEach((el) => {
    const key = el.getAttribute('data-i18n-error');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    setCeProp(el, 'error', 'error', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-success-text]').forEach((el) => {
    const key = el.getAttribute('data-i18n-success-text');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    setCeProp(el, 'successText', 'success-text', text);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-value]').forEach((el) => {
    const key = el.getAttribute('data-i18n-value');
    if (!key) return;
    const text = resolvedT(key);
    if (text === undefined) return;
    setCeProp(el, 'value', 'value', text);
  });
  syncLocaleMenu();
  syncThemeControls();
  syncMotionControls();
  syncDirControl();
  syncSettingsTabsI18n();
  syncFontAxisControls();
  syncIconAxisControls();
  syncSettingsSheet();
  buildPrimaryNav();
  buildNavMenu();
  fillScrollbarDemo();
  void import('./home-stats/mount.js').then((m) => m.syncHomeStatsI18n());
  void import('./home-lift-cta/mount.js').then((m) => m.syncHomeLiftCtaI18n());
  void import('./home-about/mount.js').then((m) => m.syncHomeAboutI18n());
  void import('./home-wordmark/mount.js').then((m) => m.syncHomeWordmarkI18n(t));
  const page = articlePageId(currentPageId());
  syncDocNav(page);
  if (page === 'color-roles') renderColorRoles();
}

/** Utilities · Scrollbar demo lines (i18n). */
function fillScrollbarDemo(): void {
  const host = document.getElementById('scrollbar-demo');
  if (!host) return;
  const frag = document.createDocumentFragment();
  for (let i = 1; i <= 24; i++) {
    const p = document.createElement('p');
    p.className = 'scrollbar-demo-line';
    p.textContent = t('doc.scrollbar.demo.line', { n: i });
    frag.append(p);
  }
  host.replaceChildren(frag);
}

function currentLocale(): PlaygroundLocale {
  /* Prefer stored menu selection; coerce legacy region tags (nl-BE → …). */
  const stored = docStore.get(DocKeys.uiLocale, 'fr') as string;
  const fromStore = coercePlaygroundLocale(stored);
  if (fromStore) return fromStore;
  const fromI18n = coercePlaygroundLocale(window.K3UI?.i18n.locale as string | undefined ?? '');
  return fromI18n ?? 'fr';
}

/** Locale rows live in the split trail menu (shadow-adopted). */
function localeMenuItems(): HTMLElement[] {
  const menu = document.getElementById('locale-menu')?.shadowRoot?.querySelector('k3-menu');
  return menu ? [...menu.querySelectorAll<HTMLElement>('[data-locale]')] : [];
}

function syncLocaleMenu(): void {
  const locale = currentLocale();
  for (const item of localeMenuItems()) {
    const on = item.getAttribute('data-locale') === locale;
    item.toggleAttribute('selected', on);
    (item as HTMLElement & { selected?: boolean }).selected = on;
  }
  syncLocaleLeadingFlag(locale);
}

/** Set a Material Symbol without a text node (Chrome Translate-safe). */
function setMsIcon(el: HTMLElement | null, name: string): void {
  if (!el) return;
  el.classList.add('ms', 'notranslate');
  el.setAttribute('translate', 'no');
  el.setAttribute('lang', 'zxx');
  el.setAttribute('data-k3-icon', name);
  el.textContent = '';
}

function syncThemeControls(): void {
  syncSettingsSheet();
  syncColorModeButtons();
}

function syncMotionControls(): void {
  syncSettingsSheet();
}

function syncDirControl(): void {
  syncSettingsSheet();
}

function setMotionScheme(scheme: MotionScheme): void {
  motionScheme = scheme;
  applyThemePersist();
  syncSettingsSheet();
}

type SettingsDialog = HTMLElement & {
  show: (origin?: HTMLElement | null) => Promise<boolean>;
  hide: (source?: string) => Promise<boolean>;
  open: boolean;
};

function settingsDialog(): SettingsDialog | null {
  return document.getElementById('settings-dialog') as SettingsDialog | null;
}

/**
 * Sync selected state for settings toggles.
 * Buttons: filled / tonal. Filter chips: keep `variant="filter"` + checkmark.
 */
function syncSettingsToggle(
  el: HTMLElement,
  on: boolean,
): void {
  el.toggleAttribute('selected', on);
  const ctrl = el as HTMLElement & { selected?: boolean; variant?: string };
  ctrl.selected = on;
  if (el.localName === 'k3-chip') return;
  if ('variant' in ctrl) ctrl.variant = on ? 'filled' : 'tonal';
}

/** Resolve the chip / button that drove a settings `k3-change`. */
function settingsChangeTarget(
  e: Event,
  attr: string,
): HTMLElement | null {
  const detail = (e as CustomEvent<{ chip?: HTMLElement; selected?: HTMLElement }>)
    .detail;
  const fromDetail = detail?.chip ?? detail?.selected;
  if (fromDetail instanceof HTMLElement) return fromDetail;
  const t = e.target;
  if (t instanceof HTMLElement && t.hasAttribute(attr)) return t;
  return null;
}

/** Mirror all prefs into the settings sheet controls. */
function syncSettingsSheet(): void {
  const tip = document.getElementById('tip-settings') as HTMLElement & {
    content?: string;
  } | null;
  const tipLabel = t('playground.ctrl.settings');
  if (tip) {
    tip.content = tipLabel;
    tip.setAttribute('content', tipLabel);
  }
  const btn = document.getElementById('btn-settings');
  if (btn) btn.setAttribute('label', tipLabel);

  document.querySelectorAll<HTMLElement>('[data-settings-theme]').forEach((el) => {
    syncSettingsToggle(el, el.getAttribute('data-settings-theme') === themeMode);
  });

  document.querySelectorAll<HTMLElement>('[data-settings-spec]').forEach((el) => {
    syncSettingsToggle(el, el.getAttribute('data-settings-spec') === colorSpec);
  });

  document.querySelectorAll<HTMLElement>('[data-settings-variant]').forEach((el) => {
    syncSettingsToggle(el, el.getAttribute('data-settings-variant') === colorVariant);
  });

  syncSecondarySeedUi();

  document.querySelectorAll<HTMLElement>('[data-settings-contrast]').forEach((el) => {
    syncSettingsToggle(el, el.getAttribute('data-settings-contrast') === contrastLevel);
  });

  const amoledSw = document.getElementById('settings-amoled') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (amoledSw) amoledSw.selected = amoledOn;

  document.querySelectorAll<HTMLElement>('[data-settings-motion]').forEach((el) => {
    syncSettingsToggle(el, el.getAttribute('data-settings-motion') === motionScheme);
  });
  document.querySelectorAll<HTMLElement>('[data-motion-scheme]').forEach((el) => {
    syncSettingsToggle(el, el.getAttribute('data-motion-scheme') === motionScheme);
  });

    const dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  document.querySelectorAll<HTMLElement>('[data-settings-dir]').forEach((el) => {
    syncSettingsToggle(el, el.getAttribute('data-settings-dir') === dir);
  });

  const anim = document.getElementById('settings-animations') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (anim) anim.selected = animationsOn;

  const snowSw = document.getElementById('settings-snow') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (snowSw) snowSw.selected = shellSnowOn;

  const sparkleSw = document.getElementById('settings-sparkle') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (sparkleSw) sparkleSw.selected = shellSparkleOn;

  const sparkleOptSw = document.getElementById('sparkle-shell-switch') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (sparkleOptSw) sparkleOptSw.selected = shellSparkleOn;

  const grid = document.getElementById('settings-grid') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (grid) grid.selected = gridOn;

  const audioSw = document.getElementById('settings-audio') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (audioSw) audioSw.selected = isAudioEnabled();

  const musicSw = document.getElementById('settings-music') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (musicSw) musicSw.selected = isMusicEnabled();

  applyContainerLayout();

  const seed = seeds[seedIdx] ?? seeds[0]!;
  const seedNorm = (normalizeHex(seed) ?? seed).toUpperCase();
  document.querySelectorAll<HTMLElement>('[data-settings-seed]').forEach((el) => {
    const hex = normalizeHex(el.getAttribute('data-settings-seed') ?? '') ?? '';
    const on = hex.toUpperCase() === seedNorm;
    el.classList.toggle('is-active', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  syncSettingsResetButtons();
}

function hexEq(a: string, b: string): boolean {
  return (normalizeHex(a) ?? a).toUpperCase() === (normalizeHex(b) ?? b).toUpperCase();
}

function isColorSettingsDirty(): boolean {
  const seed = seeds[seedIdx] ?? seeds[0]!;
  if (
    isThemeAwayFromDefaults({
      seed,
      mode: themeMode,
      variant: colorVariant,
      contrast: contrastLevel,
      spec: colorSpec,
      amoled: amoledOn,
    })
  ) {
    return true;
  }
  if (seedIdx !== DEFAULT_THEME.seedIdx) return true;
  if (THEME_SEEDS.some((s, i) => !hexEq(seeds[i] ?? '', s))) return true;
  const defSecondary = THEME_SEEDS[2] || '#8B1A4A';
  return !hexEq(secondarySeed, defSecondary);
}

function isMotionSettingsDirty(): boolean {
  const dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  return (
    motionScheme !== 'expressive' ||
    animationsOn !== true ||
    shellSnowOn !== false ||
    shellSparkleOn !== false ||
    dir !== 'ltr' ||
    containerOn !== true ||
    gridOn !== false
  );
}

function isSoundSettingsDirty(): boolean {
  return !isAudioEnabled() || !isMusicEnabled();
}

function setSettingsResetDisabled(id: string, disabled: boolean): void {
  const btn = document.getElementById(id) as (HTMLElement & { disabled?: boolean }) | null;
  if (!btn) return;
  btn.disabled = disabled;
}

/** Enable reset only when that tab’s state differs from playground defaults. */
function syncSettingsResetButtons(): void {
  setSettingsResetDisabled('btn-settings-color-reset', !isColorSettingsDirty());
  setSettingsResetDisabled('btn-settings-font-reset', !isFontAxesAwayFromDefaults(fontAxesState));
  setSettingsResetDisabled('btn-settings-icons-reset', !isIconAxesAwayFromDefaults(iconAxesState));
  setSettingsResetDisabled('btn-settings-motion-reset', !isMotionSettingsDirty());
  setSettingsResetDisabled('btn-settings-sound-reset', !isSoundSettingsDirty());
}

/** Restore colorimetry only (Indigo · tonalspot · light · 2025) — not font / motion / sound. */
function resetColorDefaults(): void {
  seeds.splice(0, seeds.length, ...THEME_SEEDS);
  seedIdx = DEFAULT_THEME.seedIdx;
  themeMode = DEFAULT_THEME.mode;
  colorVariant = DEFAULT_THEME.variant;
  contrastLevel = DEFAULT_THEME.contrast;
  amoledOn = DEFAULT_THEME.amoled;
  colorSpec = DEFAULT_THEME.spec;
  secondarySeed = THEME_SEEDS[2] || '#8B1A4A';
  clearSettingsFromImage();
  applyThemePersist();
  syncColorSeedInputs(defaultThemeSeed());
  syncColorVariantButtons();
  syncColorModeButtons();
  syncSecondarySeedUi();
}

/** Restore motion, direction, layout switches to playground defaults. */
function resetMotionDefaults(): void {
  setMotionScheme('expressive');
  animationsOn = true;
  applyAnimationsPreference();
  shellSnowOn = false;
  shellSparkleOn = false;
  void applyShellSnow();
  void applyShellSparkle().then(() => syncSparkleShellSwitches());
  setDocumentDir('ltr');
  containerOn = true;
  docStore.set(DocKeys.uiContainer, containerOn);
  gridOn = false;
  docStore.set(DocKeys.uiGrid, gridOn);
  const overlay = document.getElementById('grid-overlay');
  if (overlay) overlay.hidden = true;
  applyContainerLayout();
  rebuildGridOverlay();
  syncSettingsSheet();
}

/** Restore Audio / Music to on. */
function resetSoundDefaults(): void {
  setAudioEnabled(true);
  setMusicEnabled(true);
  syncSettingsSheet();
}

/** Show only MCU-valid variants for the current Spec. */
function syncVariantAvailabilityForSpec(): void {
  const allowed = new Set(variantsForSpec(colorSpec));
  document
    .querySelectorAll<HTMLElement>('[data-settings-variant], [data-color-variant]')
    .forEach((el) => {
      const key =
        el.getAttribute('data-settings-variant') ?? el.getAttribute('data-color-variant') ?? '';
      const on = allowed.has(key as ColorVariant);
      el.hidden = !on;
      if (!on && 'selected' in el) (el as HTMLElement & { selected?: boolean }).selected = false;
    });
}

/** Show / hide CMF secondary seed controls and sync their values. */
function syncSecondarySeedUi(): void {
  syncVariantAvailabilityForSpec();
  const show = colorVariant === 'cmf' && colorSpec === '2026';
  const hex = normalizeHex(secondarySeed) ?? secondarySeed;
  document.querySelectorAll<HTMLElement>('.color-secondary-seed-row').forEach((row) => {
    row.hidden = !show;
  });
  const settingsRow = document.getElementById('settings-secondary-seed-row');
  if (settingsRow) settingsRow.hidden = !show;
  const settingsSwatch = document.getElementById(
    'settings-secondary-seed',
  ) as HTMLInputElement | null;
  if (settingsSwatch && document.activeElement !== settingsSwatch) settingsSwatch.value = hex;
  document.querySelectorAll<HTMLInputElement>('.color-secondary-seed-input').forEach((input) => {
    if (document.activeElement === input) return;
    input.value = hex;
  });
  document.querySelectorAll<HTMLInputElement>('.color-secondary-hex-input').forEach((input) => {
    if (document.activeElement === input) return;
    input.value = hex;
    input.classList.remove('is-invalid');
  });
}

function applySecondarySeedHex(hex: string): void {
  const next = normalizeHex(hex);
  if (!next) return;
  secondarySeed = next;
  docStore.set(DocKeys.themeSecondarySeed, next);
  syncSecondarySeedUi();
  applyThemePersist();
}

/**
 * MD2 hue ladder at tone 500 — one row of chromatics (fits without x-scroll).
 * Drop neutrals, light-blue/cyan/light-green, yellow, deep-purple.
 */
const SETTINGS_SEED_PRESET_NAMES = M2_PALETTE_NAMES.filter(
  (name) =>
    name !== 'brown' &&
    name !== 'grey' &&
    name !== 'blue-grey' &&
    name !== 'light-blue' &&
    name !== 'cyan' &&
    name !== 'light-green' &&
    name !== 'yellow' &&
    name !== 'deep-purple',
);

/** MD2 hue ladder — each family at tone 500 (Material Design 2014 order). */
function mountSettingsMd2SeedPresets(): void {
  const host = document.getElementById('settings-seed-presets');
  if (!host || host.dataset.md2Mounted === '1') return;
  host.dataset.md2Mounted = '1';
  host.innerHTML = SETTINGS_SEED_PRESET_NAMES.map((name) => {
    const hex = M2_PALETTES[name]['500'];
    if (!hex) return '';
    const label = name
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return `<k3-tooltip data-k3-sound="off" position="top" content="${label}"><button type="button" class="settings-seed-preset k3-focus-ring" data-settings-seed="${hex}" style="--preset:${hex}" aria-label="${label}" aria-pressed="false"></button></k3-tooltip>`;
  }).join('');
}

async function openSettingsDialog(_origin?: HTMLElement | null): Promise<void> {
  await registry.registerAll([
    'k3-dialog',
    'k3-card',
    'k3-button',
    'k3-button-group',
    'k3-icon-button',
    'k3-tooltip',
    'k3-switch',
    'k3-select',
    'k3-chip',
    'k3-chip-set',
    'k3-fab',
    'k3-text-field',
    'k3-tabs',
    'k3-slider',
  ]);
  mountSettingsMd2SeedPresets();
  syncSettingsSheet();
  syncSettingsTabsI18n();
  syncFontAxisControls();
  syncIconAxisControls();
  applyPlaygroundI18n();
  const dlg = settingsDialog();
  if (dlg && typeof dlg.show === 'function') await dlg.show();
}

function applyAnimationsPreference(): void {
  const root = document.documentElement;
  if (animationsOn) root.removeAttribute('data-k3-reduce-motion');
  else root.setAttribute('data-k3-reduce-motion', '');
  docStore.set(DocKeys.uiAnimations, animationsOn);
  syncMotionControls();
  void applyShellSnow();
  void applyShellSparkle();
  /* Solar orbits spin via RAF — must stop/restart on toggle (CSS alone is not enough). */
  void import('./home-orbits/mount.js').then((m) => m.syncHomeOrbitsMotion());
}

type ShellSnowHost = HTMLElement & {
  start?: () => void;
  stop?: () => void;
  reset?: () => void;
  teardown?: () => void;
  isRunning?: boolean;
  disableForReducedMotion?: boolean;
};

function shellSnowEl(): ShellSnowHost | null {
  return document.getElementById('shell-snow') as ShellSnowHost | null;
}

/** Demo-only host on the Snow page — never the shell overlay. */
function demoSnowEl(): ShellSnowHost | null {
  return document.getElementById('demo-snow') as ShellSnowHost | null;
}

/** Tear down a snow host (clear + remove lib canvas). */
function teardownSnowHost(host: ShellSnowHost | null): void {
  if (!host) return;
  if (typeof host.teardown === 'function') host.teardown();
  else host.reset?.();
}

/** Remove any leftover fullscreen snow canvases (orphans from races / old sessions). */
function purgeSnowLibCanvases(): void {
  document
    .querySelectorAll('canvas[data-k3-snow="lib"]')
    .forEach((node) => node.remove());
}

/** True only when the Snow article is the visible page. */
function isSnowDemoPageActive(): boolean {
  if (articlePageId(currentPageId()) !== 'snow') return false;
  const page = document.getElementById('page-snow');
  return !!page && !page.hidden;
}

/** Clear page demo snow when leaving the Snow article. */
function pauseDemoSnow(): void {
  teardownSnowHost(demoSnowEl());
  /* Demo must not leave a body canvas behind after navigation. */
  if (!shellSnowOn || !animationsOn) purgeSnowLibCanvases();
}

/**
 * Settings snow → `#shell-snow` on every page except Snow.
 * Never drives `#demo-snow`. When off (or on Snow page), shell is fully torn down.
 */
async function applyShellSnow(
  pageId: string = articlePageId(currentPageId()),
): Promise<void> {
  shellSnowOn = shellSnowOn === true;
  docStore.set(DocKeys.uiSnow, shellSnowOn);
  const onSnowDemoPage = articlePageId(pageId) === 'snow';
  /* Preference can stay ON while browsing Snow — shell overlay is suppressed there. */
  const want = shellSnowOn && animationsOn && !onSnowDemoPage;
  if (want) await ensureK3ux();
  const host = shellSnowEl();
  if (want) {
    if (!host) return;
    await customElements.whenDefined('k3-snow');
    host.disableForReducedMotion = false;
    host.start?.();
    return;
  }
  /* Off / suppressed: tear down shell; also kill a runaway demo if we're not on Snow. */
  teardownSnowHost(host);
  if (!onSnowDemoPage) {
    teardownSnowHost(demoSnowEl());
    purgeSnowLibCanvases();
  }
}

type ShellSparkleHost = HTMLElement & {
  start?: () => void;
  stop?: () => void;
  clear?: () => void;
  intensity?: number;
  colors?: string[];
  disabled?: boolean;
  isRunning?: boolean;
  disableForReducedMotion?: boolean;
};

function shellSparkleEl(): ShellSparkleHost | null {
  return document.getElementById('shell-sparkle-mouse') as ShellSparkleHost | null;
}

/** Demo-only host on the Sparkle mouse page — never the shell overlay. */
function demoSparkleEl(): ShellSparkleHost | null {
  return document.getElementById('demo-sparkle-mouse') as ShellSparkleHost | null;
}

function teardownSparkleHost(host: ShellSparkleHost | null, opts?: { disable?: boolean }): void {
  if (!host) return;
  host.stop?.();
  host.clear?.();
  if (opts?.disable) host.disabled = true;
}

/** Remove leftover fullscreen sparkle canvases (orphans from races / old sessions). */
function purgeSparkleLibCanvases(): void {
  document
    .querySelectorAll('canvas[data-k3-sparkle-mouse="lib"]')
    .forEach((node) => node.remove());
}

/** True only when the Sparkle mouse article is the visible page. */
function isSparkleDemoPageActive(): boolean {
  if (articlePageId(currentPageId()) !== 'sparkle-mouse') return false;
  const page = document.getElementById('page-sparkle-mouse');
  return !!page && !page.hidden;
}

/** Clear page demo sparkles when leaving the Sparkle mouse article. */
function pauseDemoSparkle(): void {
  teardownSparkleHost(demoSparkleEl());
  if (!shellSparkleOn || !animationsOn) purgeSparkleLibCanvases();
}

/** Restart `#demo-sparkle-mouse` when returning to its page. */
async function ensureDemoSparkleRunning(): Promise<void> {
  if (!isSparkleDemoPageActive()) return;
  await ensureK3ux();
  await customElements.whenDefined('k3-sparkle-mouse');
  if (!isSparkleDemoPageActive()) return;
  const host = demoSparkleEl();
  if (!host) return;
  host.disabled = false;
  host.disableForReducedMotion = false;
  if (!host.isRunning) host.start?.();
  const btn = document.getElementById('sparkle-toggle');
  if (btn) {
    btn.textContent = t('doc.sparkle-mouse.action.stop');
    btn.setAttribute('data-i18n', 'doc.sparkle-mouse.action.stop');
  }
}

/**
 * Settings sparkle → `#shell-sparkle-mouse` on every page except Sparkle mouse.
 * Never drives `#demo-sparkle-mouse`. When off (or on its page), shell is torn down.
 */
async function applyShellSparkle(
  pageId: string = articlePageId(currentPageId()),
): Promise<void> {
  shellSparkleOn = shellSparkleOn === true;
  docStore.set(DocKeys.uiSparkle, shellSparkleOn);
  const onSparkleDemoPage = articlePageId(pageId) === 'sparkle-mouse';
  const want = shellSparkleOn && animationsOn && !onSparkleDemoPage;
  if (want) await ensureK3ux();
  const host = shellSparkleEl();
  if (want) {
    if (!host) return;
    await customElements.whenDefined('k3-sparkle-mouse');
    host.disableForReducedMotion = false;
    host.disabled = false;
    if (!host.colors?.length) host.colors = ['primary', 'secondary', 'tertiary'];
    if (host.intensity == null) host.intensity = 40;
    host.start?.();
    return;
  }
  teardownSparkleHost(host, { disable: true });
  if (!onSparkleDemoPage) {
    teardownSparkleHost(demoSparkleEl());
    purgeSparkleLibCanvases();
  }
}

/** Keep settings + Options switches in sync with `shellSparkleOn`. */
function syncSparkleShellSwitches(): void {
  for (const id of ['settings-sparkle', 'sparkle-shell-switch']) {
    const sw = document.getElementById(id) as (HTMLElement & { selected?: boolean }) | null;
    if (sw) sw.selected = shellSparkleOn;
  }
}

const MUSIC_MUTE_KEY = 'k3-music-muted';

/** Interaction SFX on (Audio true) — inverse of SFX mute. */
function isAudioEnabled(): boolean {
  return !soundFxCtl.isMuted();
}

/** Music player on (Music true) — inverse of music mute storage. */
function isMusicEnabled(): boolean {
  try {
    const v = localStorage.getItem(MUSIC_MUTE_KEY);
    return v !== '1' && v !== 'true';
  } catch {
    return true;
  }
}

/** Enable / mute interaction Sound FX (settings Audio). */
function setAudioEnabled(on: boolean): void {
  soundFxCtl.setMuted(!on);
  document.querySelectorAll('k3-sound-fx').forEach((el) => {
    const host = el as HTMLElement & { setMuted?: (m: boolean) => void };
    host.setMuted?.(!on);
  });
}

/** Enable / mute music players (settings Music). */
function setMusicEnabled(on: boolean): void {
  try {
    localStorage.setItem(MUSIC_MUTE_KEY, on ? '0' : '1');
  } catch {
    /* private mode */
  }
  document.querySelectorAll('k3-audio-player').forEach((el) => {
    const host = el as HTMLElement & { setMusicMuted?: (m: boolean) => void };
    host.setMusicMuted?.(!on);
  });
}

function setThemeMode(mode: ColorMode): void {
  themeMode = mode;
  applyThemePersist();
  syncThemeControls();
  syncColorModeButtons();
}

function setLocale(locale: PlaygroundLocale): void {
  const meta = localeMenuEntry(locale);
  window.K3UI?.i18n.setLocale(meta.i18n);
  docStore.set(DocKeys.uiLocale, locale);
  document.documentElement.lang = meta.htmlLang;
  syncLocaleMenu();
}

function navMode(): 'bar' | 'rail' {
  // Phone → bar; tablet & desktop → rail (single-pane docs)
  return matchMedia(MQ_COMPACT).matches ? 'bar' : 'rail';
}

function applyAdaptiveShell(): void {
  const app = document.querySelector('.app');
  const mode = navMode();
  const medium = matchMedia(MQ_MEDIUM).matches;
  app?.setAttribute('data-nav', mode);
  app?.setAttribute('data-size', medium ? 'medium' : mode === 'bar' ? 'compact' : 'expanded');

  const bar = document.getElementById('nav-bar') as
    | (HTMLElement & { layout?: string; appearance?: string })
    | null;
  const rail = document.getElementById('nav-rail');
  // Compact phone: vertical items; medium tablet with bar fallback would be horizontal —
  // we use rail on tablet, so bar stays vertical for phone only.
  if (bar) {
    bar.layout = 'vertical';
    /* Mirror rail XR chrome → SpatialNavigationBar when compact. */
    const railXr =
      rail?.getAttribute('layout') === 'xr' ||
      rail?.getAttribute('layout') === 'spatial' ||
      rail?.getAttribute('appearance') === 'xr' ||
      rail?.getAttribute('appearance') === 'spatial';
    bar.appearance = railXr ? 'xr' : 'standard';
  }

  /* Mirror on <html> — fixed FAB / STT clear the live nav-bar top by 16dp (M3). */
  syncShellNavChromeInset();
  syncShellRailInlineSize();
  syncShellFloatingChromeInset();

  /* Phone: only smartphone variant — undock demo sticky toolbar if pinned. */
  if (mode === 'bar') {
    document.querySelectorAll('k3-audio-player[dock-toggle]').forEach((node) => {
      const player = node as HTMLElement & { variant?: string };
      if (player.variant === 'sticky') player.variant = 'toolbar';
    });
  }

  syncShellSecondarySurface(mode);
}

/**
 * Lift fixed FAB menu / STT above the compact nav-bar.
 * Measures the live bar top (docked or XR orbiter) so the M3 16dp edge gap
 * is preserved even when the pill is taller than the 64dp token.
 * @see https://m3.material.io/components/navigation-bar/guidelines
 */
function syncShellNavChromeInset(): void {
  const root = document.documentElement;
  if (navMode() !== 'bar') {
    root.style.setProperty('--k3-nav-chrome-inset-block-end', '0px');
    return;
  }
  const bar = document.getElementById('nav-bar');
  const measured = syncNavChromeInsetBlockEnd(root, bar);
  /* Pre-layout fallback — token heights until the bar paints. */
  if (measured < 1) {
    const xr =
      bar?.getAttribute('appearance') === 'xr' ||
      bar?.getAttribute('appearance') === 'spatial';
    root.style.setProperty(
      '--k3-nav-chrome-inset-block-end',
      xr
        ? 'calc(1.5rem + 4rem + env(safe-area-inset-bottom, 0px))'
        : 'calc(4rem + env(safe-area-inset-bottom, 0px))',
    );
  }
}

/** Resolved shell rail chrome (`layout` wins; `appearance` / `spatial` aliases). */
function shellNavRailLayout(rail: Element | null = document.getElementById('nav-rail')): string {
  const layout = rail?.getAttribute('layout');
  if (layout === 'spatial') return 'xr';
  if (layout) return layout;
  const appearance = rail?.getAttribute('appearance');
  if (appearance === 'spatial') return 'xr';
  if (appearance) return appearance;
  return 'modal';
}

/** Painted `.rail` surface in shadow (modal/standard overlay / column chrome). */
function shellNavRailSurface(rail: Element | null): HTMLElement | null {
  return rail?.shadowRoot?.querySelector('.rail') as HTMLElement | null;
}

/** Compact column width for modal overlay (host never tracks overlay expand). */
function shellModalRailCompactInlineSize(rail: Element | null): string {
  if (rail?.hasAttribute('narrow')) {
    return getComputedStyle(rail).getPropertyValue('--k3-nav-rail-narrow').trim() || '5rem';
  }
  return (
    getComputedStyle(rail ?? document.documentElement)
      .getPropertyValue('--k3-nav-rail-compact')
      .trim() || '6rem'
  );
}

/**
 * Distance from viewport inline-start to the painted rail's inline-end edge.
 * Tracks modal/XR overlay expand (host may stay compact while `.rail` widens).
 */
function shellRailPaintedInlineSizePx(rail: Element | null): number {
  if (!rail) return 0;
  const surface = shellNavRailSurface(rail) ?? (rail as HTMLElement);
  const rect = surface.getBoundingClientRect();
  if (!rect.width && !rect.height) return 0;
  const rtl =
    document.documentElement.getAttribute('dir') === 'rtl' ||
    getComputedStyle(document.documentElement).direction === 'rtl';
  const vw = window.innerWidth || document.documentElement.clientWidth || 0;
  return Math.max(0, Math.round(rtl ? vw - rect.left : rect.right));
}

/** Publish live painted rail span for start-edge chrome (assistant orb). */
function syncShellRailPaintedInlineSize(
  rail: Element | null = document.getElementById('nav-rail'),
): void {
  const root = document.documentElement;
  if (navMode() === 'bar' || !rail) {
    root.style.setProperty('--k3-shell-rail-painted-inline-size', '0px');
    return;
  }
  root.style.setProperty(
    '--k3-shell-rail-painted-inline-size',
    `${shellRailPaintedInlineSizePx(rail)}px`,
  );
}

/**
 * Publish rail width on <html> so fixed sticky players stay in the content band
 * (compact 96dp · expanded 280dp) — never over the navigation-rail.
 * Modal / XR report the in-flow footprint only (overlay expand must not push).
 * `--k3-shell-rail-painted-inline-size` follows the painted overlay (expand OK).
 */
function syncShellRailInlineSize(): void {
  const root = document.documentElement;
  if (navMode() === 'bar') {
    root.style.setProperty('--k3-shell-rail-inline-size', '0px');
    syncShellRailPaintedInlineSize(null);
    syncBreakoutMetrics();
    return;
  }
  const rail = document.getElementById('nav-rail');
  const layout = shellNavRailLayout(rail);
  if (layout === 'xr') {
    const app = document.querySelector('.app');
    const gutter = app
      ? getComputedStyle(app).getPropertyValue('--k3-shell-xr-rail-gutter').trim()
      : '';
    root.style.setProperty(
      '--k3-shell-rail-inline-size',
      gutter || 'calc(1.5rem + 6rem + 0.75rem)',
    );
    syncShellRailPaintedInlineSize(rail);
    syncBreakoutMetrics();
    return;
  }
  if (layout === 'modal') {
    root.style.setProperty('--k3-shell-rail-inline-size', shellModalRailCompactInlineSize(rail));
    syncShellRailPaintedInlineSize(rail);
    syncBreakoutMetrics();
    return;
  }
  const w = rail?.getBoundingClientRect().width ?? 0;
  root.style.setProperty('--k3-shell-rail-inline-size', `${Math.round(w)}px`);
  syncShellRailPaintedInlineSize(rail);
  syncBreakoutMetrics();
}

/** Parse a CSS length used as a layout metric (px / rem; calc → XR fallback). */
function cssLengthToPx(raw: string, fallback = 0): number {
  const v = raw.trim();
  if (!v) return fallback;
  if (v.endsWith('px')) return parseFloat(v) || fallback;
  if (v.endsWith('rem')) return (parseFloat(v) || 0) * 16 || fallback;
  if (v.startsWith('calc(')) {
    /* XR gutter: ~1.5rem + 6rem rail + 0.75rem */
    return 1.5 * 16 + 6 * 16 + 0.75 * 16;
  }
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Breakout + stuck-tabs align metrics (rail-safe).
 * - `--k3-breakout-*`: full band after collapsed rail (escape `.main` body-max)
 * - `--doc-tabs-stuck-*`: pill width/inset = `.main` content box (= toc-layout)
 */
function syncBreakoutMetrics(): void {
  const root = document.documentElement;
  const main = document.querySelector('.shell-scroll > .main');
  const railPx = cssLengthToPx(
    getComputedStyle(root).getPropertyValue('--k3-shell-rail-inline-size'),
    0,
  );

  const viewportW = window.innerWidth || document.documentElement.clientWidth || 0;
  root.style.setProperty('--k3-breakout-width', `${Math.max(0, Math.round(viewportW - railPx))}px`);

  if (!(main instanceof HTMLElement)) {
    root.style.setProperty('--k3-breakout-shift-start', '0px');
    root.style.setProperty('--doc-tabs-stuck-width', '100%');
    root.style.setProperty('--doc-tabs-stuck-margin-start', '0px');
    return;
  }

  const cs = getComputedStyle(main);
  const padStart = parseFloat(cs.paddingInlineStart) || 0;
  const padEnd = parseFloat(cs.paddingInlineEnd) || 0;
  const mainLeft = main.getBoundingClientRect().left + padStart;
  /* Breakout left edge = collapsed-rail end */
  root.style.setProperty('--k3-breakout-shift-start', `${Math.round(railPx - mainLeft)}px`);

  const fullGapPx = cssLengthToPx(
    getComputedStyle(root).getPropertyValue('--k3-layout-full-gap'),
    20,
  );
  /*
   * Stuck pill = article column only (not outboard TOC). Prefer toc-layout
   * content when present (Buttons md3 shell); else main content box.
   * ≥1280 the outboard grid sizes that column FROM --doc-tabs-stuck-width,
   * so measuring it there is circular (a stale narrow value sticks across
   * pages) — use the container box, which is what the column mirrors.
   */
  const outboardToc = window.matchMedia?.('(min-width: 1280px)').matches ?? false;
  const tocContent = outboardToc
    ? null
    : (main.querySelector('.comp-page.is-active .k3-toc-layout__content') ??
      main.querySelector('.k3-toc-layout__content'));
  let contentWidth: number;
  let contentLeft: number;
  if (tocContent instanceof HTMLElement && tocContent.getBoundingClientRect().width > 0) {
    const box = tocContent.getBoundingClientRect();
    contentWidth = Math.max(0, Math.round(box.width));
    contentLeft = box.left;
  } else {
    contentWidth = Math.max(0, Math.round(main.clientWidth - padStart - padEnd));
    contentLeft = mainLeft;
  }
  /* Breakout has padding-inline: full-gap — inset inner to contentLeft */
  const stuckMarginStart = Math.max(0, Math.round(contentLeft - railPx - fullGapPx));
  root.style.setProperty('--doc-tabs-stuck-width', `${contentWidth}px`);
  root.style.setProperty('--doc-tabs-stuck-margin-start', `${stuckMarginStart}px`);
}

/** Bottom-end FAB / STT → sticky audio `inset-inline-end`. */
function syncShellFloatingChromeInset(): void {
  syncFloatingChromeInsetInlineEnd();
}

type ShellNavItem = HTMLElement & {
  icon: string;
  label: string;
  href: string;
  /** Icon-only mode — shell keeps this false (labels visible). */
  hideLabel: boolean;
  /** M3 badge label on the icon (e.g. component count). */
  badge: string;
  active: boolean;
  /** Secondary menu/sheet open — hover pill without stealing selected. */
  menuOpen: boolean;
  layout: string;
  updateComplete: Promise<boolean>;
};

/** Hub leaf selected — Showcase keeps Démarrage + leaf highlight across demo pages. */
function isStartHubLeafSelected(pageId: string, leafId: string): boolean {
  if (leafId === 'home') return pageId === 'home' || pageId === '';
  if (leafId === 'showcase') {
    return pageId === 'showcase' || pageId.startsWith('showcase-');
  }
  return pageId === leafId;
}

/** Rail expanded → horizontal pills · compact rail / bar → vertical. */
function layoutForNavHost(host: HTMLElement): 'vertical' | 'horizontal' {
  if (host.localName !== 'k3-nav-rail') return 'vertical';
  if (
    host.getAttribute('size') === 'large' ||
    host.hasAttribute('expanded') ||
    host.getAttribute('mode') === 'expanded'
  ) {
    return 'horizontal';
  }
  return 'vertical';
}

/** Nav items in named slots (fab / trailing) — not primary destinations. */
function isSlottedNavItem(el: Element, host: HTMLElement): boolean {
  let n: Element | null = el;
  while (n && n !== host) {
    if (n.hasAttribute('slot')) return true;
    n = n.parentElement;
  }
  return false;
}

/** Catalog destinations only — excludes slotted chrome (fab / trailing). */
function isShellPrimaryNavItem(el: Element, host: HTMLElement): boolean {
  return !isSlottedNavItem(el, host);
}

/** Destinations wired into this host (rail vs compact bar). */
function destinationsForHost(host: HTMLElement): NavDestination[] {
  return host.id === 'nav-bar' ? navDestinationsForShell('bar') : navDestinationsForShell('rail');
}

/** Keep rail/bar items in place so select pill can scaleX (no destroy/recreate). */
function syncPrimaryItems(host: HTMLElement): ShellNavItem[] {
  const dests = destinationsForHost(host);
  const primaryItems = (): ShellNavItem[] =>
    [...host.querySelectorAll('k3-nav-item')].filter((el) =>
      isShellPrimaryNavItem(el, host),
    ) as ShellNavItem[];
  let items = primaryItems();
  const layout = layoutForNavHost(host);

  while (items.length > dests.length) {
    items.pop()?.remove();
    items = primaryItems();
  }
  while (items.length < dests.length) {
    const el = document.createElement('k3-nav-item') as ShellNavItem;
    el.layout = layout;
    el.active = false;
    host.appendChild(el);
    items.push(el);
  }

  dests.forEach((dest, i) => {
    const el = items[i]!;
    el.hidden = false;
    el.icon = dest.icon;
    el.label = t(dest.labelKey);
    el.hideLabel = false;
    /* Direct pages keep href; menu destinations stay empty (open secondary menu) */
    el.href = dest.href || '';
    /* Shell rail/bar — no count badges (labels stay visible) */
    el.badge = '';
    el.layout = layout;
  });
  return items;
}

function armPrimarySelection(items: ShellNavItem[], activeIdx: number): void {
  armNavActive(items as unknown as K3NavItem[], activeIdx, true);
}

function buildPrimaryNav(): void {
  const rail = document.getElementById('nav-rail');
  const bar = document.getElementById('nav-bar');
  if (!rail || !bar) return;

  const pageId = currentPageId();
  const activeDest = destinationForPage(pageId, (id) => findComponent(id)?.category);
  const railDests = destinationsForHost(rail);
  const barDests = destinationsForHost(bar);
  const railActiveIdx = activeDest
    ? railDests.findIndex((d) => d.id === activeDest.id)
    : -1;
  /* Utilities pages have no bar pill — leave unarmed rather than fake Actions. */
  const barActiveIdx = activeDest
    ? barDests.findIndex((d) => d.id === activeDest.id)
    : -1;

  const railItems = syncPrimaryItems(rail);
  const barItems = syncPrimaryItems(bar);

  const railHost = rail as HTMLElement & { active: number };
  const barHost = bar as HTMLElement & { active: number };
  railHost.active = railActiveIdx;
  barHost.active = barActiveIdx;
  armPrimarySelection(railItems, railActiveIdx);
  armPrimarySelection(barItems, barActiveIdx);
}

type ShellNavMenu = HTMLElement & {
  show: (
    focus?: 'menu' | 'none',
    opts?: { fast?: boolean },
  ) => Promise<boolean>;
  hide: (source?: string, opts?: { fast?: boolean }) => Promise<boolean>;
  open: boolean;
  position: string;
  updateComplete: Promise<boolean>;
  armDismissGuard?: (ms?: number) => void;
  positioningAnchor?: HTMLElement | null;
  positioningEdge?: HTMLElement | null;
  refit?: () => void;
};

/** Serialize rail menu open/toggle so overlapping clicks cannot fight. */
let shellMenuLock: Promise<void> = Promise.resolve();

type ShellMenuItem = HTMLElement & {
  openSubmenu: (opts?: { focusFirst?: boolean }) => void;
};

/** Live nav-item for positioning the secondary menu (from the clicked / hovered item). */
let pendingMenuAnchor: HTMLElement | null = null;
/** Dest id currently shown in the compact bottom sheet (toggle-to-close). */
let openSheetDestId: string | null = null;
/** Dest id currently shown in the rail secondary menu (toggle-to-close). */
let openMenuDestId: string | null = null;

type ShellNavSheet = HTMLElement & {
  open: boolean;
  show: () => Promise<boolean>;
  hide: (source?: string) => Promise<boolean>;
};

function shellNavMenu(): ShellNavMenu | null {
  return document.getElementById('shell-nav-menu') as ShellNavMenu | null;
}

function shellNavSheet(): ShellNavSheet | null {
  return document.getElementById('shell-nav-sheet') as ShellNavSheet | null;
}

/** Safe CE method call — element may exist before customElements.define. */
function callHide(el: { hide?: (source?: string) => unknown } | null): void {
  if (typeof el?.hide === 'function') void el.hide('user');
}

/**
 * Mirror open secondary menu/sheet onto the matching primary nav-item.
 * Keeps the M3 state-layer pill (not selected) while the flyout is open.
 */
function syncNavMenuOpenHighlight(): void {
  const openId = openMenuDestId ?? openSheetDestId;
  for (const hostId of ['nav-rail', 'nav-bar'] as const) {
    const host = document.getElementById(hostId);
    if (!host) continue;
    const items = [...host.querySelectorAll('k3-nav-item')].filter((el) =>
      isShellPrimaryNavItem(el, host),
    ) as ShellNavItem[];
    destinationsForHost(host).forEach((dest, i) => {
      const el = items[i];
      if (!el) return;
      el.menuOpen = openId === dest.id;
    });
  }
}

function closeShellNavMenu(): void {
  openSheetDestId = null;
  openMenuDestId = null;
  callHide(shellNavMenu());
  callHide(shellNavSheet());
  syncNavMenuOpenHighlight();
}

/**
 * Rail → menu host · bar → sheet host.
 * Prefer [hidden] over CSS display:none on the inactive CE.
 */
function syncShellSecondarySurface(mode: 'bar' | 'rail' = navMode()): void {
  const menu = shellNavMenu();
  const sheet = shellNavSheet();
  let cleared = false;
  if (menu) {
    menu.hidden = mode === 'bar';
    if (mode === 'bar' && menu.open) {
      callHide(menu);
      openMenuDestId = null;
      cleared = true;
    }
  }
  if (sheet) {
    sheet.hidden = mode === 'rail';
    if (mode === 'rail' && sheet.open) {
      callHide(sheet);
      openSheetDestId = null;
      cleared = true;
    }
  }
  if (cleared) syncNavMenuOpenHighlight();
}

/**
 * Horizontal edge for side menus — the painted rail surface.
 * Modal expand keeps the host compact while absolute `.rail` overlays wider;
 * anchoring to the host puts the menu on top of the expanded chrome.
 */
function shellNavRailEdge(): HTMLElement | null {
  const rail = document.getElementById('nav-rail');
  if (!rail) return null;
  const layout = shellNavRailLayout(rail);
  if (layout === 'modal' || layout === 'standard') {
    return shellNavRailSurface(rail) ?? rail;
  }
  return rail;
}

/** Observe host + painted `.rail` so modal overlay width refits menus. */
function observeShellNavRailSurfaces(ro: ResizeObserver, rail: Element): void {
  ro.observe(rail);
  const surface = shellNavRailSurface(rail);
  if (surface) ro.observe(surface);
}

/**
 * Bind the shell secondary menu to a rail item + rail edge, then refit.
 * Prefer live `positioningAnchor` / `positioningEdge` over host top/left —
 * `hide()` clears those fields, so callers must re-bind after every show.
 */
function bindShellNavMenuAnchor(item: HTMLElement | null): void {
  const menu = shellNavMenu();
  if (!menu) return;
  menu.position = 'end-start';
  menu.positioningAnchor = item;
  menu.positioningEdge = shellNavRailEdge();
  /* Clear legacy host offsets — panel fit owns placement */
  menu.style.top = '';
  menu.style.left = '';
  menu.style.right = '';
  if (menu.open) menu.refit?.();
}

function sheetNavLink(comp: DocComponent, pageId: string): HTMLElement {
  const a = document.createElement('a');
  a.className = 'shell-sheet-link';
  a.href = `#/${comp.id}`;
  a.dataset.value = comp.id;
  if (comp.id === pageId) {
    a.classList.add('is-active');
    a.setAttribute('aria-current', 'page');
  }
  const icon = document.createElement('span');
  icon.className = 'ms';
  setMsIcon(icon, iconForComponent(comp.id, comp.category));
  a.append(icon, sheetLabel(comp.titleKey));
  return a;
}

function menuItemIcon(name: string): HTMLElement {
  const icon = document.createElement('span');
  icon.slot = 'icon';
  setMsIcon(icon, name);
  return icon;
}

/** Leaf item — selected only when it is the current page (never a “default” pick). */
function leafMenuItem(
  comp: DocComponent,
  pageId: string,
  opts?: { slot?: string; selectCurrent?: boolean; icon?: boolean },
): HTMLElement {
  const item = document.createElement('k3-menu-item');
  item.setAttribute('value', comp.id);
  if (opts?.slot) item.slot = opts.slot;
  const withIcon = opts?.icon !== false;
  if (withIcon) {
    item.append(menuItemIcon(iconForComponent(comp.id, comp.category)));
  }
  item.append(t(comp.titleKey));
  appendEnSupporting(item, comp.titleKey);
  if (opts?.selectCurrent && comp.id === pageId) item.setAttribute('selected', '');
  return item;
}

function allShellDestinations(): NavDestination[] {
  /* Unique by id — rail + bar lists share most hubs. */
  const map = new Map<string, NavDestination>();
  for (const d of [...NAV_DESTINATIONS, ...NAV_BAR_DESTINATIONS]) map.set(d.id, d);
  return [...map.values()];
}

function resolveSecondaryDest(destId?: string | null): NavDestination {
  const pageId = currentPageId();
  const pageDest = destinationForPage(pageId, (id) => findComponent(id)?.category);
  let id = destId ?? pageDest?.id ?? 'components';
  const all = allShellDestinations();
  const candidate = all.find((d) => d.id === id);
  if (!candidate || candidate.href) id = 'components';
  return all.find((d) => d.id === id) ?? all.find((d) => d.id === 'components')!;
}

/**
 * Compact (nav bar): M3 modal bottom sheet for secondary destinations.
 * Categories expand in-place — no flyout above the bar.
 */
async function openShellNavSheet(destId: string): Promise<void> {
  await registry.register('k3-sheet');
  const sheet = shellNavSheet();
  if (!sheet) return;

  if (sheet.open && openSheetDestId === destId) {
    if (typeof sheet.hide === 'function') await sheet.hide('user');
    openSheetDestId = null;
    syncNavMenuOpenHighlight();
    return;
  }

  callHide(shellNavMenu());
  openMenuDestId = null;
  sheet.hidden = false;
  buildNavSheet(destId);
  openSheetDestId = destId;
  syncNavMenuOpenHighlight();
  if (typeof sheet.show === 'function') await sheet.show();
}

/** Fill the compact bottom sheet with Components groups or Styles links. */
function buildNavSheet(destId: string): void {
  const sheet = shellNavSheet();
  const titleEl = document.getElementById('shell-nav-sheet-title');
  const body = document.getElementById('shell-nav-sheet-body');
  if (!sheet || !body) return;

  const openDest = resolveSecondaryDest(destId);
  const pageId = currentPageId();
  const pageDest = destinationForPage(pageId, (id) => findComponent(id)?.category);
  /* Accueil lives under Démarrage but destinationForPage(home) is null. */
  const selectCurrent =
    pageDest?.id === openDest.id ||
    (openDest.id === 'quick-start' && pageId === 'home');
  const pageCat =
    selectCurrent && openDest.id === 'components'
      ? findComponent(pageId)?.category
      : undefined;

  const label = t(openDest.labelKey);
  sheet.setAttribute('aria-label', label);
  if (titleEl) titleEl.textContent = label;

  const nav = document.createElement('nav');
  nav.className = 'shell-sheet-nav';
  nav.setAttribute('aria-label', label);

  if (openDest.id === 'components') {
    /* Overview first (like Sponsors under Démarrage), then category groups */
    const top = document.createElement('ul');
    top.className = 'shell-sheet-nav';
    const overviewLi = document.createElement('li');
    const overviewA = document.createElement('a');
    overviewA.className = 'shell-sheet-link';
    overviewA.href = `#/${COMPONENTS_OVERVIEW_PAGE.id}`;
    overviewA.dataset.value = COMPONENTS_OVERVIEW_PAGE.id;
    if (selectCurrent && pageId === COMPONENTS_OVERVIEW_PAGE.id) {
      overviewA.classList.add('is-active');
      overviewA.setAttribute('aria-current', 'page');
    }
    const overviewIcon = document.createElement('span');
    overviewIcon.className = 'ms';
    setMsIcon(overviewIcon, COMPONENTS_OVERVIEW_PAGE.icon);
    overviewA.append(overviewIcon, sheetLabel(COMPONENTS_OVERVIEW_PAGE.labelKey));
    overviewLi.append(overviewA);
    top.append(overviewLi);
    nav.append(top);

    let firstGroup = true;
    for (const group of COMPONENT_MENU_GROUPS.filter(
      (g) => componentsInCategory(g.category).length > 0,
    )) {
      const groupEl = document.createElement('div');
      groupEl.className = 'shell-sheet-group';
      if (firstGroup) {
        groupEl.classList.add('shell-sheet-divider');
        firstGroup = false;
      }
      groupEl.dataset.category = group.category;
      if (pageCat === group.category) groupEl.classList.add('is-open');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shell-sheet-group-btn';
      btn.setAttribute('aria-expanded', pageCat === group.category ? 'true' : 'false');
      const panelId = `shell-sheet-panel-${group.category.replace(/\s+/g, '-')}`;
      btn.setAttribute('aria-controls', panelId);

      const icon = document.createElement('span');
      icon.className = 'ms';
      setMsIcon(icon, group.icon);
      const name = sheetLabel(group.labelKey);
      const chevron = document.createElement('span');
      chevron.className = 'ms chevron';
      setMsIcon(chevron, 'expand_more');
      btn.append(icon, name, chevron);

      const ul = document.createElement('ul');
      ul.className = 'shell-sheet-children';
      ul.id = panelId;
      ul.hidden = pageCat !== group.category;

      if (group.category === 'Containment' && cardSubpagesForProduct().length) {
        const peers = componentsInCategory('Containment').filter(
          (c) => !CARD_VARIANT_IDS.has(c.id),
        );
        const wrap = document.createElement('li');
        wrap.className = 'shell-sheet-cards-wrap';
        const cardsGroup = document.createElement('div');
        cardsGroup.className = 'shell-sheet-group';
        if (selectCurrent && isCardFamilyPage(pageId)) {
          cardsGroup.classList.add('is-open');
        }
        const cardsPanelId = 'shell-sheet-panel-cards';
        const cardsPanel = document.createElement('ul');
        cardsPanel.className = 'shell-sheet-children';
        cardsPanel.id = cardsPanelId;
        const resolved = articlePageId(pageId);
        for (const [hash, labelKey] of cardSubpagesForProduct()) {
          const cli = document.createElement('li');
          const a = document.createElement('a');
          a.className = 'shell-sheet-link';
          a.href = `#/${hash}`;
          const cardLeafIcon = document.createElement('span');
          cardLeafIcon.className = 'ms';
          setMsIcon(cardLeafIcon, iconForComponent(hash, 'Containment'));
          a.append(cardLeafIcon, sheetLabel(labelKey));
          if (selectCurrent && resolved === hash) {
            a.classList.add('is-active');
            a.setAttribute('aria-current', 'page');
          }
          cli.append(a);
          cardsPanel.append(cli);
        }
        const cardsBtn = document.createElement('button');
        cardsBtn.type = 'button';
        cardsBtn.className = 'shell-sheet-group-btn';
        cardsBtn.setAttribute(
          'aria-expanded',
          selectCurrent && isCardFamilyPage(pageId) ? 'true' : 'false',
        );
        cardsBtn.setAttribute('aria-controls', cardsPanelId);
        const cardsIcon = document.createElement('span');
        cardsIcon.className = 'ms';
        setMsIcon(cardsIcon, 'dashboard');
        cardsBtn.append(cardsIcon, sheetLabel('doc.cards.title'));
        const cardsChevron = document.createElement('span');
        cardsChevron.className = 'ms chevron';
        setMsIcon(cardsChevron, 'expand_more');
        cardsBtn.append(cardsChevron);
        cardsBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const open = !cardsGroup.classList.contains('is-open');
          cardsGroup.classList.toggle('is-open', open);
          cardsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        cardsGroup.append(cardsBtn, cardsPanel);
        wrap.append(cardsGroup);

        let cardsInserted = false;
        for (const c of peers) {
          if (
            !cardsInserted &&
            c.title.localeCompare('Cards', 'en', { sensitivity: 'base' }) > 0
          ) {
            ul.append(wrap);
            cardsInserted = true;
          }
          const li = document.createElement('li');
          li.append(sheetNavLink(c, selectCurrent ? pageId : ''));
          ul.append(li);
        }
        if (!cardsInserted) ul.append(wrap);
      } else {
      for (const c of componentsInCategory(group.category)) {
        const li = document.createElement('li');
        li.append(sheetNavLink(c, selectCurrent ? pageId : ''));
        ul.append(li);
        }
      }
      groupEl.append(btn, ul);
      nav.append(groupEl);
    }
  } else if (openDest.id === 'utilities') {
    const ul = document.createElement('ul');
    ul.className = 'shell-sheet-nav';
    let keyboardGroupDone = false;
    for (const c of componentsInCategory('Utilities')) {
      if (KEYBOARD_CHILD_IDS.has(c.id)) {
        if (keyboardGroupDone) continue;
        keyboardGroupDone = true;
        const groupEl = document.createElement('div');
        groupEl.className = 'shell-sheet-group';
        if (selectCurrent && isKeyboardFamilyPage(pageId)) {
          groupEl.classList.add('is-open');
        }

        const panelId = 'shell-sheet-panel-keyboard';
        const panel = document.createElement('ul');
        panel.id = panelId;
        panel.hidden = !(selectCurrent && isKeyboardFamilyPage(pageId));
        const resolved = articlePageId(pageId);
        for (const [hash, labelKey] of KEYBOARD_SUBPAGES) {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.className = 'shell-sheet-link';
          a.href = `#/${hash}`;
          const kIcon = document.createElement('span');
          kIcon.className = 'ms';
          setMsIcon(kIcon, iconForComponent(hash, 'Utilities'));
          a.append(kIcon, sheetLabel(labelKey));
          if (selectCurrent && resolved === hash) {
            a.classList.add('is-active');
            a.setAttribute('aria-current', 'page');
          }
          li.append(a);
          panel.append(li);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shell-sheet-group-btn';
        btn.setAttribute(
          'aria-expanded',
          selectCurrent && isKeyboardFamilyPage(pageId) ? 'true' : 'false',
        );
        btn.setAttribute('aria-controls', panelId);
        const icon = document.createElement('span');
        icon.className = 'ms';
        setMsIcon(icon, 'keyboard');
        const name = sheetLabel('doc.keyboard.title');
        const chevron = document.createElement('span');
        chevron.className = 'ms chevron';
        setMsIcon(chevron, 'expand_more');
        btn.append(icon, name, chevron);
        btn.addEventListener('click', () => {
          const open = !groupEl.classList.contains('is-open');
          groupEl.classList.toggle('is-open', open);
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          panel.hidden = !open;
        });

        groupEl.append(btn, panel);
        nav.append(groupEl);
        continue;
      }
      const li = document.createElement('li');
      li.append(sheetNavLink(c, selectCurrent ? pageId : ''));
      ul.append(li);
    }
    if (ul.childElementCount) nav.append(ul);
  } else if (openDest.id === 'animations') {
    const ul = document.createElement('ul');
    ul.className = 'shell-sheet-nav';
    for (const c of componentsInCategory('Animation')) {
      const li = document.createElement('li');
      li.append(sheetNavLink(c, selectCurrent ? pageId : ''));
      ul.append(li);
    }
    if (ul.childElementCount) nav.append(ul);
  } else if (openDest.id === 'quick-start') {
    /* Démarrage hub — Quick Start · Pack · Showcase · Symbols · Sponsors */
    const ul = document.createElement('ul');
    ul.className = 'shell-sheet-nav';
    for (const page of START_HUB_PAGES) {
      const li = document.createElement('li');
      if (page.dividerBefore) li.classList.add('shell-sheet-divider');
      const a = document.createElement('a');
      a.className = 'shell-sheet-link';
      a.href = `#/${page.id}`;
      a.dataset.value = page.id;
      if (selectCurrent && isStartHubLeafSelected(pageId, page.id)) {
        a.classList.add('is-active');
        a.setAttribute('aria-current', 'page');
      }
      const icon = document.createElement('span');
      icon.className = 'ms';
      setMsIcon(icon, page.icon);
      a.append(icon, sheetLabel(page.labelKey));
      li.append(a);
      ul.append(li);
    }
    if (ul.childElementCount) nav.append(ul);
  } else if (openDest.id === 'actions') {
    /* Compact bar Actions — AI + GitHub (replaces floating FABs on phone). */
    const ul = document.createElement('ul');
    ul.className = 'shell-sheet-nav';
    const actions: Array<{
      icon: string;
      labelKey: string;
      run: () => void;
    }> = [
      {
        icon: 'chat',
        labelKey: 'playground.nav.actions.ai',
        run: () => {
          closeShellNavMenu();
          document.getElementById('shell-assistant-trigger')?.click();
        },
      },
      {
        icon: 'code',
        labelKey: 'playground.nav.actions.githubRepo',
        run: () => {
          closeShellNavMenu();
          window.open(
            'https://github.com/Kam3leoN/k3ui-expressive',
            '_blank',
            'noopener,noreferrer',
          );
        },
      },
      {
        icon: 'person',
        labelKey: 'playground.nav.actions.githubProfile',
        run: () => {
          closeShellNavMenu();
          window.open('https://github.com/Kam3leoN', '_blank', 'noopener,noreferrer');
        },
      },
    ];
    for (const action of actions) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shell-sheet-link';
      const icon = document.createElement('span');
      icon.className = 'ms';
      setMsIcon(icon, action.icon);
      btn.append(icon, sheetLabel(action.labelKey));
      btn.addEventListener('click', action.run);
      li.append(btn);
      ul.append(li);
    }
    nav.append(ul);
  } else {
    /* Styles — Color expands to Roles / Palettes / Additional */
    const ul = document.createElement('ul');
    ul.className = 'shell-sheet-nav';
    let colorGroupDone = false;
    for (const c of componentsInCategory('Styles')) {
      if (COLOR_CHILD_IDS.has(c.id)) {
        if (colorGroupDone) continue;
        colorGroupDone = true;
        const groupEl = document.createElement('div');
        groupEl.className = 'shell-sheet-group';
        if (selectCurrent && isColorFamilyPage(pageId)) groupEl.classList.add('is-open');

        const panelId = 'shell-sheet-panel-colors';
        const panel = document.createElement('ul');
        panel.id = panelId;
        panel.hidden = !(selectCurrent && isColorFamilyPage(pageId));
        const resolved = articlePageId(pageId);
        for (const [hash, labelKey] of COLOR_SUBPAGES) {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.className = 'shell-sheet-link';
          a.href = `#/${hash}`;
          const cIcon = document.createElement('span');
          cIcon.className = 'ms';
          setMsIcon(cIcon, iconForComponent(hash, 'Styles'));
          a.append(cIcon, sheetLabel(labelKey));
          if (selectCurrent && resolved === hash) {
            a.classList.add('is-active');
            a.setAttribute('aria-current', 'page');
          }
          li.append(a);
          panel.append(li);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shell-sheet-group-btn';
        btn.setAttribute(
          'aria-expanded',
          selectCurrent && isColorFamilyPage(pageId) ? 'true' : 'false',
        );
        btn.setAttribute('aria-controls', panelId);
        const icon = document.createElement('span');
        icon.className = 'ms';
        setMsIcon(icon, 'palette');
        const name = sheetLabel('doc.colors.title');
        const chevron = document.createElement('span');
        chevron.className = 'ms chevron';
        setMsIcon(chevron, 'expand_more');
        btn.append(icon, name, chevron);
        btn.addEventListener('click', () => {
          const open = !groupEl.classList.contains('is-open');
          groupEl.classList.toggle('is-open', open);
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          panel.hidden = !open;
        });

        groupEl.append(btn, panel);
        nav.append(groupEl);
        continue;
      }
      const li = document.createElement('li');
      li.append(sheetNavLink(c, selectCurrent ? pageId : ''));
      ul.append(li);
    }
    if (ul.childElementCount) nav.append(ul);
  }

  body.replaceChildren(nav);
}

/** Fill rail secondary menu light DOM (closed). */
function fillNavMenu(destId?: string | null): {
  openDest: ReturnType<typeof resolveSecondaryDest>;
  pageCat: string | undefined;
} {
  const menu = shellNavMenu();
  const openDest = resolveSecondaryDest(destId);
  const pageId = currentPageId();
  builtNavMenuKey = navMenuKey(destId);
  const pageDest = destinationForPage(pageId, (id) => findComponent(id)?.category);
  /* Accueil lives under Démarrage but destinationForPage(home) is null. */
  const selectCurrent =
    pageDest?.id === openDest.id ||
    (openDest.id === 'quick-start' && pageId === 'home');
  const pageCat =
    selectCurrent && openDest.id === 'components'
      ? findComponent(pageId)?.category
      : undefined;

  if (!menu) return { openDest, pageCat };

  menu.setAttribute('aria-label', t(openDest.labelKey));

  if (openDest.id === 'components') {
    const overviewItem = document.createElement('k3-menu-item');
    overviewItem.setAttribute('value', COMPONENTS_OVERVIEW_PAGE.id);
    overviewItem.append(
      menuItemIcon(COMPONENTS_OVERVIEW_PAGE.icon),
      t(COMPONENTS_OVERVIEW_PAGE.labelKey),
    );
    appendEnSupporting(overviewItem, COMPONENTS_OVERVIEW_PAGE.labelKey);
    if (selectCurrent && pageId === COMPONENTS_OVERVIEW_PAGE.id) {
      overviewItem.setAttribute('selected', '');
    }

    const groupItems = COMPONENT_MENU_GROUPS.filter(
      (group) => componentsInCategory(group.category).length > 0,
    ).map((group) => {
      const parent = document.createElement('k3-menu-item');
      parent.setAttribute('value', `cat-${group.category}`);
      parent.setAttribute('has-submenu', '');
      parent.append(menuItemIcon(group.icon), t(group.labelKey));
      appendEnSupporting(parent, group.labelKey);

      if (group.category === 'Containment' && cardSubpagesForProduct().length) {
        /* Flat peers except card variants → nested flyout under Cartes (k3ux) */
        const peers = componentsInCategory('Containment').filter(
          (c) => !CARD_VARIANT_IDS.has(c.id),
        );
        const cardsItem = makeCardsFamilyMenuItem(pageId, selectCurrent);
        let cardsInserted = false;
        for (const c of peers) {
          /* Keep alpha order: insert Cards before the first title after "Cards" */
          if (!cardsInserted && c.title.localeCompare('Cards', 'en', { sensitivity: 'base' }) > 0) {
            parent.appendChild(cardsItem);
            cardsInserted = true;
          }
          parent.appendChild(
            leafMenuItem(c, pageId, { slot: 'submenu', selectCurrent }),
          );
        }
        if (!cardsInserted) parent.appendChild(cardsItem);
      } else {
        for (const c of componentsInCategory(group.category)) {
          parent.appendChild(
            leafMenuItem(c, pageId, { slot: 'submenu', selectCurrent }),
          );
        }
      }
      return parent;
    });

    /*
     * Empty gap marker only — `divider="gap"` on a real item (e.g. Boutons)
     * is consumed by normalizeMenuGaps and removes that leaf from the menu.
     */
    const gap = document.createElement('k3-menu-item');
    gap.setAttribute('divider', 'gap');
    menu.replaceChildren(overviewItem, gap, ...groupItems);
  } else if (openDest.id === 'utilities') {
    const links = componentsInCategory('Utilities');
    const resolved = articlePageId(pageId);
    const nodes: HTMLElement[] = [];
    let keyboardGroupDone = false;
    for (const c of links) {
      if (KEYBOARD_CHILD_IDS.has(c.id)) {
        if (keyboardGroupDone) continue;
        keyboardGroupDone = true;
        const parent = document.createElement('k3-menu-item');
        parent.setAttribute('value', 'keyboard');
        parent.setAttribute('has-submenu', '');
        parent.append(menuItemIcon('keyboard'), t('doc.keyboard.title'));
        appendEnSupporting(parent, 'doc.keyboard.title');
        for (const [value, labelKey] of KEYBOARD_SUBPAGES) {
          const child = document.createElement('k3-menu-item');
          child.setAttribute('value', value);
          child.slot = 'submenu';
          child.append(
            menuItemIcon(iconForComponent(value, 'Utilities')),
            t(labelKey),
          );
          appendEnSupporting(child, labelKey);
          if (selectCurrent && resolved === value) child.setAttribute('selected', '');
          parent.appendChild(child);
        }
        nodes.push(parent);
        continue;
      }
      nodes.push(leafMenuItem(c, pageId, { selectCurrent }));
    }
    menu.replaceChildren(...nodes);
  } else if (openDest.id === 'animations') {
    menu.replaceChildren(
      ...componentsInCategory('Animation').map((c) =>
        leafMenuItem(c, pageId, { selectCurrent }),
      ),
    );
  } else if (openDest.id === 'quick-start') {
    /* Démarrage hub — Quick Start · Pack · Showcase · Symbols · Sponsors */
    menu.replaceChildren(
      ...START_HUB_PAGES.map((page) => {
        const item = document.createElement('k3-menu-item');
        item.setAttribute('value', page.id);
        if (page.dividerBefore) item.setAttribute('divider', 'gap');
        item.append(menuItemIcon(page.icon), t(page.labelKey));
        appendEnSupporting(item, page.labelKey);
        if (selectCurrent && isStartHubLeafSelected(pageId, page.id)) {
          item.setAttribute('selected', '');
        }
        return item;
      }),
    );
  } else {
    /* Styles — Color submenu: Roles + Palettes + Additional */
    const links = componentsInCategory('Styles');
    const resolved = articlePageId(pageId);
    const nodes: HTMLElement[] = [];
    let colorGroupDone = false;
    for (const c of links) {
      if (COLOR_CHILD_IDS.has(c.id)) {
        if (colorGroupDone) continue;
        colorGroupDone = true;
        const parent = document.createElement('k3-menu-item');
        parent.setAttribute('value', 'color-roles');
        parent.setAttribute('has-submenu', '');
        parent.append(menuItemIcon('palette'), t('doc.colors.title'));
        appendEnSupporting(parent, 'doc.colors.title');
        for (const [value, labelKey] of COLOR_SUBPAGES) {
          const child = document.createElement('k3-menu-item');
          child.setAttribute('value', value);
          child.slot = 'submenu';
          child.append(
            menuItemIcon(iconForComponent(value, 'Styles')),
            t(labelKey),
          );
          appendEnSupporting(child, labelKey);
          if (selectCurrent && resolved === value) child.setAttribute('selected', '');
          parent.appendChild(child);
        }
        nodes.push(parent);
        continue;
      }
      nodes.push(leafMenuItem(c, pageId, { selectCurrent }));
    }
    menu.replaceChildren(...nodes);
  }
  return { openDest, pageCat };
}

/**
 * Secondary destinations in an Material 3 Expressive menu (rail / tablet+):
 * - Démarrage → Quick Start · Pack · Showcase · Material Symbols · Sponsors
 * - Components → Overview · then parent categories with child pages as submenu
 * - Utilities → flat list; Keyboard expands to Basics / Media
 * - Animations → flat list (text-bounce, icons-burst, …)
 * - Styles → flat list; Color expands to Roles / Palettes / Additional
 * - Components → Containment → Cards is a normal leaf on k3ui; on k3ux it expands to Holo · Lenticular · Scratch
 */
function buildNavMenu(
  opts: { open?: boolean; anchor?: HTMLElement | null; destId?: string | null } = {},
): void {
  if (opts.open) {
    void openShellNavMenu(opts.destId, opts.anchor ?? pendingMenuAnchor);
    pendingMenuAnchor = null;
    return;
  }
  /* Never opened yet: openShellNavMenu() fills it on first use (100+ items off the boot path). */
  if (!shellNavMenu()?.firstElementChild) return;
  /* Locale sync / page changes call this often: rebuild only when its inputs changed. */
  const key = navMenuKey(opts.destId);
  if (key === builtNavMenuKey && shellNavMenu()?.firstElementChild) return;
  fillNavMenu(opts.destId);
}

/** Inputs of fillNavMenu() — destination, page, locale, nav layout. */
let builtNavMenuKey = '';
function navMenuKey(destId?: string | null): string {
  return [
    resolveSecondaryDest(destId).id,
    currentPageId(),
    window.K3UI?.i18n.locale ?? '',
    document.querySelector('.app')?.getAttribute('data-nav') ?? '',
  ].join('|');
}

/**
 * Open (or toggle) the rail secondary menu.
 * Toggle is driven by `openMenuDestId` (not `menu.open`) so a document
 * pointerdown dismiss cannot invert the following click.
 * Hover open passes `{ toggle: false }` — leave closes; same dest stays open.
 */
async function openShellNavMenu(
  destId?: string | null,
  anchorEl: HTMLElement | null = null,
  opts: { toggle?: boolean } = {},
): Promise<void> {
  const toggle = opts.toggle !== false;
  const run = async (): Promise<void> => {
    /* Shell already registers these at boot — only wait if missing */
    if (!customElements.get('k3-menu')) await registry.register('k3-menu');
    if (!customElements.get('k3-menu-item')) await registry.register('k3-menu-item');
    /*
     * Démarrage uses divider="gap" → k3-menu wraps items in <k3-menu-group>.
     * Undefined groups inherit `:not(:defined) { visibility: hidden }` → the
     * menu "opens" invisibly and hover on the same dest becomes a no-op.
     */
    if (!customElements.get('k3-menu-group')) await registry.register('k3-menu-group');
    const menu = shellNavMenu();
    if (!menu || typeof menu.show !== 'function') return;

    menu.armDismissGuard?.(320);

    const id = resolveSecondaryDest(destId).id;

    /* Same dest already shown → close on click toggle; keep on hover */
    if (openMenuDestId === id) {
      if (!toggle) {
        bindShellNavMenuAnchor(anchorEl);
        syncNavMenuOpenHighlight();
        if (!menu.open) {
          menu.hidden = false;
          /* hide() clears anchors — re-bind immediately before show */
          bindShellNavMenuAnchor(anchorEl);
          /* Hover open: no focus steal (show none) — matches open-on=hover */
          await menu.show('none', { fast: true });
        }
        return;
      }
      openMenuDestId = null;
      syncNavMenuOpenHighlight();
      if (menu.open) await menu.hide('user', { fast: true });
      return;
    }

    callHide(shellNavSheet());
    openSheetDestId = null;

    /* Fast hide — don't wait for exit opacity when switching dest */
    if (menu.open) await menu.hide('user', { fast: true });

    const { pageCat } = fillNavMenu(destId);
    openMenuDestId = id;
    syncNavMenuOpenHighlight();
    menu.hidden = false;
    /*
     * hide() nulls positioningAnchor/Edge — bind AFTER hide, BEFORE show,
     * so fit uses the live item band × rail edge (not a stale host offset).
     */
    bindShellNavMenuAnchor(anchorEl);

    /* Hover open: fit-first fast show without focusing the panel */
    menu.armDismissGuard?.(320);
    const shown = await menu.show('none', { fast: true });
    if (!shown) {
      openMenuDestId = null;
      syncNavMenuOpenHighlight();
      return;
    }
    /* show() path may clear/rebind fit listeners — ensure anchor sticks */
    bindShellNavMenuAnchor(anchorEl);
    requestAnimationFrame(() => {
      bindShellNavMenuAnchor(anchorEl);
      menu.refit?.();
    });
    if (!pageCat) return;
    const parent = menu.querySelector<ShellMenuItem>(
      `k3-menu-item[value="cat-${pageCat}"]`,
    );
    parent?.openSubmenu();
  };

  shellMenuLock = shellMenuLock.then(run, run);
  await shellMenuLock;
}

/** Doc pages whose CEs live in companion package `k3ux`. */
const K3UX_PAGES = new Set([
  'confetti',
  'snow',
  'firework',
  'sparkle-mouse',
  'voice-ring',
  'orb-face',
  'price-flow',
  'number-animation',
  'text-bounce',
  'text-scramble',
  'icons-burst',
  'halftone',
  'parallax',
  'card-holo',
  'card-lenticular',
  'card-scratch',
  'swipe-deck',
  'photo-stack',
  'swap-panel',
  'countdown',
  'marquee',
  'sound-fx',
  'audio-player',
  'music-toggle',
  'qr-code',
  'charts-bar',
  'charts-line',
  'charts-other',
  'rating',
  'thumbs',
  'emoji-reaction',
  'power-off-slide',
  'signature',
  'wheel-picker',
  'masonry',
  'iso-filter',
]);

let k3uxReady: Promise<void> | null = null;
let k3uxLoadWarned = false;

type K3uxRegistry = {
  isKnown: (tag: string) => boolean;
  registerAll: (tags: 'all' | string[]) => Promise<void>;
};

/** Load companion UX package once — MANUAL so we register page tags on demand. */
function ensureK3ux(): Promise<void> {
  if (!k3uxSibling) return Promise.resolve();
  k3uxReady ??= (async () => {
    try {
      (window as Window & { K3UX_MANUAL?: boolean }).K3UX_MANUAL = true;
      await import('k3ux');
    } catch {
      if (!k3uxLoadWarned) {
        k3uxLoadWarned = true;
        console.warn(
          '[k3ui] K3ux companion unavailable — clone ../k3ux beside k3ui for UX demos and pack.',
        );
      }
    }
  })();
  return k3uxReady;
}

/** When k3ux sibling is unavailable, hide UX-only chrome / demos still marked k3ux. */
function hideK3uxProductChrome(): void {
  document.querySelectorAll<HTMLElement>('[data-product-switch="k3ux"]').forEach((el) => {
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
  });
  document.querySelectorAll<HTMLElement>('[data-doc-product="k3ux"]').forEach((el) => {
    el.hidden = true;
  });
  document.getElementById('product-switch')?.closest<HTMLElement>('.product-switch')?.remove();
}

function k3uxRegistry(): K3uxRegistry | null {
  const api = (window as Window & { K3UX?: { registry?: K3uxRegistry } }).K3UX;
  return api?.registry ?? null;
}

/** Collect `k3-*` tags under a page root (light DOM demos). */
function collectPageK3Tags(root: ParentNode | null | undefined): string[] {
  if (!root) return [];
  return [
    ...new Set(
      [...root.querySelectorAll('*')]
        .map((el) => el.tagName.toLowerCase())
        .filter((t) => t.startsWith('k3-')),
    ),
  ];
}

/**
 * Register every `k3-*` on the page that belongs to k3ui and/or k3ux.
 * Present tags are upgraded before interactions — no full-catalog boot.
 */
async function registerPresentK3Tags(tags: string[]): Promise<void> {
  if (!tags.length) return;
  /* Companion tags are unknown to the k3ui catalog until k3ux is loaded. */
  if (tags.some((t) => !registry.isKnown(t))) await ensureK3ux();
  const ux = k3uxRegistry();
  const uiTags = tags.filter((t) => registry.isKnown(t));
  const uxTags = ux ? tags.filter((t) => ux.isKnown(t)) : [];
  if (uiTags.length) await registry.registerAll(uiTags);
  if (uxTags.length) await ux!.registerAll(uxTags);
}

/** Unified doc — show both k3ui and k3ux chrome (unless sibling missing). */
function applyUnifiedDocChrome(): void {
  setDocProduct('k3ui');
  docStore.set(DocKeys.docProduct, 'k3ui');
  document.documentElement.dataset.k3DocProduct = 'unified';
  /* Drop leftover `?product=` from the old dual-pack switch. */
  const url = new URL(location.href);
  if (url.searchParams.has('product')) {
    url.searchParams.delete('product');
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }
  document.querySelectorAll<HTMLElement>('[data-doc-product="k3ui"]').forEach((el) => {
    el.hidden = false;
  });
  if (k3uxSibling) {
    document.querySelectorAll<HTMLElement>('[data-doc-product="k3ux"]').forEach((el) => {
      el.hidden = false;
    });
  }
  document.getElementById('product-switch')?.closest<HTMLElement>('.product-switch, .home-hero')?.remove();
  buildPrimaryNav();
}

/** Inject / refresh « Requires k3ux » chip under the page title. */
function syncPageProductBadge(pageId: string): void {
  const page = document.querySelector<HTMLElement>(
    `.comp-page[data-page="${CSS.escape(pageId)}"]`,
  );
  /* M3 shell pages render "Requires k3ux" in the hero badges row. */
  if (isAutoDocM3Page(pageId) || page?.hasAttribute('data-doc-m3-auto')) return;
  const head = page?.querySelector('.section-head');
  if (!head) return;
  head.querySelectorAll('[data-product-badge]').forEach((n) => n.remove());
  const comp = findComponent(pageId);
  if (!comp || catalogEntryProduct(comp) !== 'k3ux') return;
  const h1 = head.querySelector('h1');
  const badge = document.createElement('k3-chip');
  badge.setAttribute('data-product-badge', 'k3ux');
  badge.setAttribute('variant', 'suggestion');
  badge.setAttribute('data-i18n', 'doc.badge.requiresK3ux');
  badge.textContent = 'Requires k3ux';
  badge.classList.add('doc-product-badge');
  if (h1?.nextSibling) h1.parentElement?.insertBefore(badge, h1.nextSibling);
  else head.append(badge);
}

function wireProductSwitch(): void {
  /* Product switch removed — unified catalog. */
}

/** Fill `#doc-search` suggestions — both packs, with k3ui/k3ux chips + auto switch. */
async function updateDocSearchSuggestions(query: string): Promise<void> {
  const search = document.getElementById('doc-search') as
    | (HTMLElement & {
        openSuggestions?: () => void;
        closeSuggestions?: () => void;
      })
    | null;
  if (!search) return;

  const clearSuggestions = (): void => {
    search.querySelectorAll('[slot="suggestions"]').forEach((n) => n.remove());
    search.closeSuggestions?.();
  };

  const q = query.trim();
  if (!q) {
    clearSuggestions();
    return;
  }

  await registry.registerAll(['k3-list', 'k3-list-item', 'k3-chip']);
  const hits = catalogSearchHits(t, q, 12, 'all');
  if (!hits.length) {
    clearSuggestions();
    return;
  }

  let host = document.getElementById('doc-search-suggestions');
  if (!host) {
    host = document.createElement('div');
    host.id = 'doc-search-suggestions';
    host.slot = 'suggestions';
    host.className = 'k3-scroll doc-search-suggestions';
    host.style.setProperty(
      '--k3-scroll-track-inset',
      'var(--k3-sys-shape-corner-large, 1rem)',
    );
    search.append(host);
  }

  const list = document.createElement('k3-list');
  list.setAttribute('variant', 'segmented');
  list.setAttribute('emphasized', '');
  list.setAttribute('selection', 'single');
  list.setAttribute('hide-selection-indicator', '');

  for (const c of hits) {
    const pack = catalogEntryProduct(c);
    const item = document.createElement('k3-list-item');
    item.setAttribute('interactive', '');
    item.setAttribute('emphasized', '');
    item.setAttribute('lines', 'two');
    item.setAttribute('value', c.id);
    item.setAttribute('data-nav', c.id);
    item.setAttribute('data-product', pack);

    const iconName = iconForComponent(c.id, c.category) || 'widgets';
    const icon = document.createElement('span');
    icon.slot = 'leading';
    icon.className = 'ms notranslate';
    icon.setAttribute('translate', 'no');
    icon.setAttribute('lang', 'zxx');
    icon.setAttribute('data-k3-icon', iconName);
    icon.setAttribute('aria-hidden', 'true');
    item.append(icon);

    const headline = document.createElement('span');
    headline.slot = 'headline';
    headline.textContent = t(c.titleKey);
    item.append(headline);

    const supporting = document.createElement('span');
    supporting.slot = 'supporting';
    supporting.textContent = t(c.blurbKey);
    item.append(supporting);

    const chip = document.createElement('k3-chip');
    chip.slot = 'trailing';
    chip.setAttribute('variant', 'suggestion');
    if (pack === 'k3ux') chip.setAttribute('selected', '');
    chip.setAttribute('data-product-chip', pack);
    chip.classList.add('doc-search-product-chip');
    chip.textContent = pack === 'k3ux' ? 'k3ux' : 'k3ui';
    chip.setAttribute('aria-label', pack === 'k3ux' ? 'K3ux' : 'K3ui');
    chip.style.pointerEvents = 'none';
    item.append(chip);

    item.addEventListener('k3-click', () => {
      clearSuggestions();
      const input = search as HTMLElement & { value?: string };
      if (input) input.value = '';
      if (pack === 'k3ux') void ensureK3ux();
      location.hash = `#/${c.id}`;
    });

    list.append(item);
  }

  host.replaceChildren(list);
  search.openSuggestions?.();
}

/** Shell FAB menu — open GitHub repo / profile in a new tab. */
function wireShellGithubMenu(): void {
  const menu = document.getElementById('shell-github-menu');
  if (!menu) return;
  menu.querySelectorAll<HTMLElement>('k3-fab-menu-item[data-href]').forEach((item) => {
    item.addEventListener('k3-click', () => {
      const href = item.getAttribute('data-href');
      if (!href) return;
      window.open(href, '_blank', 'noopener,noreferrer');
      const closer = menu as HTMLElement & { hide?: (source?: string) => void; open?: boolean };
      if (typeof closer.hide === 'function') void closer.hide('user');
      else closer.open = false;
    });
  });
}

/** Doc assistant (local free by default) — floating orb + side sheet. */
function wireDocAssistant(): void {
  void import('./assistant/ui.js').then(({ mountAssistantUi }) => {
    mountAssistantUi({
      t: (key, fallback) => {
        const v = t(key);
        return v === key && fallback ? fallback : v;
      },
      ensureK3ux,
      registerTags: registerPresentK3Tags,
    });
  });
}

/**
 * Warm every component in the background so later pages open instantly —
 * but never on top of what the visitor is doing.
 *
 * Each definition upgrades every instance across all stamped doc pages (one
 * long task, 100–250 ms with ~13k nodes). Fired right on the first click it
 * landed in the middle of confetti / firework demos, and on a CDN every chunk
 * also waits a network round trip, so the window grew to several seconds —
 * the "smooth on localhost, janky on Vercel" effect. Now it:
 *  - starts only after the first intent (as before) and never with Save-Data;
 *  - waits WARM_QUIET_MS without any input, any new input pauses it again;
 *  - skips animation-heavy pages (k3ux demos, carousels, charts…) and hidden tabs;
 *  - defines one component per idle callback.
 */
const WARM_QUIET_MS = 2500;
const WARM_HEAVY_PAGES = new Set(['carousel', 'coverflow', 'loading', 'progress', 'gestures']);

function isAnimationHeavyPage(pageId: string): boolean {
  return K3UX_PAGES.has(pageId) || WARM_HEAVY_PAGES.has(pageId);
}

function warmCatalogOnIntent(): void {
  const events = ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'] as const;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const queue = COMPONENT_CATALOG.map(({ tag }) => tag);
  let started = false;
  let lastInput = 0;
  let timer = 0;

  const idle = (cb: () => void): void => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => cb(), { timeout: 4000 });
    } else {
      window.setTimeout(cb, 200);
    }
  };

  const stop = (): void => {
    window.clearTimeout(timer);
    for (const type of events) window.removeEventListener(type, onInput, true);
  };

  const step = async (): Promise<void> => {
    const quietFor = performance.now() - lastInput;
    if (
      quietFor < WARM_QUIET_MS ||
      document.hidden ||
      isAnimationHeavyPage(articlePageId(currentPageId()))
    ) {
      window.clearTimeout(timer);
      timer = window.setTimeout(schedule, Math.max(500, WARM_QUIET_MS - quietFor));
      return;
    }
    const tag = queue.shift();
    if (!tag) {
      stop();
      return;
    }
    if (!customElements.get(tag)) await registry.register(tag);
    schedule();
  };

  const schedule = (): void => idle(() => void step());

  function onInput(): void {
    lastInput = performance.now();
    if (started) return;
    started = true;
    if (conn?.saveData) {
      stop();
      return;
    }
    schedule();
  }

  for (const type of events) window.addEventListener(type, onInput, { capture: true, passive: true });
}

function setDocPageLoading(on: boolean): void {
  const el = document.getElementById('doc-page-loading');
  if (!el) return;
  el.hidden = !on;
  el.classList.toggle('is-on', on);
  el.setAttribute('aria-hidden', on ? 'false' : 'true');
  el.setAttribute('aria-busy', on ? 'true' : 'false');
  /* Single K3ui indicator — SoftBurst light-DOM until CE upgrades, then morph CE. */
  const ce = el.querySelector<HTMLElement>('k3-loading-indicator');
  if (ce) ce.hidden = false;
}

/** Wait two frames so the loading veil paints before heavy work. */
function waitNextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function showPage(id: string): void {
  const articleId = articlePageId(id);
  /*
   * Canonicalize alias / legacy hashes (`#/k3-form-field` → `#/form-field`).
   * Preserve doc sub-tabs (`#/buttons/develop`) when the page supports them.
   */
  const rawHash = location.hash.replace(/^#\/?/, '').split('?')[0] || 'home';
  const route = parseDocRoute(rawHash === '' ? 'home' : rawHash);
  const tab = route.pageId === articleId ? route.tab : null;
  const next = articleId === 'home' ? '#/home' : docRouteHash(articleId, tab);
  if (location.hash !== next) history.replaceState(null, '', next);
  const pages = document.querySelectorAll<HTMLElement>('.comp-page');
  let found = false;
  pages.forEach((page) => {
    const match =
      page.dataset.page === articleId || (articleId === 'home' && page.dataset.page === 'home');
    page.hidden = !match;
    page.classList.toggle('is-active', match);
    if (match) found = true;
  });
  if (!found) {
    const home = document.getElementById('page-home');
    if (home) {
      home.hidden = false;
      home.classList.add('is-active');
    }
  }
  const resolvedId = articleId === 'home' || !found ? 'home' : articleId;
  /* Live banner demo — destroy when leaving the Banner doc page. */
  if (resolvedId !== 'banner') void destroyPlaygroundLiveBanner();
  /* Buttons M3 shell — release scoped hero / demo themes when leaving. */
  if (resolvedId !== 'buttons') releaseButtonsDocShell();
  if (resolvedId !== 'buttons-grid') releaseButtonsGridDocShell();
  if (resolvedId !== 'buttons-group') releaseButtonsGroupDocShell();
  if (resolvedId !== 'navigation-drawer') releaseNavigationDrawerDocShell();
  if (resolvedId !== 'toolbar') releaseToolbarDocShell();
  /* Generic M3 shell (every other component / utility / animation / style page). */
  if (currentAutoDocPage() && resolvedId !== currentAutoDocPage()) releaseAutoDocShell();
  /* A11y showcase — restore document reduce-motion + release local theme target. */
  if (resolvedId !== 'a11y') restoreA11yShowcase();
  /* Demo snow only on Snow page; shell snow is suppressed there (settings switch ignored). */
  if (resolvedId !== 'snow') pauseDemoSnow();
  void applyShellSnow(resolvedId);
  /* Demo sparkle only on Sparkle mouse page; shell trail suppressed there. */
  if (resolvedId !== 'sparkle-mouse') pauseDemoSparkle();
  void applyShellSparkle(resolvedId);
  /* Demo firework only on Firework page — its overlay lives on <body>, so it
     kept simulating + painting full-screen canvases on every other page. */
  syncDemoFireworkForPage(resolvedId);
  /* Home hero shape morph: park its rAF loop while home is hidden. */
  void import('./hero-morph/mount.js').then((m) =>
    m.setHomeHeroMorphActive(resolvedId === 'home'),
  );
  /* Flat surface pages — no mesh ambient (pairs with opaque appbar + sticky shelf). */
  const ambient = document.getElementById('home-ambient');
  if (ambient) ambient.hidden = true;
  /* Solar orbits layer is home-only (fixed, outside shell-scroll). */
  void import('./home-orbits/mount.js').then((m) =>
    m.setHomeOrbitsLayerVisible(resolvedId === 'home'),
  );
  buildPrimaryNav();
  /* Rebuild menu contents (closed) — rail click opens via buildNavMenu({ open: true }) */
  buildNavMenu();
  syncDocNav(resolvedId);
  syncPageProductBadge(resolvedId);
  if (resolvedId === 'buttons') syncButtonsDocFromHash();
  if (resolvedId === 'buttons-grid') syncButtonsGridDocFromHash();
  if (resolvedId === 'buttons-group') syncButtonsGroupDocFromHash();
  if (isAutoDocM3Page(resolvedId)) syncAutoDocFromHash();
  const scroll = document.querySelector('.shell-scroll');
  if (scroll) scroll.scrollTop = 0;
  else window.scrollTo(0, 0);
}

/**
 * Switch page under the loading veil.
 * Duration tracks real `ensure` work, with a short floor so a warm cache
 * still shows the k3-loading-indicator (otherwise it vanishes in 1 frame).
 * HTML starts with `.is-on` so F5 / cold boot also show the veil before modules finish.
 */
async function navigateDocPage(
  pageId: string,
  ensure: (id: string) => Promise<void>,
): Promise<void> {
  setDocPageLoading(true);
  await waitNextPaint();
  const started = performance.now();
  try {
    showPage(pageId);
    await ensure(pageId);
  } finally {
    const minVisibleMs = 320;
    const elapsed = performance.now() - started;
    if (elapsed < minVisibleMs) {
      await new Promise<void>((r) => {
        window.setTimeout(r, minVisibleMs - elapsed);
      });
    }
    setDocPageLoading(false);
  }
}

function syncDocNav(pageId: string): void {
  type DocNavEl = HTMLElement & {
    previousHref: string;
    previousTitle: string;
    nextHref: string;
    nextTitle: string;
  };
  const docNav = document.getElementById('doc-nav') as DocNavEl | null;
  if (!docNav) return;

  if (pageId === 'home') {
    docNav.previousHref = '';
    docNav.previousTitle = '';
    docNav.nextHref = '#/quick-start';
    docNav.nextTitle = t('doc.quick-start.title');
    return;
  }

  if (pageId === 'sponsors') {
    docNav.previousHref = '#/';
    docNav.previousTitle = t('doc.catalog.title');
    docNav.nextHref = '#/quick-start';
    docNav.nextTitle = t('doc.quick-start.title');
    return;
  }

  if (pageId === COMPONENTS_OVERVIEW_PAGE.id) {
    docNav.previousHref = '#/home';
    docNav.previousTitle = t('playground.rail.home');
    const firstGroup = COMPONENT_MENU_GROUPS.find(
      (g) => componentsInCategory(g.category).length > 0,
    );
    const first = firstGroup
      ? componentsInCategory(firstGroup.category)[0]
      : orderedComponents()[0];
    docNav.nextHref = first ? `#/${first.id}` : '';
    docNav.nextTitle = first ? t(first.titleKey) : '';
    return;
  }

  if (pageId === 'pack') {
    docNav.previousHref = '#/quick-start';
    docNav.previousTitle = t('doc.quick-start.title');
    docNav.nextHref = `#/${COMPONENTS_OVERVIEW_PAGE.id}`;
    docNav.nextTitle = t(COMPONENTS_OVERVIEW_PAGE.labelKey);
    return;
  }

  if (pageId === 'quick-start') {
    docNav.previousHref = '#/';
    docNav.previousTitle = t('doc.catalog.title');
    docNav.nextHref = '#/pack';
    docNav.nextTitle = t('doc.nav.pack');
    return;
  }

  const { prev, next } = neighborComponents(pageId);
  docNav.previousHref = prev ? `#/${prev.id}` : `#/${COMPONENTS_OVERVIEW_PAGE.id}`;
  docNav.previousTitle = prev
    ? t(prev.titleKey)
    : t(COMPONENTS_OVERVIEW_PAGE.labelKey);
  docNav.nextHref = next ? `#/${next.id}` : `#/${COMPONENTS_OVERVIEW_PAGE.id}`;
  docNav.nextTitle = next
    ? t(next.titleKey)
    : t(COMPONENTS_OVERVIEW_PAGE.labelKey);
}

async function fillShapes(): Promise<void> {
  const grid = document.getElementById('shape-grid');
  if (!grid || grid.childElementCount) return;
  const { MATERIAL_SHAPE_NAMES, MATERIAL_SHAPE_SVG } = await import('../src/shapes/index.js');
  grid.innerHTML = MATERIAL_SHAPE_NAMES.map(
    (name) => `<div class="shape-cell" title="${name}">
      <svg viewBox="0 0 1 1" aria-hidden="true"><path fill="currentColor" d="${MATERIAL_SHAPE_SVG[name]}"/></svg>
      <span>${name}</span>
    </div>`,
  ).join('');
}

/**
 * Soft Material mesh wall behind the whole doc shell (Quick Link–style blobs
 * tinted with --k3-sys-color-* so light / dark / AMOLED seeds stay coherent).
 */
async function mountHomeAmbient(): Promise<void> {
  const host = document.getElementById('home-ambient');
  if (!host || host.childElementCount) return;
  const slots = ['a', 'b', 'c', 'd'] as const;
  host.replaceChildren(
    ...slots.map((slot) => {
      const blob = document.createElement('i');
      blob.className = `home-ambient__blob home-ambient__blob--${slot}`;
      blob.setAttribute('aria-hidden', 'true');
      return blob;
    }),
  );
  /* Kept mounted for tests / future toggle — pages use flat surface only. */
  host.hidden = true;
}

/** Schedule work after first paint (idle when available). */
function afterFirstPaint(task: () => void): void {
  const run = () => {
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => task(), { timeout: 1500 });
    } else {
      setTimeout(task, 0);
    }
  };
  requestAnimationFrame(() => requestAnimationFrame(run));
}

/** Feedback → Lazy loading: simulated latency, one failure then Retry, Replay. */
let lazyReplayWired = false;
function wireLazyDemos(): void {
  const page = document.getElementById('page-lazy');
  if (!page) return;
  type LazyDemo = HTMLElement & { loader: (() => Promise<unknown>) | null; load(): Promise<void> };
  const arm = (el: LazyDemo): void => {
    const latency = Number(el.dataset.latency ?? 1200);
    let failOnce = el.dataset.fail === '1';
    el.loader = () =>
      new Promise<void>((resolve, reject) => {
        window.setTimeout(() => {
          if (!failOnce) return resolve();
          failOnce = false;
          reject(new Error('Simulated network error'));
        }, latency);
      });
    void customElements.whenDefined('k3-lazy').then(() => el.load());
  };
  const replay = (): void => {
    page.querySelectorAll<LazyDemo>('k3-lazy.lazy-demo').forEach((el) => {
      const fresh = el.cloneNode(true) as LazyDemo;
      /* A clone copies the reflected state — start over from idle */
      fresh.removeAttribute('state');
      fresh.removeAttribute('aria-busy');
      el.replaceWith(fresh);
      arm(fresh);
    });
  };
  if (!lazyReplayWired) {
    lazyReplayWired = true;
    document.getElementById('btn-lazy-replay')?.addEventListener('click', replay);
  }
  replay();
}

type CubicBezier = readonly [number, number, number, number];

/** SVG viewBox for motion curves — must match markup `viewBox="0 -80 100 190"`. */
const MOTION_VB = { x: 0, y: -80, w: 100, h: 190 } as const;

type MotionBead = {
  card: HTMLElement;
  bead: HTMLElement;
  bezier: CubicBezier;
  durationMs: number;
  epoch: number;
};

function parseCubicBezier(value: string): CubicBezier | null {
  const m = /cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/i.exec(
    value,
  );
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
}

/** Point on CSS cubic-bezier(x1,y1,x2,y2) in SVG plot space (y up → flipped). */
function cubicBezierPoint(
  t: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): { x: number; y: number } {
  const u = 1 - t;
  const x = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
  const y = 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
  return { x: x * 100, y: (1 - y) * 100 };
}

/** Sample CSS cubic-bezier as an SVG path (viewBox allows overshoot above y=0). */
function cubicBezierPath(x1: number, y1: number, x2: number, y2: number): string {
  const steps = 48;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const { x, y } = cubicBezierPoint(i / steps, x1, y1, x2, y2);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return pts.join(' ');
}

function formatMotionDuration(cssValue: string): string {
  const s = cssValue.trim();
  if (!s) return '';
  if (s.endsWith('ms')) {
    const n = Number.parseFloat(s);
    return Number.isFinite(n) ? `${Math.round(n)} ms` : s;
  }
  if (s.endsWith('s')) {
    const n = Number.parseFloat(s) * 1000;
    return Number.isFinite(n) ? `${Math.round(n)} ms` : s;
  }
  return s;
}

function parseDurationMs(cssValue: string): number {
  const s = cssValue.trim();
  if (s.endsWith('ms')) return Number.parseFloat(s) || 500;
  if (s.endsWith('s')) return (Number.parseFloat(s) || 0.5) * 1000;
  return 500;
}

function motionPlaygroundReduced(): boolean {
  return (
    document.documentElement.hasAttribute('data-k3-reduce-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Styles → Motion — HTML bead travels the cubic-bezier curve; click replays. */
let motionPlaygroundWired = false;
let motionBeads: MotionBead[] = [];
let motionRaf = 0;

function placeMotionBead(bead: MotionBead, t: number): void {
  const { x, y } = cubicBezierPoint(t, ...bead.bezier);
  /* Map viewBox units → % of the plot box (SVG is stretched with preserveAspectRatio=none). */
  const left = ((x - MOTION_VB.x) / MOTION_VB.w) * 100;
  const top = ((y - MOTION_VB.y) / MOTION_VB.h) * 100;
  bead.bead.style.left = `${left}%`;
  bead.bead.style.top = `${top}%`;
}

function tickMotionPlayground(now: number): void {
  if (motionPlaygroundReduced()) {
    for (const bead of motionBeads) placeMotionBead(bead, 1);
    motionRaf = 0;
    return;
  }
  for (const bead of motionBeads) {
    const cycle = Math.max(bead.durationMs, 1) * 2;
    let elapsed = (now - bead.epoch) % cycle;
    if (elapsed < 0) elapsed += cycle;
    let t = elapsed / bead.durationMs;
    if (t > 1) t = 2 - t; /* alternate */
    placeMotionBead(bead, t);
  }
  motionRaf = requestAnimationFrame(tickMotionPlayground);
}

function ensureMotionPlaygroundRaf(): void {
  if (!motionRaf && motionBeads.length && !motionPlaygroundReduced()) {
    motionRaf = requestAnimationFrame(tickMotionPlayground);
  }
}

function syncMotionPlaygroundCards(): void {
  const root = document.getElementById('motion-playground');
  if (!root) return;
  const probe = document.createElement('div');
  document.body.appendChild(probe);
  const next: MotionBead[] = [];
  const now = performance.now();
  for (const card of root.querySelectorAll<HTMLElement>('.motion-card')) {
    const durVar = card.dataset.durationVar;
    const easeVar = card.dataset.easingVar;
    const beadEl = card.querySelector<HTMLElement>('.motion-card__bead');
    const path = card.querySelector<SVGPathElement>('.motion-card__curve-path');
    if (!beadEl || !path) continue;

    let durationMs = 500;
    if (durVar) {
      probe.style.transitionDuration = `var(${durVar})`;
      const raw = getComputedStyle(probe).transitionDuration;
      const label = card.querySelector<HTMLElement>('[data-motion-ms]');
      if (label) label.textContent = formatMotionDuration(raw);
      durationMs = parseDurationMs(raw);
    }

    let bezier: CubicBezier = [0, 0, 1, 1];
    if (easeVar) {
      probe.style.transitionTimingFunction = `var(${easeVar})`;
      bezier =
        parseCubicBezier(getComputedStyle(probe).transitionTimingFunction) ?? bezier;
    }
    path.setAttribute('d', cubicBezierPath(...bezier));

    const prev = motionBeads.find((b) => b.card === card);
    next.push({
      card,
      bead: beadEl,
      bezier,
      durationMs,
      epoch: prev?.epoch ?? now,
    });
  }
  probe.remove();
  motionBeads = next;
  if (motionPlaygroundReduced()) {
    for (const bead of motionBeads) placeMotionBead(bead, 1);
    if (motionRaf) {
      cancelAnimationFrame(motionRaf);
      motionRaf = 0;
    }
    return;
  }
  ensureMotionPlaygroundRaf();
}

function wireMotionPlayground(): void {
  const root = document.getElementById('motion-playground');
  if (!root) return;
  syncMotionPlaygroundCards();
  if (motionPlaygroundWired) return;
  motionPlaygroundWired = true;

  root.addEventListener('click', (e) => {
    const card = (e.target as Element | null)?.closest?.('.motion-card') as HTMLElement | null;
    if (!card || !root.contains(card)) return;
    const bead = motionBeads.find((b) => b.card === card);
    if (!bead) return;
    bead.epoch = performance.now();
    placeMotionBead(bead, 0);
    ensureMotionPlaygroundRaf();
  });

  document.addEventListener('k3-theme-change', () => syncMotionPlaygroundCards());
  window
    .matchMedia('(prefers-reduced-motion: reduce)')
    .addEventListener('change', () => syncMotionPlaygroundCards());
}

const TYPE_EMPHASIZED = new Set<string>(TYPE_EMPHASIZED_ROLES);

/** Read typescale CSS vars for a role (and optional emphasized weight). */
function readTypeScaleAttrs(
  role: string,
  emphasized: boolean,
): { size: string; lineHeight: string; weight: string; tracking: string } {
  const root = getComputedStyle(document.documentElement);
  const v = (suffix: string) =>
    root.getPropertyValue(`--k3-sys-typescale-${role}-${suffix}`).trim() || '—';
  return {
    size: v('size'),
    lineHeight: v('line-height'),
    weight: emphasized ? v('emphasized-weight') : v('weight'),
    tracking: v('tracking'),
  };
}

function buildTypeVariant(role: string, emphasized: boolean): HTMLElement {
  const cls = emphasized ? `k3-${role}-emphasized` : `k3-${role}`;
  const attrs = readTypeScaleAttrs(role, emphasized);
  const variant = document.createElement('div');
  variant.className = 'type-variant';

  const label = document.createElement('code');
  label.className = 'type-variant__label';
  label.textContent = `.${cls}`;

  const sample = document.createElement('p');
  sample.className = `type-variant__sample ${cls}`;
  sample.setAttribute(
    'data-i18n',
    emphasized ? 'doc.typography.sample.emphasized' : 'doc.typography.sample.default',
  );
  sample.textContent = emphasized
    ? t('doc.typography.sample.emphasized')
    : t('doc.typography.sample.default');

  const list = document.createElement('ul');
  list.className = 'type-variant__attrs';
  list.setAttribute('aria-label', t('doc.typography.attrs'));
  for (const [key, value] of [
    ['size', attrs.size],
    ['line-height', attrs.lineHeight],
    ['weight', attrs.weight],
    ['tracking', attrs.tracking],
  ] as const) {
    const li = document.createElement('li');
    li.className = 'type-variant__attr';
    const k = document.createElement('span');
    k.className = 'type-variant__attr-key';
    k.textContent = key;
    li.append(k, document.createTextNode(` ${value}`));
    list.append(li);
  }

  variant.append(label, sample, list);
  return variant;
}

/** Styles → Typography — live type scale (roles × default/emphasized). */
function mountTypographyPlayground(): void {
  const root = document.getElementById('typography-playground');
  if (!root || root.dataset.mounted === '1') return;
  root.dataset.mounted = '1';
  root.replaceChildren();

  for (const family of TYPE_FAMILIES) {
    const section = document.createElement('section');
    section.className = 'type-family';
    section.setAttribute('aria-labelledby', `type-family-${family.id}`);

    const title = document.createElement('h3');
    title.id = `type-family-${family.id}`;
    title.className = 'type-family__title';
    title.setAttribute('data-i18n', `doc.typography.family.${family.id}`);
    title.textContent = t(`doc.typography.family.${family.id}`);
    section.append(title);

    const frame = document.createElement('div');
    frame.className = 'type-family__roles stack gap-md';

    for (const role of family.roles) {
      const card = document.createElement('article');
      card.className = 'type-role';
      card.dataset.role = role;

      const head = document.createElement('div');
      head.className = 'type-role__head';
      const name = document.createElement('span');
      name.className = 'type-role__name';
      name.setAttribute('data-i18n', `doc.typography.role.${role}`);
      name.textContent = t(`doc.typography.role.${role}`);
      head.append(name);
      card.append(head);

      const variants = document.createElement('div');
      variants.className = 'type-role__variants k3-layout-grid k3-demo-cols-2';
      variants.append(buildTypeVariant(role, false));
      if (TYPE_EMPHASIZED.has(role)) {
        variants.append(buildTypeVariant(role, true));
      } else {
        const empty = document.createElement('div');
        empty.className = 'type-variant type-variant--empty';
        empty.setAttribute('data-i18n', 'doc.typography.emphasized.none');
        empty.textContent = t('doc.typography.emphasized.none');
        variants.append(empty);
      }
      card.append(variants);
      frame.append(card);
    }

    section.append(frame);
    root.append(section);
  }
}

/** Styles → Grid — live column strip + status chips. */
function syncGridPlayground(): void {
  const root = document.getElementById('page-grid');
  if (!root || root.hidden) return;

  const cs = getComputedStyle(document.documentElement);
  const cols = Number(cs.getPropertyValue('--k3-layout-columns').trim() || '4') || 4;
  const main = document.getElementById('doc-main');
  const containerActive = main?.classList.contains('k3-container') ?? true;
  const w = window.innerWidth;
  const bp = w >= 1440 ? 'xl' : w >= 1240 ? 'lg' : w >= 905 ? 'md' : w >= 600 ? 'sm' : 'xs';

  const elCols = document.getElementById('grid-live-columns');
  const elGutter = document.getElementById('grid-live-gutter');
  const elBp = document.getElementById('grid-live-bp');
  const elContainer = document.getElementById('grid-live-container');
  if (elCols) elCols.textContent = String(cols);
  if (elGutter) elGutter.textContent = '8dp';
  if (elBp) elBp.textContent = bp;
  if (elContainer) {
    elContainer.textContent =
      w < 905 ? 'N/A' : containerActive ? 'ON' : 'OFF';
  }

  const row = document.getElementById('grid-demo-columns-row');
  if (row && Number(row.dataset.cols ?? '0') !== cols) {
    row.dataset.cols = String(cols);
    row.replaceChildren();
    for (let i = 1; i <= cols; i++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell k3-col-span-1';
      cell.textContent = String(i);
      row.append(cell);
    }
  }
}

let gridPlaygroundWired = false;

function wireGridPlayground(): void {
  syncGridPlayground();
  if (gridPlaygroundWired) return;
  gridPlaygroundWired = true;
  window.addEventListener('resize', () => syncGridPlayground(), { passive: true });
  document.addEventListener('k3-theme-change', () => syncGridPlayground());
  /* Container toggle lives in settings — reuse store changes via class MutationObserver */
  const main = document.getElementById('doc-main');
  if (main) {
    new MutationObserver(() => syncGridPlayground()).observe(main, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }
}

let typographyPlaygroundWired = false;

function wireTypographyPlayground(): void {
  mountTypographyPlayground();
  if (typographyPlaygroundWired) return;
  typographyPlaygroundWired = true;
  /* Remount on locale so samples + labels refresh (attrs stay token-driven). */
  document.addEventListener('k3-locale-change', () => {
    const root = document.getElementById('typography-playground');
    if (!root) return;
    root.dataset.mounted = '0';
    mountTypographyPlayground();
  });
}

/** Styles token pages — `<k3-table>` Specs (Token / Value / Notes). */
async function fillStyleTokenDemos(): Promise<void> {
  const { mountTableIn } = await loadDocTables();
  const spacing = document.getElementById('spacing-scale');
  if (spacing && !spacing.querySelector('k3-table')) {
    mountTableIn(spacing, {
      id: 'specs',
      title: 'Specs',
      columns: 'Token, Value, Notes',
      rows: SPACING_TOKENS.map((s) => [s.token, `${s.dp} dp`, s.css]),
    });
  }

  const elev = document.getElementById('elevation-scale');
  if (elev && !elev.querySelector('k3-table')) {
    mountTableIn(elev, {
      id: 'specs',
      title: 'Specs',
      columns: 'Token, Value, Notes',
      rows: ELEVATION_TOKENS.map((e) => [
        `level${e.level}`,
        e.css,
        `box-shadow · .k3-elevation-${e.level}`,
      ]),
    });
  }

  const icons = document.getElementById('icons-scale');
  if (icons && !icons.querySelector('k3-table')) {
    mountTableIn(icons, {
      id: 'specs',
      title: 'Specs',
      columns: 'Token, Value, Notes',
      rows: [
        ...ICON_SIZE_TOKENS.map((s) => [
          s.name,
          `${s.dp} dp · opsz ${s.opsz}`,
          `${s.css} · .k3-icon--${s.name === 'extra-large' ? 'xl' : s.name}`,
        ]),
        ['font-family', 'Material Symbols Rounded', '--k3-sys-icon-font-family'],
        ['FILL / wght / GRAD / opsz', '0 · 400 · 0 · 24', 'font-variation-settings axes'],
        ['markup', 'data-k3-icon + notranslate', 'see Resources → Material Symbols'],
      ],
    });
  }

  const grid = document.getElementById('grid-scale');
  if (grid && !grid.querySelector('k3-table')) {
    mountTableIn(grid, {
      id: 'specs',
      title: 'Specs',
      columns: 'Token, Value, Notes',
      rows: [
        ['--k3-layout-columns', '4 · 8 · 12', 'breakpoint tracks'],
        ['--k3-layout-gutter', 'space100 · 8dp', '.k3-layout-grid gap'],
        ['--k3-layout-full-gap', '20dp', 'edge inset'],
        ['--k3-layout-body-max', 'none → 840 → fluid → 1280', '.k3-container'],
        ['.k3-layout-grid', 'display: grid', 'column tracks + gutter'],
        ['.k3-container / .k3-container-none', 'body max vs full-bleed', '≥905 only'],
        ['.k3-col-span-1…12', 'grid-column: span N', 'uneven packs'],
        ['.k3-col-start-1…12', 'grid-column-start: N', 'absolute offsets'],
        ['.k3-col-full', '1 / -1', 'full row'],
        ['.k3-demo-cols-2|3|4', 'equal share of columns', 'demo frames'],
        ['.k3-layout-grid-overlay', 'viz tracks', 'Settings → Grid'],
      ],
    });
  }

  wireMotionPlayground();
  wireMotionDemos();
  wireTypographyPlayground();
  wireGridPlayground();

  const motion = document.getElementById('motion-scale');
  if (motion && !motion.querySelector('k3-table')) {
    mountTableIn(motion, {
      id: 'specs',
      title: 'Specs',
      columns: 'Token, Value, Notes',
      rows: MOTION_DURATION_TOKENS.map((name) => [
        `duration-${name}`,
        `var(--k3-sys-motion-duration-${name})`,
        '',
      ]),
    });
  }

  const corners = document.getElementById('shape-corners');
  if (corners && !corners.querySelector('k3-table')) {
    mountTableIn(corners, {
      id: 'specs',
      title: 'Specs',
      columns: 'Token, Value, Notes',
      rows: [
        ...SHAPE_CORNER_TOKENS.map((c) => [
          c.name,
          c.dp == null ? 'full' : `${c.dp} dp`,
          c.css,
        ]),
        ['catalog', '35 unit SVG paths', ''],
        ['morph', 'feature-matched', ''],
      ],
    });
  }

  const type = document.getElementById('type-scale');
  if (type && !type.querySelector('k3-table')) {
    const rows: string[][] = [];
    for (const role of TYPE_ROLES) {
      rows.push([
        role,
        `.k3-${role}`,
        `size · line-height · weight · tracking`,
      ]);
      if (TYPE_EMPHASIZED.has(role)) {
        rows.push([
          `${role} · emphasized`,
          `.k3-${role}-emphasized`,
          `var(--k3-sys-typescale-${role}-emphasized-weight)`,
        ]);
      }
    }
    mountTableIn(type, {
      id: 'specs',
      title: 'Specs',
      columns: 'Token, Value, Notes',
      rows,
    });
  }
}

function rebuildGridOverlay(): void {
  const overlay = document.getElementById('grid-overlay');
  const main = document.getElementById('doc-main');
  if (!overlay) return;
  const containerOn = main?.classList.contains('k3-container') ?? true;
  const root = getComputedStyle(document.documentElement);
  const cols = Number(root.getPropertyValue('--k3-layout-columns').trim() || '12');
  overlay.innerHTML = Array.from({ length: cols }, () => '<span></span>').join('');
  overlay.dataset.container = containerOn ? 'on' : 'off';
  /* Keep column count in sync with breakpoint (margin-inline is CSS-only) */
  overlay.style.setProperty('--k3-layout-columns', String(cols));
}

function setDocumentDir(dir: 'ltr' | 'rtl'): void {
  document.documentElement.dir = dir;
  document.body.dir = dir;
  docStore.set(DocKeys.uiDir, dir);
  syncDirControl();
}

/**
 * <k3-theme> applies its own attributes when it upgrades: give it the saved
 * settings first, so it never overrides the theme init() just applied
 * (that override made the colours flip at load for customised themes).
 */
function syncThemeElement(seed: string): void {
  const theme = document.getElementById('theme');
  if (!theme) return;
  theme.setAttribute('primary-seed', seed);
  theme.setAttribute('color-mode', themeMode);
  theme.setAttribute('color-variant', colorVariant);
  theme.setAttribute('contrast', contrastLevel);
  theme.setAttribute('motion', motionScheme);
  theme.setAttribute('spec-version', colorSpec);
  theme.toggleAttribute('amoled', amoledOn);
  if (colorVariant === 'cmf' && secondarySeed) {
    theme.setAttribute('secondary-seed', secondarySeed);
  } else {
    theme.removeAttribute('secondary-seed');
  }
}

/**
 * Remember the CSS variables the theme API just wrote (and the resolved mode):
 * the pre-paint script in <head> replays them on the next load, so returning
 * visitors with a customised theme get their colours from the first frame.
 */
function cacheAppliedTheme(): void {
  try {
    const root = document.documentElement;
    const vars: Record<string, string> = {};
    for (let i = 0; i < root.style.length; i++) {
      const name = root.style[i]!;
      if (name.startsWith('--k3-')) vars[name] = root.style.getPropertyValue(name);
    }
    localStorage.setItem(
      THEME_CACHE_KEY,
      JSON.stringify({
        settings: JSON.stringify(THEME_STORE_KEYS.map((k) => localStorage.getItem(THEME_STORE_PREFIX + k))),
        mode: root.dataset.k3ColorMode ?? '',
        scheme: root.style.colorScheme,
        vars,
      }),
    );
  } catch {
    /* storage unavailable (private mode / quota) — next load just skips the cache */
  }
}

function applyThemePersist(): void {
  colorVariant = coerceVariantForSpec(colorVariant, colorSpec);
  const seed = seeds[seedIdx] ?? seeds[0]!;
  docStore.set(DocKeys.themeSeed, seed);
  docStore.set(DocKeys.themeSecondarySeed, secondarySeed);
  docStore.set(DocKeys.themeSeedIdx, seedIdx);
  docStore.set(DocKeys.themeMode, themeMode);
  docStore.set(DocKeys.themeVariant, colorVariant);
  docStore.set(DocKeys.themeContrast, contrastLevel);
  docStore.set(DocKeys.themeAmoled, amoledOn);
  docStore.set(DocKeys.themeMotion, motionScheme);
  docStore.set(DocKeys.themeSpec, colorSpec);
  const theme = document.getElementById('theme') as HTMLElement & {
    primarySeed: string;
    secondarySeed?: string;
    colorMode: string;
    colorVariant?: string;
    contrast?: ContrastLevel;
    motion?: MotionScheme;
  } | null;
  if (theme) {
    /* Attribute forces Lit update even when property was already equal */
    theme.setAttribute('primary-seed', seed);
    theme.primarySeed = seed;
    theme.colorMode = themeMode;
    if ('colorVariant' in theme) theme.colorVariant = colorVariant;
    if ('contrast' in theme) theme.contrast = contrastLevel;
    if ('motion' in theme) theme.motion = motionScheme;
    if ('specVersion' in theme) (theme as unknown as { specVersion: ColorSpecVersion }).specVersion = colorSpec;
    if ('amoled' in theme) (theme as unknown as { amoled: boolean }).amoled = amoledOn;
    else theme.toggleAttribute('amoled', amoledOn);
    if (colorVariant === 'cmf') {
      theme.setAttribute('secondary-seed', secondarySeed);
      if ('secondarySeed' in theme) theme.secondarySeed = secondarySeed;
    } else {
      theme.removeAttribute('secondary-seed');
      if ('secondarySeed' in theme) theme.secondarySeed = '';
    }
  }
  window.K3UI?.theme.apply({
    seed,
    secondarySeed: colorVariant === 'cmf' ? secondarySeed : undefined,
    mode: themeMode,
    motion: motionScheme,
    variant: colorVariant,
    contrast: contrastLevel,
    specVersion: colorSpec,
    amoled: amoledOn,
  });
  refreshColorDocs(seed);
  syncSettingsSheet();
  cacheAppliedTheme();
}

/** Marquee lab — live options playground. */
let marqueeDemosWired = false;
function wireMarqueeDemos(): void {
  type Mq = HTMLElement & {
    direction: string;
    mode: string;
    pauseOnHover: boolean;
    pauseAtItems: boolean;
    itemPause: number;
    gap: number;
    speed: number;
    restart(): void;
    replaceContent(items: ReadonlyArray<string | Node>, options?: { html?: boolean }): void;
    textSize: string | number | null;
    textFont: string | null;
    drag: boolean;
    pauseOnScroll: boolean;
    variant: string;
    html: string | null;
  };
  const marquee = document.getElementById('mq-lab') as Mq | null;
  const stage = document.getElementById('mq-stage');
  if (!marquee || !stage || marqueeDemosWired) return;
  marqueeDemosWired = true;

  const dir = document.getElementById('mq-dir') as (HTMLElement & { value?: string }) | null;
  const continuous = document.getElementById('mq-continuous') as (HTMLElement & { selected?: boolean }) | null;
  const content = document.getElementById('mq-content') as (HTMLElement & { value?: string }) | null;
  const hover = document.getElementById('mq-hover') as (HTMLElement & { selected?: boolean }) | null;
  const pauseItems = document.getElementById('mq-pause-items') as (HTMLElement & { selected?: boolean }) | null;
  const fade = document.getElementById('mq-fade') as (HTMLElement & { selected?: boolean }) | null;
  const bgCustom = document.getElementById('mq-bg-custom') as (HTMLElement & { selected?: boolean }) | null;
  const bgHex = document.getElementById('mq-bg-hex') as (HTMLElement & { value?: string; hidden?: boolean }) | null;
  const fgCustom = document.getElementById('mq-fg-custom') as (HTMLElement & { selected?: boolean }) | null;
  const fgHex = document.getElementById('mq-fg-hex') as (HTMLElement & { value?: string; hidden?: boolean }) | null;
  const textSize = document.getElementById('mq-text-size') as (HTMLElement & { value?: number; hidden?: boolean }) | null;
  const font = document.getElementById('mq-font') as (HTMLElement & { value?: string; hidden?: boolean }) | null;
  const drag = document.getElementById('mq-drag') as (HTMLElement & { selected?: boolean }) | null;
  const pauseScroll = document.getElementById('mq-pause-scroll') as (HTMLElement & { selected?: boolean }) | null;
  const variant = document.getElementById('mq-variant') as (HTMLElement & { value?: string }) | null;
  const badge = document.getElementById('mq-label') as (HTMLElement & { selected?: boolean }) | null;
  const note = document.getElementById('mq-sanitize-note');

  const FONTS: Record<string, string> = {
    theme: '"Google Sans", "Google Sans Text", system-ui, sans-serif',
    system: 'system-ui, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: '"Google Sans Code", ui-monospace, monospace',
  };
  const esc = (text: string): string =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  /* Rich HTML + a deliberately hostile tail — the sanitizer strips it (see the note) */
  const htmlSample = (): string =>
    `<strong>k3ui</strong> · <em>${esc(t('doc.marquee.html.rich'))}</em> · <mark>${esc(t('doc.marquee.html.safe'))}</mark> · ` +
    `<a href="https://github.com/Kam3leoN/k3ui-expressive" target="_blank">GitHub</a> · ` +
    `<img src="javascript:alert(1)" onerror="alert(1)"><script>alert(1)<\/script>` +
    `<a href="javascript:alert(1)" onclick="alert(1)">${esc(t('doc.marquee.html.trap'))}</a>`;

  marquee.addEventListener('k3-sanitize', (e) => {
    if (!note) return;
    const removed = ((e as CustomEvent<{ removed: string[] }>).detail?.removed ?? []).join(', ');
    note.textContent = t('doc.marquee.lab.sanitized', { list: removed });
    note.hidden = false;
  });

  const LOGOS = ['nova', 'orbit', 'pixel', 'lumen', 'vertex', 'quanta'] as const;

  const textNodes = (): HTMLElement[] =>
    ['item1', 'item2', 'item3', 'item4'].map((id) => {
      const span = document.createElement('span');
      span.dataset.i18n = `doc.marquee.text.${id}`;
      span.textContent = t(span.dataset.i18n);
      return span;
    });

  const imageNodes = (): HTMLElement[] =>
    LOGOS.map((name) => {
      const img = document.createElement('img');
      img.src = `/logos/${name}.svg`;
      img.alt = name[0]!.toUpperCase() + name.slice(1);
      img.height = 36;
      img.loading = 'lazy';
      img.decoding = 'async';
      return img;
    });

  const normalizeHex = (raw: string): string | null => {
    const v = raw.trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v)) return v;
    if (/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v)) return `#${v}`;
    return null;
  };

  const apply = (): void => {
    const direction = dir?.value === 'right' ? 'right' : 'left';
    const loop = continuous?.selected !== false;
    const kind = content?.value === 'image' ? 'image' : content?.value === 'html' ? 'html' : 'text';
    const fadeOn = fade?.selected !== false;
    const useBgCustom = !!bgCustom?.selected;
    const useFgCustom = !!fgCustom?.selected;
    marquee.direction = direction;
    marquee.mode = loop ? 'infinite' : 'classic';
    marquee.pauseOnHover = !!hover?.selected;
    marquee.pauseAtItems = !!pauseItems?.selected;
    marquee.itemPause = 1.5;
    marquee.gap = kind === 'image' ? 56 : 48;
    marquee.speed = loop ? 80 : 110;
    marquee.style.setProperty('--k3-marquee-fade', fadeOn ? '8%' : '0%');
    marquee.setAttribute('data-fade', fadeOn ? 'on' : 'off');
    stage.dataset.fade = fadeOn ? 'on' : 'off';
    /* Text version: size / font (26 px by default, like the page sample) */
    const textual = kind !== 'image';
    if (textSize) textSize.hidden = !textual;
    if (font) font.hidden = !textual;
    marquee.textSize = textual ? Number(textSize?.value ?? 26) : null;
    marquee.textFont = textual ? (FONTS[font?.value ?? 'theme'] ?? null) : null;
    marquee.drag = !!drag?.selected;
    marquee.pauseOnScroll = !!pauseScroll?.selected;
    marquee.variant = variant?.value ?? 'plain';
    if (note && kind !== 'html') note.hidden = true;
    if (kind === 'html') {
      marquee.html = null;
      marquee.html = htmlSample();
    } else {
      marquee.html = null;
      marquee.replaceContent(kind === 'image' ? imageNodes() : textNodes());
    }
    marquee.querySelector('[slot="label"]')?.remove();
    if (badge?.selected) {
      const live = document.createElement('span');
      live.slot = 'label';
      live.dataset.i18n = 'doc.marquee.label.live';
      live.textContent = t(live.dataset.i18n);
      marquee.prepend(live);
    }

    /* BG: custom + valid hex → hex; otherwise Material surface-container */
    if (bgHex) bgHex.hidden = !useBgCustom;
    const bgColor = useBgCustom ? normalizeHex(bgHex?.value ?? '') : null;
    if (bgColor) {
      stage.dataset.bg = 'custom';
      stage.style.setProperty('--mq-lab-bg', bgColor);
    } else {
      stage.dataset.bg = 'material';
      stage.style.removeProperty('--mq-lab-bg');
    }

    /* Text: custom only for text content; empty hex → Material on-surface */
    const showFg = kind === 'text' && useFgCustom;
    if (fgCustom) fgCustom.hidden = kind !== 'text';
    if (fgHex) fgHex.hidden = !showFg;
    const fgColor = showFg ? normalizeHex(fgHex?.value ?? '') : null;
    if (fgColor) {
      stage.dataset.fg = 'custom';
      stage.style.setProperty('--mq-lab-fg', fgColor);
    } else {
      stage.dataset.fg = 'material';
      stage.style.removeProperty('--mq-lab-fg');
    }

    marquee.restart();
  };

  dir?.addEventListener('k3-change', apply);
  continuous?.addEventListener('k3-change', apply);
  content?.addEventListener('k3-change', apply);
  hover?.addEventListener('k3-change', apply);
  pauseItems?.addEventListener('k3-change', apply);
  fade?.addEventListener('k3-change', apply);
  bgCustom?.addEventListener('k3-change', apply);
  bgHex?.addEventListener('k3-change', apply);
  bgHex?.addEventListener('k3-input', apply);
  fgCustom?.addEventListener('k3-change', apply);
  fgHex?.addEventListener('k3-change', apply);
  fgHex?.addEventListener('k3-input', apply);
  textSize?.addEventListener('k3-input', apply);
  textSize?.addEventListener('k3-change', apply);
  font?.addEventListener('k3-change', apply);
  drag?.addEventListener('k3-change', apply);
  pauseScroll?.addEventListener('k3-change', apply);
  variant?.addEventListener('k3-change', apply);
  badge?.addEventListener('k3-change', apply);
  apply();
}

/** Code block gallery — one sample per language. */
let codeblockGalleryWired = false;
async function wireCodeblockGallery(): Promise<void> {
  const select = document.getElementById('codeblock-lang') as (HTMLElement & { value?: string }) | null;
  const block = document.getElementById('codeblock-gallery') as
    | (HTMLElement & { language: string; label: string; code: string })
    | null;
  if (!select || !block || codeblockGalleryWired) return;
  codeblockGalleryWired = true;
  const { CODE_SAMPLES } = await import('./code-samples.js');
  select.replaceChildren(
    ...CODE_SAMPLES.map((sample, i) => {
      const item = document.createElement('k3-menu-item');
      item.setAttribute('value', String(i));
      item.textContent = sample.title;
      return item;
    }),
  );
  const show = (i: number): void => {
    const sample = CODE_SAMPLES[i];
    if (!sample) return;
    block.language = sample.language;
    block.label = sample.title;
    block.code = sample.code;
  };
  select.addEventListener('k3-change', (e) => {
    if (e.target !== select) return;
    show(Number((e as CustomEvent<{ value?: string }>).detail?.value));
  });
  const start = Math.max(0, CODE_SAMPLES.findIndex((sample) => sample.language === 'php'));
  select.value = String(start);
  show(start);
}

/** Refresh the active Color family page after theme seed/variant change. */
function refreshColorDocs(seed: string): void {
  const page = articlePageId(currentPageId());
  updateColorHct(seed);
  if (page === 'color-roles') renderColorRoles();
  if (page === 'color-palettes') renderColorPalettes(seed);
}

function updateColorHct(seed: string): void {
  try {
    const data = buildDynamicPalettes(seed);
    const text = `HCT  h=${data.hct.hue.toFixed(1)}  c=${data.hct.chroma.toFixed(1)}  t=${data.hct.tone.toFixed(1)}  ·  variant=${colorVariant}`;
    document.querySelectorAll<HTMLElement>('.color-hct').forEach((el) => {
      el.textContent = text;
    });
  } catch {
    /* ignore invalid seed while typing */
  }
}

/** Specs / Properties / Methods / … — always `<k3-table>` (current page only). */
async function ensureDocTables(pageId?: string): Promise<void> {
  const [{ createDocTable, INIT_SECTION }, { mountDocPage }] = await Promise.all([
    loadDocTables(),
    import('./mount-doc-page.js'),
  ]);
  const id = pageId ?? currentPageId();
  if (id === 'home') {
    const home = document.getElementById('page-home');
    if (home && !home.querySelector('[data-doc-table="init"]')) {
      await registry.register('k3-table');
      const host = home.querySelector('.doc-tables') ?? document.createElement('div');
      host.className = 'doc-tables';
      if (!host.isConnected) home.appendChild(host);
      host.append(createDocTable(INIT_SECTION));
    }
    return;
  }
  if (id === 'quick-start' || id === 'pack' || isShowcasePage(id)) return;
  const page = document.querySelector<HTMLElement>(`.comp-page[data-page="${id}"]`);
  if (!page) return;
  await Promise.all([registry.register('k3-table'), registry.register('k3-codeblock')]);
  mountDocPage(page, id);
  applyPlaygroundI18n();
}

/** Pack builder lives in the shell — unified k3ui then k3ux checklist. */
let packPageDisposer: (() => void) | null = null;

async function ensurePackPageMounted(force = false): Promise<void> {
  const root = document.getElementById('pack-app');
  if (!root) return;
  if (!force && packPageDisposer) return;
  packPageDisposer?.();
  packPageDisposer = null;
  await registry.registerAll(['k3-checkbox', 'k3-button', 'k3-button-group']);
  if (k3uxSibling) await ensureK3ux();
  const { mountPackBuilder } = await import('./pack/mount.js');
  const locale = document.documentElement.lang?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
  packPageDisposer = await mountPackBuilder(root, {
    product: 'k3ui',
    embedded: true,
    unified: true,
    locale,
  });
}

function readCssColorVar(cssVar: string): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
  if (!raw) return '';
  if (raw.startsWith('#')) return raw.length === 7 ? raw.toUpperCase() : raw;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return raw;
  ctx.fillStyle = raw;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((x) => x!.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function contrastBadgeHtml(role: string): string {
  const pair = contrastPairFor(role);
  if (!pair) return '';
  const bgHex = readCssColorVar(colorRoleToCssVar(pair.bg));
  const fgHex = readCssColorVar(colorRoleToCssVar(pair.fg));
  if (!bgHex || !fgHex) return '';
  const ratio = contrastRatio(bgHex, fgHex);
  const grade = contrastGrade(ratio);
  const gradeClass =
    grade === 'fail' ? 'is-fail' : grade === 'AA Large' ? 'is-large' : 'is-pass';
  const vs = role === pair.bg ? pair.fg : pair.bg;
  return `<span class="color-contrast ${gradeClass}" title="${bgHex} / ${fgHex}">${ratio.toFixed(1)}:1 ${grade} · ${vs}</span>`;
}

/** Text color on a role swatch = paired on/bg token (not luminance guess). */
function roleSwatchForeground(role: string, hex: string): string {
  if (hex === 'transparent') return 'inherit';
  const pair = contrastPairFor(role);
  if (pair) {
    const mate = role === pair.bg ? pair.fg : pair.bg;
    const mateHex = readCssColorVar(colorRoleToCssVar(mate));
    if (mateHex) return mateHex;
  }
  return swatchLabelColor(hex);
}

function renderColorRoles(): void {
  const host = document.getElementById('color-roles');
  if (!host) return;
  host.innerHTML = COLOR_ROLE_GROUPS.map((group) => {
    const cards = group.roles
      .map((role) => {
        const cssVar = colorRoleToCssVar(role);
        const hex = readCssColorVar(cssVar) || 'transparent';
        const fg = roleSwatchForeground(role, hex);
        const label = role.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
        const contrast = hex === 'transparent' ? '' : contrastBadgeHtml(role);
        return `<button type="button" class="color-role-swatch color-copy-target" style="background:${hex};color:${fg}" data-copy-hex="${hex}" data-copy-var="${cssVar}" title="${t('doc.color-lab.copy-hint')}">
          <span class="color-role-name">${label}</span>
          <span class="color-role-hex code-inline">${hex}</span>
          <span class="color-role-var code-inline">${cssVar}</span>
          ${contrast}
        </button>`;
      })
      .join('');
    return `<div class="color-role-group" id="color-group-${group.id}">
      <h3>${t(group.labelKey)}</h3>
      <div class="color-role-grid">${cards}</div>
    </div>`;
  }).join('');
}

function renderExtraPalettes(): void {
  const host = document.getElementById('color-extras-palettes');
  if (!host) return;
  const toneOrder = [
    '50',
    '100',
    '200',
    '300',
    '400',
    '500',
    '600',
    '700',
    '800',
    '900',
    'A100',
    'A200',
    'A400',
    'A700',
  ] as const satisfies readonly M2Tone[];
  host.innerHTML = M2_PALETTE_NAMES.map((name) => {
    const swatches = M2_PALETTES[name];
    const cells = toneOrder
      .filter((tone) => swatches[tone])
      .map((tone) => {
        const hex = swatches[tone]!;
        const cssVar = m2PaletteCssVar(name, tone);
        const fg = swatchLabelColor(hex);
        const hexUp = hex.toUpperCase();
        return `<button type="button" class="color-swatch color-m2-swatch color-copy-target" style="background:var(${cssVar});color:${fg}" data-copy-hex="${hexUp}" data-copy-var="${cssVar}" title="${hexUp}">
          <span>${tone}</span>
        </button>`;
      })
      .join('');
    const label = name
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return `<div class="color-palette-block">
      <h2>${label}</h2>
      <div class="color-tone-row color-m2-row">${cells}</div>
    </div>`;
  }).join('');
}

function renderColorPalettes(seed: string): void {
  const host = document.getElementById('color-palettes');
  if (!host) return;
  try {
    const data = buildDynamicPalettes(seed);
    updateColorHct(seed);
    host.innerHTML = Object.entries(data.palettes)
      .map(
        ([name, swatches]) => `<div class="color-palette-block">
        <h3>${name}</h3>
        <div class="color-tone-row">
          ${swatches
            .map((s) => {
              const hex = s.hex.toUpperCase();
              return `<button type="button" class="color-swatch color-copy-target" style="background:${hex};color:${swatchLabelColor(hex)}" data-copy-hex="${hex}" title="${hex}">
              <span>${s.tone}</span>
            </button>`;
            })
            .join('')}
        </div>
      </div>`,
      )
      .join('');
  } catch (err) {
    console.error(err);
  }
}


/** Custom elements upgraded (and first-rendered) per task while stamping pages. */
const UPGRADES_PER_TASK = 6;

const isCustom = (el: Element): boolean => el.localName.includes('-');
const customCount = (el: Element): number =>
  (isCustom(el) ? 1 : 0) + [...el.querySelectorAll('*')].filter(isCustom).length;

/**
 * Append `nodes` to `parent` like the HTML parser streams a page: plain
 * containers holding many components go in first, then their children, and
 * the main thread is released every few component upgrades. A custom
 * element always arrives with its children (no partial slot content).
 */
async function streamInto(parent: Node, nodes: Node[], state: { upgrades: number }): Promise<void> {
  for (const node of nodes) {
    if (node instanceof Element) {
      const count = customCount(node);
      if (!isCustom(node) && count > UPGRADES_PER_TASK) {
        const children = [...node.childNodes];
        node.replaceChildren();
        parent.appendChild(node);
        await streamInto(node, children, state);
        continue;
      }
      parent.appendChild(node);
      state.upgrades += count;
    } else {
      parent.appendChild(node);
    }
    if (state.upgrades >= UPGRADES_PER_TASK) {
      state.upgrades = 0;
      await yieldToMain();
    }
  }
}

/** Page bodies moved out of index.html at build (playground/vite.config.ts). */
async function fetchDocPages(): Promise<Record<string, string>> {
  const url = document.querySelector<HTMLMetaElement>('meta[name="k3-doc-pages"]')?.content;
  if (!url) return {};
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return (await res.json()) as Record<string, string>;
    } catch {
      /* offline blip — retry below */
    }
    await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
  }
  console.error(`[playground] could not load ${url}`);
  return {};
}

/**
 * index.html ships the shell and the home page only; the other doc pages are
 * fetched and put back here — the requested page first — one page per task,
 * so component upgrades never pile up into one long task. Everything that
 * wires demos runs afterwards, on the same DOM as before.
 */
async function stampDocPages(firstPageId?: string): Promise<void> {
  const pages = await fetchDocPages();
  const ids = Object.keys(pages);
  const first = ids.indexOf(firstPageId ?? '');
  if (first > 0) ids.unshift(...ids.splice(first, 1));
  for (const id of ids) {
    const article = document.querySelector<HTMLElement>(`.comp-page[data-page="${CSS.escape(id)}"]`);
    if (article && !article.firstElementChild) {
      const tpl = document.createElement('template');
      tpl.innerHTML = pages[id]!;
      /* Generic M3 shell pages are restructured before their nodes connect. */
      const nodes = prepareAutoDocPageBody(article, tpl.content) ?? [...tpl.content.childNodes];
      await streamInto(article, nodes, { upgrades: 0 });
    }
    await yieldToMain();
  }
}

/**
 * Show init failures as a fixed k3-banner (error flash). Falls back to a
 * plain strip if the banner module itself failed to load.
 */
async function showBootErrorBanner(
  err: unknown,
  host: HTMLElement | null,
): Promise<void> {
  if (!host) return;
  const message = `K3ui init failed: ${err instanceof Error ? err.message : String(err)}`;
  host.hidden = false;
  host.replaceChildren();
  host.classList.remove('boot-error-fallback');

  try {
    await import('../src/components/feedback/banner.js');
    await customElements.whenDefined('k3-banner');
    const banner = document.createElement('k3-banner') as HTMLElement & {
      position: string;
      color: string;
      colorOn: string;
      dismissible: boolean;
      icon: string;
    };
    banner.setAttribute('data-boot-error', '');
    banner.position = 'fixed';
    banner.color = '#b3261e';
    banner.colorOn = '#ffffff';
    banner.dismissible = true;
    banner.icon = 'error';
    banner.textContent = message;
    host.append(banner);
  } catch (bannerErr) {
    console.error(bannerErr);
    host.classList.add('boot-error-fallback');
    host.textContent = message;
  }
}

async function boot(): Promise<void> {
  const app = document.querySelector('.app');
  const errBox = document.getElementById('boot-error');

  try {
    window.K3UI_MANUAL = true;
    const savedSeed = seeds[seedIdx] ?? seeds[0]!;
    const savedLocaleRaw = docStore.get(DocKeys.uiLocale, 'fr') as string;
    const savedLocale: PlaygroundLocale = coercePlaygroundLocale(savedLocaleRaw) ?? 'fr';
    syncThemeElement(savedSeed);
    const api = await init({
      locale: playgroundToI18n(savedLocale),
      theme: {
        seed: savedSeed,
        secondarySeed: colorVariant === 'cmf' ? secondarySeed : undefined,
        mode: themeMode,
        motion: motionScheme,
        variant: colorVariant,
        contrast: contrastLevel,
        specVersion: colorSpec,
        amoled: amoledOn,
      },
      debug: false,
      components: [...SHELL_COMPONENTS],
    });

    registerMessages('en', playgroundDocEn as Record<string, string>);
    registerMessages('fr', playgroundDocFr as Record<string, string>);

    cacheAppliedTheme();
    const verLabel = `v${api.version}`;
    const ver = document.getElementById('ver');
    if (ver) {
      ver.setAttribute('value', verLabel);
      (ver as HTMLElement & { value?: string }).value = verLabel;
    }
    const heroVer = document.querySelector('#home-hero-ver span:not([data-k3-icon])');
    if (heroVer) heroVer.textContent = verLabel;
    /* Boot in short tasks: each step's component renders stay in its own task. */
    await yieldToMain();
    /* Hero morph ASAP — CSS d keyframes must start on first home paint. */
    void import('./hero-morph/mount.js').then((m) => m.mountHomeHeroMorph());
    void import('./home-orbits/mount.js').then((m) => m.mountHomeOrbits());
    void import('./home-stats/mount.js').then((m) => m.mountHomeStats());
    void import('./home-lift-cta/mount.js').then((m) => m.mountHomeLiftCta());
    void import('./home-about/mount.js').then((m) => m.mountHomeAbout());
    void import('./home-wordmark/mount.js').then((m) => m.mountHomeWordmark(t));
    void import('./shell-chrome.js').then((m) => m.mountShellChrome());

    applyAdaptiveShell();
    containerOn = docStore.get(DocKeys.uiContainer, true);
    applyContainerLayout();
    if (!k3uxSibling) hideK3uxProductChrome();
    else void ensureK3ux();
    applyUnifiedDocChrome();
    void primeSoundFx();
    wireProductSwitch();
    buildPrimaryNav();
    await yieldToMain();
    buildNavMenu();
    await yieldToMain();
    void mountHomeAmbient();
    /* CTA buttons only — not `.app[data-nav=rail|bar]` shell chrome.
       Listen to `k3-click` (composed) — plain `click` can miss the host. */
    document.querySelectorAll<HTMLElement>('k3-button[data-nav]').forEach((btn) => {
      const target = btn.dataset.nav?.trim();
      if (!target || btn.dataset.wiredNav) return;
      btn.dataset.wiredNav = '1';
      btn.addEventListener('k3-click', () => {
        if (location.hash !== `#/${target}`) {
          location.hash = `#/${target}`;
          return;
        }
        void navigateDocPage(target, ensurePageComponents);
      });
    });
    rebuildGridOverlay();
    setDocumentDir(docStore.get(DocKeys.uiDir, 'ltr'));
    applyAnimationsPreference();
    /* Re-apply persisted theme (seed already restored into seeds[seedIdx]) */
    applyThemePersist();
    await yieldToMain();
    /* Restore html lang after init’s language code */
    document.documentElement.lang = localeMenuEntry(savedLocale).htmlLang;
    /* After CE upgrade + adoptMenuItems (flags live in split shadow menu) */
    const paintLocaleFlags = (): void => mountLocaleFlags(currentLocale());
    paintLocaleFlags();
    queueMicrotask(paintLocaleFlags);
    requestAnimationFrame(paintLocaleFlags);
    applyPlaygroundI18n();
    document.addEventListener('k3-locale-change', () => applyPlaygroundI18n());
    wireShellGithubMenu();
    wireDocAssistant();
    /* Shell + home are interactive — now the deferred doc pages (short tasks). */
    await yieldToMain();
    /* Defined before the pages arrive: their dialogs / tooltips / switches upgrade
       in the same small batches as the rest of each page. */
    await registry.registerAll([...SHELL_DEFERRED]);
    await stampDocPages(articlePageId(currentPageId()));
    wireQuickStartTabs();
    wireCodeSamples();
    ariaTabs();
    installTabKeyboard();
    await yieldToMain();
    /* Demo frames → equal cases + horizontal nums (skip matrix / fab-menu) — page by page */
    for (const page of document.querySelectorAll<HTMLElement>('.comp-page')) {
      if (!page.hasAttribute(DEMO_ENHANCED_ATTR)) enhanceAllDemos(page);
      await yieldToMain();
    }
    /* Usage HTML/CSS/JS mounts with the page (ensureDocTables) — not 97 pages at boot */
    applyPlaygroundI18n();
    await yieldToMain();

    /** Register only CE tags present on a page (avoids upgrading every demo at boot). */
    const ensurePageComponents = async (pageId: string): Promise<void> => {
      const articleId = articlePageId(pageId);
      const page =
        document.querySelector<HTMLElement>(`.comp-page[data-page="${articleId}"]`) ??
        (articleId === 'home' ? document.getElementById('page-home') : null);
      if (!page) return;
      if (articleId === 'sponsors') {
        mountSponsors();
        return;
      }
      if (articleId === COMPONENTS_OVERVIEW_PAGE.id) {
        await mountComponentsOverview();
        return;
      }
      if (isShowcasePage(articleId)) {
        await registry.registerAll([...showcaseRequiredTags()]);
        mountShowcaseDoc(articleId);
        return;
      }
      unmountShowcaseDoc();
      /* Load k3ux module when visiting a UX page (even before scanning tags). */
      if (K3UX_PAGES.has(articleId)) {
        await ensureK3ux();
      }
      if (articleId === 'pack') {
        /* Trust the shell product (home switch / docStore) — do not let a stale
           `?product=k3ux` from a previous Pack visit override K3ui. */
        await ensurePackPageMounted();
        return;
      }
      /* Legacy article → M3 shell (hero / tabs / panes / TOC) before tags + doc mounts. */
      if (isAutoDocM3Page(articleId)) {
        /* Usually done at stamp time; then add the components (first visit). */
        upgradeAutoDocPage(page, articleId);
        completeAutoDocPage(page, articleId);
      }
      const tags = collectPageK3Tags(page);
      /* k3ui + k3ux: only tags present on this page, so demos work without refresh. */
      await registerPresentK3Tags(tags);
      /* JetBrains Mono — needed for k3-codeblock + any light-DOM pre/code */
      if (
        articleId === 'codeblock' ||
        articleId === 'quick-start' ||
        tags.includes('k3-codeblock') ||
        page.querySelector('pre, code')
      ) {
        void import('../src/fonts/fonts-code.css');
      }
      if (articleId === 'shapes') await fillShapes();
      if (articleId === 'lazy') wireLazyDemos();
      if (articleId === 'material-symbols') await mountMaterialSymbols();
      if (articleId === 'codeblock') void wireCodeblockGallery();
      if (articleId === 'navigation-rail') wireNavRailLab();
      if (articleId === 'marquee') wireMarqueeDemos();
      if (
        articleId === 'spacing' ||
        articleId === 'elevation' ||
        articleId === 'grid' ||
        articleId === 'motion' ||
        articleId === 'shapes' ||
        articleId === 'typography' ||
        isColorFamilyPage(articleId)
      ) {
        await registry.register('k3-table');
        await fillStyleTokenDemos();
      }
      const seed = seeds[seedIdx] ?? savedSeed;
      if (articleId === 'color-roles') {
        syncColorSeedInputs(seed);
        renderColorRoles();
        updateColorHct(seed);
      }
      if (articleId === 'color-palettes') {
        syncColorSeedInputs(seed);
        renderColorPalettes(seed);
      }
      if (articleId === 'color-extras') renderExtraPalettes();
      if (
        articleId !== 'home' &&
        articleId !== 'quick-start' &&
        articleId !== 'material-symbols'
      ) {
        await ensureDocTables(articleId);
        wirePinSuccessDemo();
      }
      if (articleId === 'buttons') {
        await wireButtonsDocShell({
          resolvedIsDark,
          register: (tags) => registry.registerAll(tags),
        });
        const tabs = document.getElementById('buttons-doc-tabs') as
          | (HTMLElement & { labels?: string })
          | null;
        if (tabs) {
          tabs.labels = [
            t('doc.button.tab.overview'),
            t('doc.button.tab.specs'),
            t('doc.button.tab.guidelines'),
            t('doc.button.tab.a11y'),
          ].join(',');
        }
        applyPlaygroundI18n();
        /* After labels / i18n — hash tab must win (labels re-render must not leave Overview). */
        syncButtonsDocFromHash();
      }
      if (articleId === 'buttons-grid') {
        await wireButtonsGridDocShell({
          resolvedIsDark,
          register: (tags) => registry.registerAll(tags),
        });
        const tabs = document.getElementById('buttons-grid-doc-tabs') as
          | (HTMLElement & { labels?: string })
          | null;
        if (tabs) {
          tabs.labels = [
            t('doc.button-grid.tab.overview'),
            t('doc.button-grid.tab.specs'),
            t('doc.button-grid.tab.guidelines'),
            t('doc.button-grid.tab.a11y'),
          ].join(',');
        }
        applyPlaygroundI18n();
        syncButtonsGridDocFromHash();
      }
      if (articleId === 'buttons-group') {
        await wireButtonsGroupDocShell({
          resolvedIsDark,
          register: (tags) => registry.registerAll(tags),
        });
        const tabs = document.getElementById('buttons-group-doc-tabs') as
          | (HTMLElement & { labels?: string })
          | null;
        if (tabs) {
          tabs.labels = [
            t('doc.button-group.tab.overview'),
            t('doc.button-group.tab.specs'),
            t('doc.button-group.tab.guidelines'),
            t('doc.button-group.tab.a11y'),
          ].join(',');
        }
        applyPlaygroundI18n();
        syncButtonsGroupDocFromHash();
      }
      if (articleId === 'navigation-drawer') {
        await wireNavigationDrawerDocShell({
          resolvedIsDark,
          register: (tags) => registry.registerAll(tags),
        });
        const tabs = document.getElementById('navigation-drawer-doc-tabs') as
          | (HTMLElement & { labels?: string })
          | null;
        if (tabs) {
          tabs.labels = [
            t('doc.navigation-drawer.tab.overview'),
            t('doc.navigation-drawer.tab.specs'),
            t('doc.navigation-drawer.tab.guidelines'),
            t('doc.navigation-drawer.tab.a11y'),
          ].join(',');
        }
        applyPlaygroundI18n();
        syncNavigationDrawerDocFromHash();
      }
      if (articleId === 'toolbar') {
        await wireToolbarDocShell({
          resolvedIsDark,
          register: (tags) => registry.registerAll(tags),
        });
        const tabs = document.getElementById('toolbar-doc-tabs') as
          | (HTMLElement & { labels?: string })
          | null;
        if (tabs) {
          tabs.labels = [
            t('doc.toolbar.tab.overview'),
            t('doc.toolbar.tab.specs'),
            t('doc.toolbar.tab.guidelines'),
            t('doc.toolbar.tab.a11y'),
          ].join(',');
        }
        applyPlaygroundI18n();
        syncToolbarDocFromHash();
      }
      if (isAutoDocM3Page(articleId)) {
        await wireAutoDocShell(articleId, {
          resolvedIsDark,
          register: (tags) => registry.registerAll(tags),
        });
        applyPlaygroundI18n();
        /* After i18n — tab labels + hash tab must win over the static attrs. */
        syncAutoDocTabLabels();
        syncAutoDocFromHash();
        /* Fresh article column for the sticky tabs (layout just changed). */
        syncBreakoutMetrics();
      }
      /* Labs that need upgraded CEs — wire after registerAll for this page. */
      if (articleId === 'countdown') wireCountdownLab();
      if (articleId === 'carousel') wireCarouselLab();
      if (articleId === 'coverflow') wireCoverflowDemo();
      if (articleId === 'halftone') wireHalftoneLab();
      if (articleId === 'text-bounce') wireTextBounceDemo();
      if (articleId === 'text-scramble') wireTextScrambleDemo();
      if (articleId === 'confetti') wireConfettiDemo();
      if (articleId === 'snow') wireSnowDemo();
      if (articleId === 'firework') wireFireworkDemo();
      if (articleId === 'sparkle-mouse') wireSparkleMouseDemo();
      if (articleId === 'voice-ring') wireVoiceRingDemo();
      if (articleId === 'orb-face') wireOrbFaceDemo();
      if (articleId === 'price-flow') wirePriceFlowDemo();
      if (articleId === 'swipe-deck') wireSwipeDeckDemo();
      if (articleId === 'swap-panel') wireSwapPanelDemo();
      if (articleId === 'emoji-reaction') wireEmojiReactionDemo();
      if (articleId === 'command-palette') wireCommandPaletteDemo();
      if (articleId === 'index-list') wireIndexListDemo();
      if (articleId === 'card-holo') {
        if (k3uxSibling) await import('k3ux/holo-effects.css');
        wireHoloCardDemo();
      }
      if (articleId === 'card-scratch') wireScratchCardDemo();
      if (
        articleId === 'charts-bar' ||
        articleId === 'charts-line' ||
        articleId === 'charts-other'
      ) {
        await wireChartDemos();
      }
      if (articleId === 'iso-filter') await wireIsoFilterDemo();
      if (articleId === 'masonry') await wireMasonryDemo();
      if (articleId === 'a11y') {
        wireA11yShowcase();
        activateA11yShowcase();
      }
    };

    const initialPage = currentPageId();
    /* Deep link: upgrade the page's components behind the veil, before it is shown —
       otherwise they resize in view (CLS). Page wiring still runs once visible. */
    const initialArticle = articlePageId(initialPage);
    if (initialArticle !== 'home') {
      if (K3UX_PAGES.has(initialArticle)) await ensureK3ux();
      const page = document.querySelector(`.comp-page[data-page="${CSS.escape(initialArticle)}"]`);
      await registerPresentK3Tags(collectPageK3Tags(page));
    }
    /* Veil already on from first paint (data-k3-booting) — finish under it, then lift. */
    await navigateDocPage(initialPage, ensurePageComponents);
    document.documentElement.removeAttribute('data-k3-deeplink');
    document.documentElement.removeAttribute('data-k3-booting');

    const onHashRoute = (): void => {
      void navigateDocPage(currentPageId(), ensurePageComponents);
    };
    window.addEventListener('hashchange', onHashRoute);
    /* Tab switches use pushState — back/forward need popstate too. */
    window.addEventListener('popstate', onHashRoute);

    afterFirstPaint(() => {
      /* Material Symbols variable fonts (several MB, Google CDN) load on demand
         when their pages open — never prefetched for every visitor. */
      warmCatalogOnIntent();
    });

    /*
     * Primary nav:
     * - destination with href → navigate (Quick Start)
     * - otherwise → open secondary menu (Components / Styles)
     * Rail + fine pointer: open on hover (submenus follow open-on=hover).
     * Compact bar / coarse pointer: keep click.
     * Capture + stopPropagation so the rail/bar does not steal `active`
     * before we resolve the destination.
     */
    const resolvePrimaryDest = (
      host: HTMLElement,
      e: Event,
    ): { item: Element; dest: NavDestination } | null => {
      const item = navItemFromEvent(e, host);
      if (!item || !isShellPrimaryNavItem(item, host)) return null;
      const items = [...host.querySelectorAll('k3-nav-item')].filter((el) =>
        isShellPrimaryNavItem(el, host),
      );
      const idx = items.indexOf(item as (typeof items)[number]);
      const dest = destinationsForHost(host)[idx];
      if (idx < 0 || !dest) return null;
      return { item, dest };
    };

    const shellNavMode = (): 'bar' | 'rail' =>
      (document.querySelector('.app')?.getAttribute('data-nav') as 'bar' | 'rail' | null) ??
      navMode();

    const onPrimaryClick = (e: Event): void => {
      const host = e.currentTarget as HTMLElement;
      const hit = resolvePrimaryDest(host, e);
      if (!hit) return;
      const { item, dest } = hit;
      e.preventDefault();
      e.stopPropagation();
      if (dest.href) {
        closeShellNavMenu();
        if (location.hash === dest.href || location.hash === dest.href.replace(/^#/, '#')) {
          void navigateDocPage(dest.id, ensurePageComponents).then(() => buildPrimaryNav());
        } else {
          location.hash = dest.href;
        }
        return;
      }
      const mode = shellNavMode();
      if (mode === 'bar') {
        void openShellNavSheet(dest.id);
        return;
      }
      /* Hover mode: click opens without toggle-close (leave dismisses) */
      const hover = canHoverOpen();
      shellNavMenu()?.armDismissGuard?.(320);
      void openShellNavMenu(dest.id, item as HTMLElement, { toggle: !hover });
    };

    /**
     * Live pointer tracking — do NOT use Element.matches(':hover') after the
     * panel paints. A flush/near panel can steal hit-testing; :hover on the
     * trigger clears without a mousemove and false-closes the first open.
     */
    const RAIL_HOVER_CLOSE_MS = 280;
    let railHoverCloseTimer = 0;
    /** Last hub nav-item the pointer was over (from pointer events, not :hover). */
    let railHoverItem: Element | null = null;
    /** True while the pointer is over the shell secondary panel. */
    let railHoverOnMenu = false;
    /** True while the pointer is over Accueil FAB (bridge for Démarrage). */
    let railHoverOnFab = false;

    const clearRailHoverClose = (): void => {
      if (!railHoverCloseTimer) return;
      window.clearTimeout(railHoverCloseTimer);
      railHoverCloseTimer = 0;
    };

    const railHoverShouldStayOpen = (): boolean => {
      if (railHoverOnMenu) return true;
      if (railHoverItem?.isConnected) return true;
      if (railHoverOnFab && openMenuDestId === 'quick-start') return true;
      return false;
    };

    const scheduleRailHoverClose = (): void => {
      clearRailHoverClose();
      railHoverCloseTimer = window.setTimeout(() => {
        railHoverCloseTimer = 0;
        if (!canHoverOpen() || shellNavMode() !== 'rail') return;
        if (railHoverShouldStayOpen()) return;
        closeShellNavMenu();
      }, RAIL_HOVER_CLOSE_MS);
    };

    /**
     * Keep the open secondary while crossing the pad between the trigger and
     * the panel, or the Accueil FAB above Démarrage (first dest has no item above).
     */
    const isRailMenuBridge = (rail: HTMLElement, e: PointerEvent): boolean => {
      if (!openMenuDestId) return false;
      const menu = shellNavMenu();
      const anchor = menu?.positioningAnchor ?? null;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      const overFab = path.some(
        (n) =>
          n instanceof Element &&
          (n.id === 'rail-fab' || n.localName === 'k3-extended-fab'),
      );
      if (overFab && openMenuDestId === 'quick-start') return true;
      if (!anchor?.isConnected) return false;
      const ir = anchor.getBoundingClientRect();
      /* Use painted surface (modal overlay), not the compact host box */
      const edge = shellNavRailEdge() ?? rail;
      const rr = edge.getBoundingClientRect();
      const yOk = e.clientY >= ir.top - 8 && e.clientY <= ir.bottom + 8;
      const xOk = e.clientX >= ir.right - 4 && e.clientX <= rr.right + 12;
      return yOk && xOk;
    };

    const onRailPointerOver = (e: PointerEvent): void => {
      if (!canHoverOpen() || shellNavMode() !== 'rail') return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rail = e.currentTarget as HTMLElement;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      railHoverOnFab = path.some(
        (n) =>
          n instanceof Element &&
          (n.id === 'rail-fab' || n.localName === 'k3-extended-fab'),
      );
      const hit = resolvePrimaryDest(rail, e);
      if (!hit) {
        railHoverItem = null;
        /* Pad / FAB bridge toward the open panel — don’t dismiss mid-crossing */
        if (isRailMenuBridge(rail, e)) {
          clearRailHoverClose();
          return;
        }
        /* Rail surface without a dest item — dismiss secondary */
        if (openMenuDestId) scheduleRailHoverClose();
        return;
      }
      railHoverItem = hit.item;
      clearRailHoverClose();
      const { item, dest } = hit;
      if (dest.href) {
        /* Leaf destination — close any open secondary while hovering it */
        if (openMenuDestId) scheduleRailHoverClose();
        return;
      }
      const menu = shellNavMenu();
      menu?.armDismissGuard?.(400);
      void openShellNavMenu(dest.id, item as HTMLElement, { toggle: false });
    };

    const onRailPointerLeave = (e: PointerEvent): void => {
      if (!canHoverOpen() || shellNavMode() !== 'rail') return;
      const related = e.relatedTarget;
      const menu = shellNavMenu();
      if (related === menu) return;
      if (related instanceof Element && related.closest('#shell-nav-menu')) return;
      if (related instanceof Node && menu?.contains(related)) return;
      if (related instanceof Element) {
        const root = related.getRootNode();
        if (root instanceof ShadowRoot && (root.host === menu || menu?.contains(root.host))) {
          return;
        }
      }
      railHoverItem = null;
      railHoverOnFab = false;
      scheduleRailHoverClose();
    };

    document.getElementById('nav-rail')?.addEventListener('click', onPrimaryClick, true);
    document.getElementById('nav-bar')?.addEventListener('click', onPrimaryClick, true);
    document.getElementById('nav-rail')?.addEventListener('pointerover', onRailPointerOver);
    document.getElementById('nav-rail')?.addEventListener('pointerleave', onRailPointerLeave);
    document.getElementById('shell-nav-menu')?.addEventListener('pointerenter', () => {
      railHoverOnMenu = true;
      clearRailHoverClose();
    });
    document.getElementById('shell-nav-menu')?.addEventListener('pointerleave', () => {
      railHoverOnMenu = false;
      if (!canHoverOpen() || shellNavMode() !== 'rail') return;
      scheduleRailHoverClose();
    });

    /* Keep sticky audio dock + modal app-bar bleed in sync with rail width. */
    const shellRail = document.getElementById('nav-rail');
    const syncRailSizeSoon = (): void => {
      syncShellRailInlineSize();
      requestAnimationFrame(() => syncShellRailInlineSize());
    };
    const refitShellNavMenuToRailEdge = (): void => {
      if (!openMenuDestId) return;
      const menu = shellNavMenu();
      const anchor = menu?.positioningAnchor ?? null;
      if (anchor?.isConnected) bindShellNavMenuAnchor(anchor);
    };
    shellRail?.addEventListener('k3-expand', () => {
      syncRailSizeSoon();
      /* Expanded overlay width changed — side menu must sit past the painted .rail */
      requestAnimationFrame(refitShellNavMenuToRailEdge);
    });
    if (shellRail && typeof ResizeObserver === 'function') {
      const railRo = new ResizeObserver(() => {
        syncShellRailInlineSize();
        refitShellNavMenuToRailEdge();
      });
      observeShellNavRailSurfaces(railRo, shellRail);
      void customElements.whenDefined('k3-nav-rail').then(() => {
        requestAnimationFrame(() => observeShellNavRailSurfaces(railRo, shellRail));
      });
    }
    if (shellRail && typeof MutationObserver === 'function') {
      new MutationObserver(syncRailSizeSoon).observe(shellRail, {
        attributes: true,
        attributeFilter: ['size', 'expanded', 'layout', 'mode'],
      });
    }

    /* FAB 16dp above live nav-bar (docked / XR) — remeasure on resize. */
    const shellBar = document.getElementById('nav-bar');
    const syncBarChromeSoon = (): void => {
      syncShellNavChromeInset();
      requestAnimationFrame(() => syncShellNavChromeInset());
    };
    if (shellBar && typeof ResizeObserver === 'function') {
      new ResizeObserver(() => syncShellNavChromeInset()).observe(shellBar);
    }
    if (shellBar && typeof MutationObserver === 'function') {
      new MutationObserver(syncBarChromeSoon).observe(shellBar, {
        attributes: true,
        attributeFilter: ['appearance', 'layout'],
      });
    }
    window.addEventListener('resize', syncBarChromeSoon, { passive: true });
    window.addEventListener(
      'resize',
      () => {
        syncShellRailInlineSize();
      },
      { passive: true },
    );

    /* FAB menu + scroll-to-top → sticky audio end inset */
    observeFloatingChromeInset();
    syncShellFloatingChromeInset();

    /* Outside dismiss / Escape — keep toggle state in sync */
    document.getElementById('shell-nav-menu')?.addEventListener('k3-close-end', () => {
      openMenuDestId = null;
      syncNavMenuOpenHighlight();
    });
    document.getElementById('shell-nav-sheet')?.addEventListener('k3-close-end', () => {
      openSheetDestId = null;
      syncNavMenuOpenHighlight();
    });

    /* Compact sheet: accordion toggle + leaf navigate */
    document.getElementById('shell-nav-sheet-body')?.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;

      const groupBtn = target.closest<HTMLButtonElement>('.shell-sheet-group-btn');
      if (groupBtn) {
      e.preventDefault();
        e.stopPropagation();
        const group = groupBtn.closest<HTMLElement>('.shell-sheet-group');
        const body = document.getElementById('shell-nav-sheet-body');
        if (!group || !body) return;
        const willOpen = !group.classList.contains('is-open');
        /* Accordion: one open section at a time */
        body.querySelectorAll<HTMLElement>('.shell-sheet-group.is-open').forEach((g) => {
          if (g === group) return;
          g.classList.remove('is-open');
          const b = g.querySelector<HTMLButtonElement>('.shell-sheet-group-btn');
          const p = g.querySelector<HTMLElement>('.shell-sheet-children');
          if (b) b.setAttribute('aria-expanded', 'false');
          if (p) p.hidden = true;
        });
        group.classList.toggle('is-open', willOpen);
        groupBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        const panel = group.querySelector<HTMLElement>('.shell-sheet-children');
        if (panel) panel.hidden = !willOpen;
        return;
      }

      const link = target.closest<HTMLAnchorElement>('a.shell-sheet-link');
      if (!link) return;
      const value = link.dataset.value;
      if (!value) return;
      e.preventDefault();
      if (value === 'home') {
        goHome();
        return;
      }
      const next = `#/${value}`;
      closeShellNavMenu();
      callHide(shellNavSheet());
      if (location.hash === next) void navigateDocPage(value, ensurePageComponents);
      else location.hash = next;
    });

    /* Rail FAB + compact bar FAB + hub « Accueil » → #/home (URL écrite) */
    const goHome = (): void => {
      closeShellNavMenu();
      callHide(shellNavSheet());
      if (location.hash === '#/home') {
        void navigateDocPage('home', ensurePageComponents);
      } else {
        location.hash = '#/home';
      }
    };
    document.getElementById('rail-fab')?.addEventListener('k3-click', goHome);
    document.getElementById('shell-home-fab')?.addEventListener('k3-click', goHome);

    /* Ctrl/Cmd+Shift+A → doc assistant */
    bindChords(
      document,
      {
        'control+shift+a': () => {
          document.getElementById('shell-assistant-trigger')?.click();
        },
        'meta+shift+a': () => {
          document.getElementById('shell-assistant-trigger')?.click();
        },
      },
      { ignoreFields: true, preventDefault: true },
    );

    /* Secondary menu leaf items → navigate then close (ignore category parents) */
    document.getElementById('shell-nav-menu')?.addEventListener('k3-select', (e) => {
      const value = (e as CustomEvent<{ value?: string }>).detail?.value;
      if (!value || value.startsWith('cat-')) return;
      if (value === 'home') {
        goHome();
        return;
      }
      const next = `#/${value}`;
      closeShellNavMenu();
      if (location.hash === next) {
        void navigateDocPage(value, ensurePageComponents);
      } else {
        location.hash = next;
      }
    });

    const onResize = (): void => {
      const prev = document.querySelector('.app')?.getAttribute('data-nav');
      applyAdaptiveShell();
      applyContainerLayout();
      buildPrimaryNav();
      rebuildGridOverlay();
      /* Crossing compact ↔ rail: dismiss the wrong secondary surface */
      const next = document.querySelector('.app')?.getAttribute('data-nav');
      if (prev && next && prev !== next) closeShellNavMenu();
    };
    matchMedia(MQ_COMPACT).addEventListener('change', onResize);
    matchMedia(MQ_MEDIUM).addEventListener('change', onResize);
    matchMedia(MQ_BODY_CONTAINER).addEventListener('change', onResize);

    app?.classList.add('is-ready');
    document.documentElement.classList.add('k3-ready');
    document.documentElement.removeAttribute('data-k3-booting');
  } catch (err) {
    console.error(err);
    document.documentElement.removeAttribute('data-k3-deeplink');
    document.documentElement.removeAttribute('data-k3-booting');
    setDocPageLoading(false);
    await showBootErrorBanner(err, errBox);
    return;
  }
  await yieldToMain();

  wireSnackbarDemo();
  wireToastDemo();
  wireBannerDemo();

  type DialogEl = HTMLElement & {
    show: () => Promise<boolean>;
    hide: () => Promise<boolean>;
  };
  const dlg = document.getElementById('dlg') as DialogEl | null;
  const dlgFs = document.getElementById('dlg-fs') as DialogEl | null;
  document.getElementById('btn-dialog')?.addEventListener('click', () => void dlg?.show());
  document.getElementById('btn-dialog-fs')?.addEventListener('click', () => void dlgFs?.show());

  document.getElementById('btn-skeleton-toggle')?.addEventListener('click', () => {
    /* Only skeletons that wrap real content — empty bones have nothing to reveal */
    const bones = document.querySelectorAll<HTMLElement & { loaded: boolean }>('.skel-reveal');
    const next = ![...bones].some((el) => el.loaded);
    bones.forEach((el) => {
      el.loaded = next;
    });
  });
  document.getElementById('dlg-ok')?.addEventListener('k3-click', () => void dlg?.hide());
  document.getElementById('dlg-cancel')?.addEventListener('k3-click', () => void dlg?.hide());
  document.getElementById('dlg-fs-save')?.addEventListener('k3-click', () => void dlgFs?.hide());

  type SheetEl = HTMLElement & { show: () => Promise<boolean>; hide: () => Promise<boolean> };
  const sheetBottom = document.getElementById('sheet-bottom') as SheetEl | null;
  const sheetBottomFull = document.getElementById('sheet-bottom-full') as SheetEl | null;
  const sheetSide = document.getElementById('sheet-side') as SheetEl | null;
  const sheetStart = document.getElementById('sheet-start') as SheetEl | null;
  document
    .getElementById('btn-sheet-bottom')
    ?.addEventListener('click', () => void sheetBottom?.show());
  document
    .getElementById('btn-sheet-bottom-full')
    ?.addEventListener('click', () => void sheetBottomFull?.show());
  document.getElementById('btn-sheet-side')?.addEventListener('click', () => void sheetSide?.show());
  document.getElementById('btn-sheet-start')?.addEventListener('click', () => void sheetStart?.show());
  document
    .getElementById('sheet-bottom-close')
    ?.addEventListener('click', () => void sheetBottom?.hide());
  document
    .getElementById('sheet-bottom-full-close')
    ?.addEventListener('click', () => void sheetBottomFull?.hide());
  document.getElementById('sheet-side-close')?.addEventListener('click', () => void sheetSide?.hide());
  document.getElementById('sheet-start-close')?.addEventListener('click', () => void sheetStart?.hide());

  await yieldToMain();
  wireShellChrome();
  await yieldToMain();
  wireDemoPages();
  /* Demo wiring must never leave snow / sparkle running when the settings toggle is off. */
  const bootPage = articlePageId(currentPageId());
  void applyShellSnow(bootPage);
  void applyShellSparkle(bootPage);
}

/** App-bar chrome — locale + settings sheet (theme / motion / layout / seed). */
function wireShellChrome(): void {
  document.getElementById('locale-menu')?.addEventListener('k3-select', (e) => {
    const v = (e as CustomEvent<{ value?: string }>).detail?.value;
    if (typeof v === 'string' && isPlaygroundLocale(v)) setLocale(v);
  });

  /* Rail version status — decorative, ignore clicks */
  document.getElementById('ver')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  containerOn = docStore.get(DocKeys.uiContainer, true);
  gridOn = docStore.get(DocKeys.uiGrid, false);
  const overlay = document.getElementById('grid-overlay');

  applyContainerLayout();
  if (overlay) overlay.hidden = !gridOn;
  if (gridOn) rebuildGridOverlay();
  syncSettingsSheet();
  queueMicrotask(syncSettingsSheet);
  requestAnimationFrame(syncSettingsSheet);

  const openSettings = (ev?: Event): void => {
    const t = ev?.currentTarget;
    void openSettingsDialog(t instanceof HTMLElement ? t : null);
  };
  document.getElementById('btn-settings')?.addEventListener('k3-click', openSettings);
  document.getElementById('home-thoughtful-settings')?.addEventListener('k3-click', openSettings);

  const flashToggle = (labelKey: string, on: boolean): void => {
    void showFlash(
      t('playground.settings.flash.toggle', {
        label: t(labelKey),
        state: t(on ? 'playground.settings.flash.on' : 'playground.settings.flash.off'),
      }),
    );
  };

  document.getElementById('settings-theme-group')?.addEventListener('k3-change', (e) => {
    const btn = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const mode = btn?.getAttribute('data-settings-theme');
    if (mode === 'light' || mode === 'dark' || mode === 'auto' || mode === 'system') {
      setThemeMode(mode);
      void showFlash(
        t('playground.settings.flash.theme', { value: t(`playground.ctrl.theme.${mode}`) }),
      );
    }
  });

  document.getElementById('settings-amoled')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean' || selected === amoledOn) return;
    amoledOn = selected;
    applyThemePersist();
    flashToggle('playground.ctrl.amoled', selected);
  });

  document.getElementById('btn-settings-save')?.addEventListener('k3-click', () => {
    const dlg = settingsDialog();
    if (dlg && typeof dlg.hide === 'function') void dlg.hide('user');
  });

  /* Color spec — filter chips (same pattern as variant / contrast). */
  document.getElementById('settings-spec-group')?.addEventListener('k3-change', (e) => {
    const chip = settingsChangeTarget(e, 'data-settings-spec');
    const v = chip?.getAttribute('data-settings-spec') ?? chip?.getAttribute('value');
    if (v !== '2021' && v !== '2025' && v !== '2026') return;
    if (v === colorSpec) return;
    colorSpec = v;
    colorVariant = coerceVariantForSpec(colorVariant, v);
    applyThemePersist();
    void showFlash(
      v === '2026'
        ? t('playground.settings.flash.specCmf', { value: t('playground.ctrl.spec.2026') })
        : t('playground.settings.flash.spec', { value: t(`playground.ctrl.spec.${v}`) }),
    );
  });

  /* Color variant (settings sheet) — filter chips (sujay-style select + check). */
  document.getElementById('settings-variant-group')?.addEventListener('k3-change', (e) => {
    const chip = settingsChangeTarget(e, 'data-settings-variant');
    const next = parseColorVariant(
      chip?.getAttribute('data-settings-variant') ?? chip?.getAttribute('value'),
    );
    if (!isVariantValidForSpec(next, colorSpec)) return;
    if (next === colorVariant) return;
    colorVariant = next;
    applyThemePersist();
    void showFlash(
      t('playground.settings.flash.variant', {
        value: t(`playground.ctrl.variant.${next}`),
      }),
    );
  });

  document.getElementById('settings-secondary-seed')?.addEventListener('input', (e) => {
    applySecondarySeedHex((e.target as HTMLInputElement).value);
  });

  document.getElementById('settings-contrast-group')?.addEventListener('k3-change', (e) => {
    const chip = settingsChangeTarget(e, 'data-settings-contrast');
    contrastLevel = parseContrast(
      chip?.getAttribute('data-settings-contrast') ?? chip?.getAttribute('value'),
    );
    applyThemePersist();
    void showFlash(
      t('playground.settings.flash.contrast', {
        value: t(`playground.ctrl.contrast.${contrastLevel}`),
      }),
    );
  });

  const onMotionSchemePick = (attr: 'data-settings-motion' | 'data-motion-scheme') =>
    (e: Event) => {
      const chip = settingsChangeTarget(e, attr);
      const scheme = chip?.getAttribute(attr) ?? chip?.getAttribute('value');
      if (scheme === 'expressive' || scheme === 'standard' || scheme === 'fluid') {
        setMotionScheme(scheme);
        refreshMotionSpringChart();
        void showFlash(
          t('playground.settings.flash.motion', {
            value: t(`playground.ctrl.motion.${scheme}`),
          }),
        );
      }
    };
  document
    .getElementById('settings-motion-group')
    ?.addEventListener('k3-change', onMotionSchemePick('data-settings-motion'));
  document
    .getElementById('motion-scheme-group')
    ?.addEventListener('k3-change', onMotionSchemePick('data-motion-scheme'));

  document.getElementById('settings-dir-group')?.addEventListener('k3-change', (e) => {
    const chip = settingsChangeTarget(e, 'data-settings-dir');
    const next = chip?.getAttribute('data-settings-dir') ?? chip?.getAttribute('value');
    if (next === 'ltr' || next === 'rtl') {
      setDocumentDir(next);
      void showFlash(
        t('playground.settings.flash.dir', { value: t(`playground.ctrl.dir.${next}`) }),
      );
    }
  });

  document.getElementById('settings-animations')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    animationsOn = selected;
    applyAnimationsPreference();
    void showFlash(t(selected ? 'playground.ctrl.motion.on' : 'playground.ctrl.motion.off'));
  });

  document.getElementById('settings-snow')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    shellSnowOn = selected;
    void applyShellSnow().then(() => {
      syncSettingsSheet();
      flashToggle('playground.ctrl.snow', selected);
    });
  });

  document.getElementById('settings-sparkle')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    shellSparkleOn = selected;
    void applyShellSparkle().then(() => {
      syncSparkleShellSwitches();
      syncSettingsSheet();
      flashToggle('playground.ctrl.sparkle', selected);
    });
  });

  document.getElementById('settings-container')?.addEventListener('k3-change', (e) => {
    if (!matchMedia(MQ_BODY_CONTAINER).matches) return;
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    containerOn = selected;
    docStore.set(DocKeys.uiContainer, containerOn);
    applyContainerLayout();
    rebuildGridOverlay();
    syncSettingsSheet();
    flashToggle('playground.ctrl.container', selected);
  });

  document.getElementById('settings-grid')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    gridOn = selected;
    docStore.set(DocKeys.uiGrid, gridOn);
    if (overlay) {
      overlay.hidden = !gridOn;
      if (gridOn) rebuildGridOverlay();
    }
    syncSettingsSheet();
    flashToggle('playground.ctrl.grid', selected);
  });

  document.getElementById('settings-audio')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    setAudioEnabled(selected);
    syncSettingsSheet();
    flashToggle('playground.ctrl.audio', selected);
  });

  document.getElementById('settings-music')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    setMusicEnabled(selected);
    syncSettingsSheet();
    flashToggle('playground.ctrl.music', selected);
  });

  mountSettingsMd2SeedPresets();
  wireSettingsFromImage();
  wireSettingsTabs();
  wireSettingsFontAxes();
  wireSettingsIconAxes();
  applyFontAxes(fontAxesState);
  applyIconAxes(iconAxesState);
  syncFontAxisControls();
  syncIconAxisControls();

  /** MD2 500 presets — apply + persist. */
  document.getElementById('settings-seed-presets')?.addEventListener(
    'click',
    (e) => {
      const btn = (e.target as HTMLElement | null)?.closest?.(
        '.settings-seed-preset[data-settings-seed]',
      );
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const hex = btn.getAttribute('data-settings-seed');
      if (!hex) return;
      playUiClick();
      /* Manual chromatic pick — remove any From-an-image selection. */
      clearSettingsFromImage();
      applySeedHex(hex);
      syncSettingsSheet();
      /* Replay select ring 3→6→3 (same as image samples). */
      document
        .querySelectorAll<HTMLElement>('.settings-seed-preset.is-active')
        .forEach((el) => {
          el.classList.remove('is-active');
          void el.offsetWidth;
          el.classList.add('is-active');
        });
      const tip = btn.closest('k3-tooltip') as HTMLElement & { content?: string } | null;
      const label =
        (typeof tip?.content === 'string' && tip.content.trim()) ||
        btn.getAttribute('aria-label') ||
        hex;
      void showFlash(t('playground.settings.flash.color', { value: label }));
    },
    true,
  );

  const docSearch = document.getElementById('doc-search') as HTMLElement & {
    value?: string;
    placeholder?: string;
  } | null;
  if (docSearch) docSearch.placeholder = t('playground.search.placeholder');
  docSearch?.addEventListener('k3-input', ((e: CustomEvent<{ value: string }>) => {
    const q = e.detail?.value ?? '';
    void updateDocSearchSuggestions(q);
  }) as EventListener);
  docSearch?.addEventListener('k3-clear', () => {
    void updateDocSearchSuggestions('');
  });

  wireCommandPalette();
}

/** Ctrl/Cmd+K command palette — jump to any catalog page + shell actions. */
function wireCommandPalette(): void {
  const palette = document.getElementById('shell-command-palette') as
    | (HTMLElement & {
        show?: () => Promise<boolean>;
        hide?: () => Promise<boolean>;
        items?: Array<{
          value: string;
          label: string;
          supporting?: string;
          icon?: string;
          shortcut?: string;
          group?: string;
          keywords?: string;
        }>;
      })
    | null;
  if (!palette || palette.dataset.wired === '1') return;
  palette.dataset.wired = '1';

  const rebuildItems = (): void => {
    const items: NonNullable<(typeof palette)['items']> = [
      {
        value: 'action:home',
        label: t('playground.command.home'),
        supporting: t('playground.command.home.blurb'),
        icon: 'home',
        shortcut: 'Alt+H',
        group: t('playground.command.group.actions'),
      },
      {
        value: 'action:settings',
        label: t('playground.command.settings'),
        supporting: t('playground.command.settings.blurb'),
        icon: 'settings',
        shortcut: 'Ctrl+,',
        group: t('playground.command.group.actions'),
      },
      {
        value: 'action:theme',
        label: t('playground.command.theme'),
        supporting: t('playground.command.theme.blurb'),
        icon: 'dark_mode',
        group: t('playground.command.group.actions'),
      },
    ];
    /* Both packs — label pack in supporting so filter finds k3ux from k3ui. */
    for (const c of DOC_COMPONENTS) {
      if (c.category === 'Styles' || c.category === 'Resources') continue;
      const pack = catalogEntryProduct(c);
      items.push({
        value: `nav:${pack}:${c.id}`,
        label: t(c.titleKey),
        supporting: `${t(c.blurbKey)} · ${pack}`,
        icon: iconForComponent(c.id, c.category) || 'widgets',
        group: `${c.category} · ${pack}`,
        keywords: `${c.id} ${pack}`,
      });
    }
    palette.items = items;
  };

  const goHome = (): void => {
    void palette.hide?.();
    location.hash = '#/home';
  };

  const goSettings = (): void => {
    void palette.hide?.();
    void openSettingsDialog();
  };

  palette.addEventListener('k3-command-select', ((e: CustomEvent<{ value?: string }>) => {
    const value = e.detail?.value ?? '';
    if (value === 'action:home') {
      goHome();
      return;
    }
    if (value === 'action:settings') {
      goSettings();
      return;
    }
    if (value === 'action:theme') {
      setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
      return;
    }
    /* nav:k3ui:card | nav:k3ux:card-holo */
    const nav = /^nav:(k3ui|k3ux):(.+)$/.exec(value);
    if (nav) {
      const pack = nav[1] as DocProduct;
      const id = nav[2]!;
      if (pack === 'k3ux') void ensureK3ux();
      location.hash = `#/${id}`;
    }
  }) as EventListener);

  void registry.registerAll(['k3-command-palette', 'k3-dialog', 'k3-kbd', 'k3-list-item']).then(() => {
    rebuildItems();
  });

  bindChords(
    document,
    {
      'control+k': () => {
        rebuildItems();
        void palette.show?.();
      },
      'meta+k': () => {
        rebuildItems();
        void palette.show?.();
      },
      /* Same chords as palette rows (Accueil / Réglages) */
      'alt+h': goHome,
      'control+,': goSettings,
      'meta+,': goSettings,
    },
    { ignoreFields: false, preventDefault: true },
  );
}

/**
 * Legacy npm / pnpm pill toggle (if any remain). Install samples now use
 * native `k3-codeblock` multi-tabs (NPM · PNPM) — no `.qs-tabs` needed.
 */
function wireQuickStartTabs(): void {
  document.querySelectorAll<HTMLElement>('.qs-tabs').forEach((tabs) => {
    const card = tabs.closest('.qs-card');
    if (!card) return;
    tabs.querySelectorAll<HTMLButtonElement>('.qs-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.qsTab;
        if (!id) return;
        selectTab(tabs, btn);
        card.querySelectorAll<HTMLElement>('[data-qs-panel]').forEach((panel) => {
          panel.hidden = panel.dataset.qsPanel !== id;
        });
      });
    });
  });
}

/**
 * HTML / CSS / JS code samples — event delegation so dynamically mounted
 * Usage blocks (mountUsageIfNeeded) work without re-binding.
 */
function wireCodeSamples(): void {
  document.addEventListener('click', (ev) => {
    const tab = (ev.target as Element | null)?.closest?.<HTMLButtonElement>('[data-code-tab]');
    if (tab) {
      const root = tab.closest<HTMLElement>('.code-sample');
      const tabs = root?.querySelector<HTMLElement>('.qs-tabs');
      const id = tab.dataset.codeTab;
      if (!root || !tabs || !id) return;
      selectTab(tabs, tab);
      root.querySelectorAll<HTMLElement>('[data-code-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.codePanel !== id;
      });
      return;
    }

    const copyBtn = (ev.target as Element | null)?.closest?.<HTMLButtonElement>('.code-copy');
    if (!copyBtn) return;
    const root = copyBtn.closest<HTMLElement>('.code-sample');
    if (!root) return;
    void (async () => {
      const panel = root.querySelector<HTMLElement>('[data-code-panel]:not([hidden])');
      const fromCodeblock =
        panel?.getAttribute('code') ||
        (panel as HTMLElement & { code?: string } | null)?.code ||
        '';
      const text =
        fromCodeblock ||
        panel?.querySelector('code')?.textContent ||
        panel?.textContent ||
        '';
      if (!text.trim()) return;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        return;
      }
      const prev = copyBtn.textContent;
      copyBtn.textContent = t('doc.usage.copied');
      window.setTimeout(() => {
        copyBtn.textContent = prev || t('doc.usage.copy');
      }, 1600);
    })();
  });
}

function syncColorSeedInputs(seed: string): void {
  const hex = normalizeHex(seed) ?? seed;
  document.querySelectorAll<HTMLInputElement>('.color-seed-input').forEach((input) => {
    input.value = hex;
  });
  document.querySelectorAll<HTMLInputElement>('.color-hex-input').forEach((input) => {
    if (document.activeElement === input) return;
    input.value = hex;
    input.classList.remove('is-invalid');
  });
}

function syncColorVariantButtons(): void {
  syncVariantAvailabilityForSpec();
  document.querySelectorAll<HTMLElement>('[data-color-variant]').forEach((btn) => {
    const v = btn.getAttribute('data-color-variant');
    (btn as HTMLElement & { selected?: boolean }).selected = v === colorVariant;
  });
}

function syncColorModeButtons(): void {
  const selected: 'light' | 'dark' =
    themeMode === 'dark' || themeMode === 'light'
      ? themeMode
      : resolvedIsDark()
        ? 'dark'
        : 'light';
  document.querySelectorAll<HTMLElement>('[data-color-mode]').forEach((btn) => {
    const v = btn.getAttribute('data-color-mode');
    (btn as HTMLElement & { selected?: boolean }).selected = v === selected;
  });
}

/**
 * Ephemeral playground feedback — always use snackbar (not custom toasts / alert).
 * @see .cursor/rules/playground-snackbar-flash.mdc
 */
async function showFlash(message: string, durationMs = 2000): Promise<void> {
  if (window.K3UI?.snackbar?.show) {
    await window.K3UI.snackbar.show({
      message,
      dismissible: true,
      duration: durationMs,
      queue: 'replace',
    });
    return;
  }
  await registry.register('k3-snackbar');
  const el = document.getElementById('app-snackbar') as
    | (HTMLElement & {
      duration: number | string;
      dismissible: boolean;
      action: string;
      queueBehavior?: string;
      show: () => Promise<boolean>;
    })
    | null;
  if (!el || typeof el.show !== 'function') return;
  el.textContent = message;
  el.duration = durationMs;
  el.dismissible = true;
  el.action = '';
  if (el.queueBehavior !== undefined) el.queueBehavior = 'replace';
  await el.show();
}

async function copyColorValue(value: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    /* still acknowledge — value may be selected manually */
  }
  await showFlash(t('doc.color-lab.copied', { value }));
}

function applySeedHex(hex: string): void {
  const next = normalizeHex(hex);
  if (!next) return;
  seeds[seedIdx] = next;
  /* Persist immediately so a reload mid-frame still keeps the pick */
  docStore.set(DocKeys.themeSeed, next);
  docStore.set(DocKeys.themeSeedIdx, seedIdx);
  syncColorSeedInputs(next);
  applyThemePersist();
}

/** Drop From-an-image UI + persistence (presets / HEX must not leave a stale image). */
let clearSettingsFromImageUi: (() => void) | null = null;

function clearSettingsFromImage(): void {
  clearSettingsFromImageUi?.();
}

type SavedFromImage = {
  seeds: string[];
  thumbnail: string;
  /** Built-in sample id when themed from a preset, else null. */
  sampleId?: string | null;
};

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

const SETTINGS_TAB_IDS = ['color', 'type', 'icons', 'motion', 'sound'] as const;

function syncSettingsTabsI18n(): void {
  const tabs = document.getElementById('settings-tabs') as
    | (HTMLElement & { labels?: string; icons?: string })
    | null;
  if (!tabs) return;
  tabs.labels = [
    t('playground.ctrl.settings.tab.color'),
    t('playground.ctrl.settings.tab.type'),
    t('playground.ctrl.settings.tab.icons'),
    t('playground.ctrl.settings.tab.motion'),
    t('playground.ctrl.settings.tab.sound'),
  ].join(',');
  tabs.icons = 'palette,title,apps,animation,volume_up';
}

function showSettingsTab(index: number): void {
  const i = Math.max(0, Math.min(SETTINGS_TAB_IDS.length - 1, index));
  SETTINGS_TAB_IDS.forEach((id, idx) => {
    const panel = document.getElementById(`settings-tab-${id}`);
    if (!panel) return;
    panel.hidden = idx !== i;
  });
}

function wireSettingsTabs(): void {
  const tabs = document.getElementById('settings-tabs') as
    | (HTMLElement & { index?: number })
    | null;
  if (!tabs || tabs.dataset.wired === '1') return;
  tabs.dataset.wired = '1';
  syncSettingsTabsI18n();
  showSettingsTab(tabs.index ?? 0);
  tabs.addEventListener('k3-change', ((e: CustomEvent<{ index?: number }>) => {
    const index = e.detail?.index;
    if (typeof index !== 'number') return;
    showSettingsTab(index);
  }) as EventListener);

  document.getElementById('btn-settings-color-reset')?.addEventListener('k3-click', () => {
    resetColorDefaults();
    syncSettingsSheet();
    void showFlash(t('playground.ctrl.settings.color.reset'));
  });
  document.getElementById('btn-settings-motion-reset')?.addEventListener('k3-click', () => {
    resetMotionDefaults();
    void showFlash(t('playground.ctrl.settings.motion.reset'));
  });
  document.getElementById('btn-settings-sound-reset')?.addEventListener('k3-click', () => {
    resetSoundDefaults();
    void showFlash(t('playground.ctrl.settings.sound.reset'));
  });
  document.getElementById('btn-settings-icons-reset')?.addEventListener('k3-click', () => {
    iconAxesState = resetIconAxes();
    syncIconAxisControls();
    syncSettingsSheet();
    void showFlash(t('playground.ctrl.settings.icons.reset'));
  });
}

function formatFontAxisValue(id: FontAxisId, value: number): string {
  if (id === 'slnt') return Number(value.toFixed(1)).toString();
  return String(Math.round(value));
}

function syncFontAxisControls(): void {
  for (const meta of FONT_AXIS_META) {
    const value = fontAxesState[meta.id];
    const slider = document.getElementById(`settings-font-${meta.id}`) as
      | (HTMLElement & { value?: number })
      | null;
    if (slider && document.activeElement !== slider) {
      slider.value = value;
    }
    document
      .querySelectorAll<HTMLElement>(`[data-font-axis-value="${meta.id}"]`)
      .forEach((el) => {
        el.textContent = formatFontAxisValue(meta.id, value);
      });
  }
}

function setFontAxis(id: FontAxisId, raw: number): void {
  const next = normalizeFontAxes({ ...fontAxesState, [id]: raw });
  if (next[id] === fontAxesState[id]) {
    syncFontAxisControls();
    return;
  }
  fontAxesState = next;
  persistFontAxes(fontAxesState);
  applyFontAxes(fontAxesState);
  syncFontAxisControls();
  syncSettingsSheet();
}

function wireSettingsFontAxes(): void {
  const host = document.getElementById('settings-font-axes');
  if (!host || host.dataset.wired === '1') return;
  host.dataset.wired = '1';

  const onSlider = (e: Event): void => {
    const el = e.currentTarget as HTMLElement & { value?: number };
    const id = el.getAttribute('data-font-axis') as FontAxisId | null;
    if (!id || !FONT_AXIS_META.some((m) => m.id === id)) return;
    const value = typeof el.value === 'number' ? el.value : Number(el.value);
    if (!Number.isFinite(value)) return;
    setFontAxis(id, value);
  };

  host.querySelectorAll<HTMLElement>('[data-font-axis]').forEach((slider) => {
    slider.addEventListener('k3-input', onSlider);
    slider.addEventListener('k3-change', onSlider);
  });

  document.getElementById('btn-settings-font-reset')?.addEventListener('k3-click', () => {
    fontAxesState = resetFontAxes();
    syncFontAxisControls();
    syncSettingsSheet();
    void showFlash(t('playground.ctrl.settings.font.reset'));
  });
}

function syncIconAxisControls(): void {
  for (const meta of ICON_AXIS_META) {
    const value = iconAxesState[meta.id];
    document
      .querySelectorAll<HTMLElement>(`[data-icon-axis-value="${meta.id}"]`)
      .forEach((el) => {
        el.textContent = String(value);
      });
    if (meta.id === 'FILL') {
      const sw = document.getElementById('settings-icon-FILL') as
        | (HTMLElement & { selected?: boolean })
        | null;
      if (sw) sw.selected = value === 1;
      continue;
    }
    const slider = document.getElementById(`settings-icon-${meta.id}`) as
      | (HTMLElement & { value?: number })
      | null;
    if (slider && document.activeElement !== slider) slider.value = value;
  }
}

function setIconAxis(id: IconAxisId, raw: number): void {
  const next = normalizeIconAxes({ ...iconAxesState, [id]: raw });
  if (next[id] === iconAxesState[id]) {
    syncIconAxisControls();
    return;
  }
  iconAxesState = next;
  persistIconAxes(iconAxesState);
  applyIconAxes(iconAxesState);
  syncIconAxisControls();
}

function wireSettingsIconAxes(): void {
  const host = document.getElementById('settings-icon-axes');
  if (!host || host.dataset.wired === '1') return;
  host.dataset.wired = '1';

  const onSlider = (e: Event): void => {
    const el = e.currentTarget as HTMLElement & { value?: number };
    const id = el.getAttribute('data-icon-axis') as IconAxisId | null;
    if (!id || id === 'FILL' || !ICON_AXIS_META.some((m) => m.id === id)) return;
    const value = typeof el.value === 'number' ? el.value : Number(el.value);
    if (!Number.isFinite(value)) return;
    setIconAxis(id, value);
  };

  host.querySelectorAll<HTMLElement>('k3-slider[data-icon-axis]').forEach((slider) => {
    slider.addEventListener('k3-input', onSlider);
    slider.addEventListener('k3-change', onSlider);
  });

  document.getElementById('settings-icon-FILL')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    setIconAxis('FILL', selected ? 1 : 0);
  });
}

/** Personalize — custom HEX + extract Material seeds from a local image. */
function wireSettingsFromImage(): void {
  const btn = document.getElementById('settings-seed-from-image');
  const input = document.getElementById(
    'settings-seed-image-input',
  ) as HTMLInputElement | null;
  const status = document.getElementById('settings-seed-from-image-status');
  const palette = document.getElementById('settings-seed-from-image-palette');
  const samples = document.getElementById('settings-seed-from-image-samples');
  const hexInput = document.getElementById(
    'settings-seed-hex',
  ) as HTMLInputElement | null;
  if (!btn || !input || btn.dataset.wired === '1') return;
  btn.dataset.wired = '1';

  const setStatus = (msg: string, show: boolean): void => {
    if (!status) return;
    status.hidden = !show;
    status.textContent = msg;
  };

  const setActiveSample = (sampleId: string | null): void => {
    samples
      ?.querySelectorAll<HTMLElement>('.settings-seed-from-image__sample')
      .forEach((el) => {
        const on = !!sampleId && el.getAttribute('data-settings-sample') === sampleId;
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
        /* Restart 3→6→3 ring (same keyframes as FAB Tab focus). */
        el.classList.remove('is-active');
        if (!on) return;
        void el.offsetWidth;
        el.classList.add('is-active');
      });
  };

  const clearFromImage = (): void => {
    docStore.remove(DocKeys.themeFromImage);
    setActiveSample(null);
    renderPalette([], '');
    setStatus('', false);
  };
  clearSettingsFromImageUi = clearFromImage;

  const renderPalette = (
    hexes: string[],
    active: string,
    thumbnail?: string | null,
  ): void => {
    if (!palette) return;
    const has = hexes.length > 0;
    palette.hidden = !has;
    if (!has) {
      palette.replaceChildren();
      return;
    }
    palette.setAttribute(
      'aria-label',
      t('playground.ctrl.settings.fromImage.palette'),
    );
    const clearLabel = escapeAttr(t('playground.ctrl.settings.fromImage.clear'));
    const thumbHtml = thumbnail
      ? `<div class="settings-seed-from-image__source"><img class="settings-seed-from-image__thumb" src="${escapeAttr(thumbnail)}" alt="${escapeAttr(t('playground.ctrl.settings.fromImage.thumb'))}" width="64" height="64" /><button type="button" class="settings-seed-from-image__clear k3-focus-ring" data-settings-from-image-clear aria-label="${clearLabel}"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="close" aria-hidden="true"></span></button></div>`
      : '';
    const swatches = hexes
      .map((hex) => {
        const on = hex.toUpperCase() === active.toUpperCase();
        return `<button type="button" class="settings-seed-from-image__swatch k3-focus-ring${on ? ' is-active' : ''}" data-settings-seed="${hex}" style="--preset:${hex}" aria-label="${hex}" aria-pressed="${on ? 'true' : 'false'}"></button>`;
      })
      .join('');
    palette.innerHTML = `${thumbHtml}${swatches}`;
  };

  const applyExtracted = (
    extracted: string[],
    thumbnail: string,
    sampleId: string | null,
  ): void => {
    const primary = extracted[0]!;
    applySeedHex(primary);
    if (extracted[1] && colorVariant === 'cmf') {
      applySecondarySeedHex(extracted[1]);
    }
    const payload: SavedFromImage = { seeds: extracted, thumbnail, sampleId };
    docStore.set(DocKeys.themeFromImage, payload);
    setActiveSample(sampleId);
    syncSettingsSheet();
    renderPalette(extracted, primary, thumbnail);
    setStatus(t('playground.ctrl.settings.fromImage.done'), true);
    void showFlash(t('playground.settings.flash.color', { value: primary }));
  };

  const extractFromBlob = async (
    blob: Blob,
    sampleId: string | null,
    thumbUrl?: string,
  ): Promise<void> => {
    setStatus(t('playground.ctrl.settings.fromImage.reading'), true);
    try {
      const { themeSeedsFromImage } = await import('./theme-from-image.js');
      const { seeds: extracted, thumbnail } = await themeSeedsFromImage(blob);
      applyExtracted(extracted, thumbUrl ?? thumbnail, sampleId);
    } catch {
      setStatus(t('playground.ctrl.settings.fromImage.error'), true);
    }
  };

  /* Restore last extraction (thumbnail left of the 4 seeds). */
  const saved = docStore.get<SavedFromImage | null>(DocKeys.themeFromImage, null);
  if (saved?.seeds?.length) {
    const active = normalizeHex(seeds[seedIdx] ?? '') ?? saved.seeds[0]!;
    renderPalette(saved.seeds, active, saved.thumbnail);
    setActiveSample(saved.sampleId ?? null);
    if (saved.thumbnail || saved.seeds.length) {
      setStatus(t('playground.ctrl.settings.fromImage.done'), true);
    }
  }

  btn.addEventListener('k3-click', () => input.click());
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    void extractFromBlob(file, null);
  });

  samples?.addEventListener('click', (e) => {
    const sample = (e.target as HTMLElement | null)?.closest?.(
      '.settings-seed-from-image__sample[data-settings-sample-src]',
    );
    if (!sample) return;
    const src = sample.getAttribute('data-settings-sample-src');
    const sampleId = sample.getAttribute('data-settings-sample');
    if (!src || !sampleId) return;
    playUiClick();
    void fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error('sample fetch failed');
        return res.blob();
      })
      .then((blob) => extractFromBlob(blob, sampleId, src))
      .catch(() => {
        setStatus(t('playground.ctrl.settings.fromImage.error'), true);
      });
  });

  palette?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest?.('[data-settings-from-image-clear]')) {
      clearFromImage();
      return;
    }
    const swatch = target?.closest?.(
      '.settings-seed-from-image__swatch[data-settings-seed]',
    );
    if (!swatch) return;
    const hex = swatch.getAttribute('data-settings-seed');
    if (!hex) return;
    playUiClick();
    applySeedHex(hex);
    syncSettingsSheet();
    palette
      .querySelectorAll<HTMLElement>('.settings-seed-from-image__swatch')
      .forEach((el) => {
        const on =
          el.getAttribute('data-settings-seed')?.toUpperCase() === hex.toUpperCase();
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
        el.classList.remove('is-active');
        if (!on) return;
        void el.offsetWidth;
        el.classList.add('is-active');
      });
    void showFlash(t('playground.settings.flash.color', { value: hex }));
  });

  /* Dedicated settings HEX field (also covered by .color-hex-input in wireColorLab). */
  if (hexInput && hexInput.dataset.settingsHexWired !== '1') {
    hexInput.dataset.settingsHexWired = '1';
    const commit = () => {
      const next = normalizeHex(hexInput.value);
      if (!next) {
        hexInput.classList.add('is-invalid');
        return;
      }
      hexInput.classList.remove('is-invalid');
      clearSettingsFromImage();
      applySeedHex(next);
      syncSettingsSheet();
    };
    hexInput.addEventListener('change', commit);
    hexInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commit();
      }
    });
  }

  const swatchInput = document.getElementById(
    'settings-seed-swatch',
  ) as HTMLInputElement | null;
  if (swatchInput && swatchInput.dataset.settingsSwatchWired !== '1') {
    swatchInput.dataset.settingsSwatchWired = '1';
    swatchInput.addEventListener('input', () => {
      const next = normalizeHex(swatchInput.value);
      if (!next) return;
      clearSettingsFromImage();
      applySeedHex(next);
      syncSettingsSheet();
    });
  }
}

function wireColorLab(): void {
  syncColorSeedInputs(seeds[seedIdx] ?? '#3F51B5');
  syncColorVariantButtons();
  syncColorModeButtons();
  syncSecondarySeedUi();

  document.querySelectorAll<HTMLInputElement>('.color-seed-input').forEach((input) => {
    if (input.dataset.wired === '1') return;
    input.dataset.wired = '1';
    input.addEventListener('input', () => {
      clearSettingsFromImage();
      applySeedHex(input.value);
    });
  });

  document.querySelectorAll<HTMLInputElement>('.color-hex-input').forEach((input) => {
    if (input.dataset.wired === '1') return;
    input.dataset.wired = '1';
    const commit = () => {
      const next = normalizeHex(input.value);
      if (!next) {
        input.classList.add('is-invalid');
        return;
      }
      input.classList.remove('is-invalid');
      clearSettingsFromImage();
      applySeedHex(next);
    };
    input.addEventListener('change', commit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commit();
      }
    });
    input.addEventListener('input', () => {
      const next = normalizeHex(input.value);
      input.classList.toggle('is-invalid', input.value.trim().length > 0 && !next);
      if (next) applySeedHex(next);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-color-variant]').forEach((btn) => {
    if (btn.dataset.wired === '1') return;
    btn.dataset.wired = '1';
    btn.addEventListener('click', () => {
      const v = parseColorVariant(btn.getAttribute('data-color-variant'));
      if (!isVariantValidForSpec(v, colorSpec)) return;
      colorVariant = v;
      syncColorVariantButtons();
      syncSecondarySeedUi();
      applyThemePersist();
    });
  });

  document.querySelectorAll<HTMLInputElement>('.color-secondary-seed-input').forEach((input) => {
    if (input.dataset.wired === '1') return;
    input.dataset.wired = '1';
    input.addEventListener('input', () => applySecondarySeedHex(input.value));
  });

  document.querySelectorAll<HTMLInputElement>('.color-secondary-hex-input').forEach((input) => {
    if (input.dataset.wired === '1') return;
    input.dataset.wired = '1';
    const commit = () => {
      const next = normalizeHex(input.value);
      if (!next) {
        input.classList.add('is-invalid');
        return;
      }
      input.classList.remove('is-invalid');
      applySecondarySeedHex(next);
    };
    input.addEventListener('change', commit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commit();
      }
    });
    input.addEventListener('input', () => {
      const next = normalizeHex(input.value);
      input.classList.toggle('is-invalid', input.value.trim().length > 0 && !next);
      if (next) applySecondarySeedHex(next);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-color-mode]').forEach((btn) => {
    if (btn.dataset.wired === '1') return;
    btn.dataset.wired = '1';
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-color-mode');
      if (mode !== 'light' && mode !== 'dark') return;
      setThemeMode(mode);
      syncColorModeButtons();
    });
  });

  if (!document.documentElement.dataset.colorCopyWired) {
    document.documentElement.dataset.colorCopyWired = '1';
    document.addEventListener('click', (e) => {
      const target = (e.target as Element | null)?.closest?.('.color-copy-target') as
        | HTMLElement
        | null;
      if (!target) return;
      e.preventDefault();
      const preferVar = (e as MouseEvent).altKey;
      const value = preferVar
        ? (target.dataset.copyVar ?? target.dataset.copyHex ?? '')
        : (target.dataset.copyHex ?? target.dataset.copyVar ?? '');
      if (value) void copyColorValue(value);
    });
  }
}

/** Per-page demo wiring (sheets, dialogs, colors variants, …). */
function wireDemoPages(): void {
  void import('./gestures-demo.js').then((m) => m.wireUtilityDemos());
  wireColorLab();
  wireButtonPillDemos();
  wireMeetToolbarDemo();
  wireDrawerLayoutDemo();
  wireA11yShowcase();
  wireArrowPadGridDemos();
  wireDatePickerDemo();

  /* Toggle demos use the `toggle` attribute — no manual selected wiring. */
  wireSliderLab();
  wireProgressLab();
  wireCountdownLab();
  wireCarouselLab();
  wireConfettiDemo();
  wireSnowDemo();
  wireFireworkDemo();
  wireTextBounceDemo();
  wireTextScrambleDemo();
  wireChartDemos();
  wireAudioPlayerDemoRights();
  void import('./text-field-stepper-demo.js').then((m) => m.wireTextFieldStepperDemo());
}

/** Date picker demos — modal open, year bounds, weekday blackout (Noph coverage). */
function wireDatePickerDemo(): void {
  const page = document.getElementById('page-date-picker');
  if (!page || page.dataset.dpWired) return;
  page.dataset.dpWired = '1';

  type DpEl = HTMLElement & {
    show: (anchor?: HTMLElement | null) => Promise<boolean>;
    value: string;
    minDate: string;
    maxDate: string;
    blackoutDates: ((d: { year: number; month: number; day: number }) => boolean) | null;
  };

  const y = new Date().getFullYear();
  const bound = document.getElementById('dp-bound') as DpEl | null;
  if (bound) {
    bound.minDate = `${y}-01-01`;
    bound.maxDate = `${y}-12-31`;
  }

  const blackout = document.getElementById('dp-blackout') as DpEl | null;
  if (blackout) {
    const today = new Date();
    const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    blackout.minDate = iso;
    blackout.blackoutDates = (d) => {
      const wd = new Date(d.year, d.month - 1, d.day).getDay();
      return wd === 0 || wd === 6;
    };
  }

  const modal = document.getElementById('dp-modal') as DpEl | null;
  const openBtn = document.getElementById('dp-modal-open');
  const valueEl = document.getElementById('dp-modal-value');
  openBtn?.addEventListener('k3-click', () => void modal?.show(openBtn));
  openBtn?.addEventListener('click', () => void modal?.show(openBtn));
  modal?.addEventListener('k3-change', ((e: CustomEvent<{ value?: string }>) => {
    if (valueEl) valueEl.textContent = e.detail?.value || '—';
  }) as EventListener);
}

/** Coverflow playground — one stage; connected opts + lightbox/flip mode. */
function wireCoverflowDemo(): void {
  const page = document.getElementById('page-coverflow');
  if (!page || page.dataset.coverflowWired) return;

  type FlowEl = HTMLElement & {
    arrows: boolean;
    bullets: boolean;
    noReflection: boolean;
    mode: 'loop' | 'bounded';
    lightbox: boolean;
    fullWidth: boolean;
    effect: 'coverflow' | 'slide';
    orientation: 'horizontal' | 'vertical';
    index: number;
  };
  type GroupEl = HTMLElement & { selectedValues: () => string[] };

  const flow = document.getElementById('coverflow-demo') as FlowEl | null;
  const opts = document.getElementById('cf-opts') as GroupEl | null;
  const mode = document.getElementById('cf-mode') as GroupEl | null;
  const width = document.getElementById('cf-width') as GroupEl | null;
  const effect = document.getElementById('cf-effect') as GroupEl | null;
  const orient = document.getElementById('cf-orient') as GroupEl | null;
  if (!flow || !opts || !mode || !width || !effect || !orient) return;
  page.dataset.coverflowWired = '1';

  const scenes = [
    { id: 'alpine-dawn', alt: 'Alpine dawn' },
    { id: 'coffee', alt: 'Espresso cup' },
    { id: 'night-aurora', alt: 'Northern lights' },
    { id: 'desert-dunes', alt: 'Desert dunes' },
    { id: 'cat', alt: 'Tabby cat' },
    { id: 'ocean-dusk', alt: 'Sunset over the ocean' },
    { id: 'misty-forest', alt: 'Misty pine forest' },
    { id: 'rocket', alt: 'Rocket on the launch pad' },
    { id: 'lake-reflection', alt: 'Mountain lake' },
    { id: 'deep-field', alt: 'Hubble deep field' },
  ] as const;

  const thumb = (id: string) => `/coverflow/${id}.webp`;
  const full = (id: string) => `/coverflow/full/${id}.webp`;

  const fill = (kind: 'lightbox' | 'flip'): void => {
    const keep = flow.index;
    const nodes = scenes.map((scene, i) => {
      const item = document.createElement('k3-coverflow-item');
      const front = document.createElement('img');
      front.decoding = 'async';
      front.width = 448;
      front.height = 448;
      front.alt = scene.alt;
      front.src = thumb(scene.id);
      if (i === 0) front.fetchPriority = 'high';
      else front.loading = 'lazy';
      item.append(front);
      if (kind === 'lightbox') {
        item.setAttribute('href', full(scene.id));
      } else {
        item.setAttribute('flip', '');
        const back = document.createElement('img');
        back.slot = 'back';
        back.loading = 'lazy';
        back.decoding = 'async';
        back.width = 448;
        back.height = 448;
        back.alt = '';
        const next = scenes[(i + 1) % scenes.length]!;
        back.src = thumb(next.id);
        item.append(back);
      }
      return item;
    });
    flow.replaceChildren(...nodes);
    flow.lightbox = kind === 'lightbox';
    flow.index = Math.min(keep, scenes.length - 1);
  };

  const applyOpts = (): void => {
    const values = new Set(opts.selectedValues());
    flow.arrows = values.has('arrows');
    flow.bullets = values.has('bullets');
    flow.noReflection = !values.has('shadow');
    flow.mode = values.has('loop') ? 'loop' : 'bounded';
  };

  const applyWidth = (): void => {
    flow.fullWidth = width.selectedValues().includes('full');
  };

  const applyEffect = (): void => {
    const slide = effect.selectedValues().includes('slide');
    flow.classList.toggle('coverflow-slide-demo', slide);
    flow.effect = slide ? 'slide' : 'coverflow';
  };

  const applyOrient = (): void => {
    const vertical = orient.selectedValues().includes('vertical');
    flow.classList.toggle('coverflow-vertical-demo', vertical);
    flow.orientation = vertical ? 'vertical' : 'horizontal';
  };

  const applyMode = (): void => {
    const values = mode.selectedValues();
    fill(values.includes('flip') ? 'flip' : 'lightbox');
    applyOpts();
    applyWidth();
    applyEffect();
    applyOrient();
  };

  opts.addEventListener('k3-change', applyOpts);
  mode.addEventListener('k3-change', applyMode);
  width.addEventListener('k3-change', applyWidth);
  effect.addEventListener('k3-change', applyEffect);
  orient.addEventListener('k3-change', applyOrient);
  applyMode();
}

/**
 * Carousel multi-browse demo — selector sets how many items are visible at once
 * (3 / 4 / 5 / 6 / all) by tuning `item-width`. All slides stay in the pool so
 * loop / arrows / indicators keep working.
 */
function wireCarouselLab(): void {
  const page = document.getElementById('page-carousel');
  if (!page || page.dataset.carouselWired) return;

  type SelectEl = HTMLElement & { value: string };
  type CarouselEl = HTMLElement & { itemWidth: number; index: number };
  const select = document.getElementById('carousel-count-select') as SelectEl | null;
  const carousel = document.getElementById('carousel-multi-demo') as CarouselEl | null;
  if (!select || !carousel) return;
  page.dataset.carouselWired = '1';

  const DEFAULT_ITEM_WIDTH = 186;
  const GAP = 8;

  const viewportWidth = (): number => {
    const scroller = carousel.shadowRoot?.querySelector('.scroller') as HTMLElement | null;
    const w = scroller?.clientWidth || carousel.clientWidth;
    return Math.max(1, w);
  };

  /** Preferred large width so ~`slots` keyline items fill the multi-browse viewport. */
  const itemWidthForSlots = (slots: number): number => {
    const vw = viewportWidth();
    /* multi-browse ≈ N-2 larges + 1 medium + 1 small (fallback: N-1 larges + 1 small). */
    const small = 48;
    const largeCount = Math.max(1, slots - 2);
    const width = (vw - small - largeCount * GAP) / largeCount;
    return Math.round(Math.max(72, Math.min(vw * 0.9, width)));
  };

  const apply = (): void => {
    const raw = select.value || 'all';
    if (raw === 'all') {
      carousel.itemWidth = DEFAULT_ITEM_WIDTH;
    } else {
      const slots = Math.max(3, Math.min(6, Number(raw) || 3));
      carousel.itemWidth = itemWidthForSlots(slots);
    }
    carousel.index = 0;
  };

  select.addEventListener('k3-change', apply);
  window.addEventListener('resize', () => {
    if ((select.value || 'all') !== 'all') apply();
  });
}

/** Humanize a pattern id for tooltips (`circle-zebra` → `Circle zebra`, `frame14` → `Frame 14`). */
function wireCountdownLab(): void {
  const page = document.getElementById('page-countdown');
  if (!page || page.dataset.countdownWired) return;
  page.dataset.countdownWired = '1';

  type FieldEl = HTMLElement & { value: string };
  type CountdownEl = HTMLElement & {
    endDate: string | null;
    reset: () => void;
    start: () => void;
  };

  const field = document.getElementById('countdown-end-input') as FieldEl | null;
  const countdown = document.getElementById('countdown-lab') as CountdownEl | null;
  if (!field || !countdown) return;

  const pad = (n: number): string => String(n).padStart(2, '0');
  const toLocalValue = (d: Date): string =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

  const applyEnd = (localValue: string, start = true): void => {
    if (!localValue) return;
    const ts = new Date(localValue).getTime();
    if (!Number.isFinite(ts)) return;
    countdown.endDate = new Date(ts).toISOString();
    /* The lab boots before its page registers k3-countdown — start once upgraded */
    if (start) void customElements.whenDefined('k3-countdown').then(() => countdown.start());
  };

  /* Default target: +2 hours from now */
  const initial = new Date(Date.now() + 2 * 60 * 60 * 1000);
  field.value = toLocalValue(initial);
  applyEnd(field.value, true);

  const onField = (): void => applyEnd(field.value, true);
  field.addEventListener('k3-input', onField);
  field.addEventListener('k3-change', onField);
  field.addEventListener('input', onField);
  field.addEventListener('change', onField);
}

/**
 * Demo-only: block share / download (copyright) and flash a snackbar instead.
 * Component still emits cancelable `k3-share` / `k3-download`.
 */
function wireAudioPlayerDemoRights(): void {
  const page = document.getElementById('page-audio-player');
  if (!page || page.dataset.audioRightsWired) return;
  page.dataset.audioRightsWired = '1';

  const block = (kind: 'share' | 'download') => (e: Event) => {
    e.preventDefault();
    void showFlash(
      kind === 'share'
        ? t('doc.audio-player.demo.shareDisabled')
        : t('doc.audio-player.demo.downloadDisabled'),
      2800,
    );
  };

  page.querySelectorAll('k3-audio-player').forEach((player) => {
    player.addEventListener('k3-share', block('share'));
    player.addEventListener('k3-download', block('download'));
  });
}

/** Text bounce — loop switch + replay. */
function wireTextBounceDemo(): void {
  const page = document.getElementById('page-text-bounce');
  if (!page || page.dataset.textBounceWired) return;
  page.dataset.textBounceWired = '1';
  const bounce = document.getElementById('demo-text-bounce') as
    | (HTMLElement & { loop: boolean; play: () => void; restart: () => void })
    | null;
  const loopSw = document.getElementById('text-bounce-loop') as
    | (HTMLElement & { selected: boolean })
    | null;
  const replay = document.getElementById('text-bounce-replay');
  loopSw?.addEventListener('k3-change', ((e: CustomEvent<{ selected?: boolean }>) => {
    if (!bounce) return;
    bounce.loop = !!e.detail?.selected;
    bounce.play();
  }) as EventListener);
  replay?.addEventListener('k3-click', () => bounce?.restart());
}

/** Halftone lab — every control drives the live print (bound on first visit). */
let halftoneLabWired = false;
function wireHalftoneLab(): void {
  const lab = document.getElementById('halftone-lab') as
    | (HTMLElement & Record<string, unknown> & { download(name?: string): Promise<void> })
    | null;
  if (!lab || halftoneLabWired) return;
  halftoneLabWired = true;
  const on = (id: string, type: string, apply: (detail: Record<string, unknown>) => void): void => {
    const el = document.getElementById(id);
    el?.addEventListener(type, (e) => {
      if (e.target !== el) return;
      apply(((e as CustomEvent).detail ?? {}) as Record<string, unknown>);
    });
  };
  const value = (prop: string) => (d: Record<string, unknown>) => {
    if (d.value !== undefined) lab[prop] = d.value;
  };
  const num = (prop: string) => (d: Record<string, unknown>) => {
    const n = Number(d.value);
    if (Number.isFinite(n)) lab[prop] = n;
  };
  on('ht-preset', 'k3-change', value('preset'));
  on('ht-shape', 'k3-change', value('shape'));
  for (const [id, prop] of [
    ['ht-size', 'size'],
    ['ht-contrast', 'contrast'],
    ['ht-misregistration', 'misregistration'],
    ['ht-angle', 'angle'],
    ['ht-grain', 'grain'],
    ['ht-dotgain', 'dotGain'],
  ] as const) {
    on(id, 'k3-input', num(prop));
    on(id, 'k3-change', num(prop));
  }
  on('ht-animated', 'k3-change', (d) => void (lab.animated = !!d.selected));
  on('ht-light', 'k3-change', (d) => void (lab.tone = d.selected ? 'light' : 'dark'));
  document.getElementById('ht-download')?.addEventListener('k3-click', () => void lab.download('k3ui-halftone.png'));
}

/** Holo card — connected group switches foil model (prism + add-on foils; Golden/Silver use secret). */
let holoCardDemoWired = false;
function wireHoloCardDemo(): void {
  if (holoCardDemoWired) return;
  holoCardDemoWired = true;

  type HoloModel = {
    effect: string;
    layout: 'portrait' | 'landscape';
    maxRotate: number;
    src: string;
    width: number;
    height: number;
    altKey: string;
  };

  const cardModel = (
    effect: string,
    src = '/cards/cristal-aurore.svg',
    altKey = 'doc.card-holo.alt.crystal',
  ): HoloModel => ({ effect, layout: 'portrait', maxRotate: 15, src, width: 630, height: 880, altKey });

  /* prism is built in; the other foils come from addons/holo-effects (secret = Golden / Silver art) */
  const models: Record<string, HoloModel> = {
    'prism-card': cardModel('prism'),
    ...Object.fromEntries(
      ['holo', 'reverse', 'cosmos', 'rainbow', 'rainbow-alt', 'v', 'vmax', 'vstar', 'full-art', 'shiny', 'radiant', 'full-art-wave'].map(
        (effect) => [`${effect}-card`, cardModel(effect)],
      ),
    ),
    'golden-card': cardModel('secret', '/cards/cristal-or.svg', 'doc.card-holo.alt.gold'),
    'silver-card': cardModel('secret', '/cards/cristal-argent.svg', 'doc.card-holo.alt.silver'),
  };

  const card = document.getElementById('demo-holo-card') as
    | (HTMLElement & { effect: string; maxRotate: number })
    | null;
  const img = document.getElementById('demo-holo-img') as HTMLImageElement | null;
  const group = document.getElementById('demo-holo-model');
  if (!card || !img || !group) return;

  const apply = (id: string): void => {
    const model = models[id] ?? models['prism-card'];
    if (!model) return;
    card.effect = model.effect;
    card.maxRotate = model.maxRotate;
    card.classList.toggle('demo-card--portrait', model.layout === 'portrait');
    card.classList.toggle('demo-card--landscape', model.layout === 'landscape');
    img.src = model.src;
    img.width = model.width;
    img.height = model.height;
    img.setAttribute('data-i18n-alt', model.altKey);
    img.alt = t(model.altKey);
  };

  group.addEventListener('k3-change', (e) => {
    const d = (e as CustomEvent<{ values?: string[]; selected?: HTMLElement }>).detail;
    const v = d?.values?.[0] ?? d?.selected?.getAttribute('value') ?? null;
    if (v && models[v]) apply(v);
  });

  const selected = group.querySelector<HTMLElement>('k3-button[selected], k3-button[value="prism-card"]');
  apply(selected?.getAttribute('value') || 'prism-card');
}

/** Scratch card — connected groups for brush / metal + reset. */
let scratchCardDemoWired = false;
function wireScratchCardDemo(): void {
  if (scratchCardDemoWired) return;
  scratchCardDemoWired = true;

  const card = document.getElementById('demo-scratch-card') as
    | (HTMLElement & {
        type: string;
        cover: string;
        radius: number;
        revealDuration: number;
        reset(): void;
      })
    | null;
  if (!card) return;

  const groupValue = (e: Event): string | null => {
    const d = (e as CustomEvent<{ values?: string[]; selected?: HTMLElement }>).detail;
    return d?.values?.[0] ?? d?.selected?.getAttribute('value') ?? null;
  };

  document.getElementById('demo-scratch-type')?.addEventListener('k3-change', (e) => {
    const v = groupValue(e);
    if (v !== 'line' && v !== 'spray' && v !== 'brush') return;
    card.type = v;
    card.radius = v === 'spray' ? 50 : 30;
    card.revealDuration = v === 'brush' ? 400 : 0;
    card.reset();
  });

  document.getElementById('demo-scratch-cover')?.addEventListener('k3-change', (e) => {
    const v = groupValue(e);
    if (v !== 'silver' && v !== 'gold') return;
    card.cover = v;
  });

  document.getElementById('demo-scratch-reset')?.addEventListener('k3-click', () => {
    card.reset();
  });

  /* Live progress, left of the reset button */
  const progress = document.getElementById('demo-scratch-progress');
  let percent = 0;
  const showProgress = (): void => {
    if (progress) progress.textContent = t('doc.card-scratch.progress', { percent: Math.round(percent) });
  };
  card.addEventListener('k3-scratch', ((e: CustomEvent<{ percent: number }>) => {
    percent = e.detail?.percent ?? 0;
    showProgress();
  }) as EventListener);
  document.addEventListener('k3-locale-change', showProgress);
  showProgress();
}

/** Iso filter — periodic-table tiles + group chips. */
async function wireIsoFilterDemo(): Promise<void> {
  const page = document.getElementById('page-iso-filter');
  const host = document.getElementById('demo-iso-filter') as
    | (HTMLElement & { refresh?: () => void; filter: string })
    | null;
  const chipSet = document.getElementById('demo-iso-filters');
  if (!page || !host || !chipSet) return;

  const data = await import('./periodic-table-data.js');
  await customElements.whenDefined('k3-iso-filter');
  await customElements.whenDefined('k3-chip');

  const fill = (): void => {
    chipSet.replaceChildren(
      ...data.ELEMENT_GROUPS.map((g) => {
        const chip = document.createElement('k3-chip');
        chip.setAttribute('variant', 'filter');
        chip.setAttribute('value', g.id);
        if (g.id === (host.filter || '*')) chip.setAttribute('selected', '');
        chip.textContent = t(g.labelKey);
        return chip;
      }),
    );
    for (const el of [...host.children]) {
      if (el.getAttribute('slot') === 'filters') continue;
      el.remove();
    }
    for (const el of data.PERIODIC_ELEMENTS) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `periodic-tile periodic-tile--${el.group} periodic-tile--w${el.weight}`;
      tile.dataset.filter = el.group;
      tile.title = `${el.name} (${el.z})`;
      tile.innerHTML =
        `<span class="periodic-z">${el.z}</span>` +
        `<span class="periodic-symbol">${el.symbol}</span>` +
        `<span class="periodic-name">${el.name}</span>`;
      host.append(tile);
    }
    host.refresh?.();
  };

  fill();
  if (!page.dataset.isoWired) {
    page.dataset.isoWired = '1';
    document.addEventListener('k3-locale-change', () => {
      if (page.hidden) return;
      fill();
    });
  }
}

/** Masonry — ensure pack after CE upgrade / page show. */
async function wireMasonryDemo(): Promise<void> {
  const el = document.getElementById('demo-masonry') as
    | (HTMLElement & { layout?: () => void })
    | null;
  if (!el) return;
  await customElements.whenDefined('k3-masonry');
  el.layout?.();
}

/** Chart demos — assign data/options after k3-chart upgrades. */
async function wireChartDemos(): Promise<void> {
  const data = await import('./charts-demo-data.js');
  type ChartEl = HTMLElement & {
    data: unknown;
    options: unknown;
    updateComplete?: Promise<unknown>;
  };
  const assign = async (
    id: string,
    chartData: unknown,
    options?: unknown,
  ): Promise<void> => {
    const el = document.getElementById(id) as ChartEl | null;
    if (!el) return;
    await customElements.whenDefined('k3-chart');
    await el.updateComplete;
    el.data = chartData;
    if (options !== undefined) el.options = options;
  };

  await Promise.all([
    assign('demo-bar-vertical', data.barVertical),
    assign('demo-bar-horizontal', data.barHorizontal, data.barHorizontalOpts),
    assign('demo-bar-stacked', data.barStacked, data.barStackedOpts),
    assign('demo-bar-grouped', data.barGrouped),
    assign('demo-line-simple', data.lineSimple),
    assign('demo-line-multi', data.lineMulti),
    assign('demo-line-smooth', data.lineSmooth),
    assign('demo-line-area', data.lineArea),
    assign('demo-other-pie', data.pieData),
    assign('demo-other-doughnut', data.doughnutData),
    assign('demo-other-radar', data.radarData),
    assign('demo-other-polar', data.polarData),
    assign('demo-other-bubble', data.bubbleData),
    assign('demo-other-scatter', data.scatterData),
  ]);
}

/** Text scramble — change-text button + braille/blocks/numbers presets. */
function wireTextScrambleDemo(): void {
  const page = document.getElementById('page-text-scramble');
  if (!page || page.dataset.textScrambleWired) return;
  page.dataset.textScrambleWired = '1';

  type ScrambleEl = HTMLElement & {
    chars: string;
    play: (text?: string) => Promise<void>;
  };

  const blurbPhrases = [
    'scrambleText() reveals text via a smooth randomized character scramble.',
    'Reveal any string with a smooth randomized character scramble.',
    'Noise glyphs settle into readable copy, character by character.',
  ];
  let blurbIdx = 0;
  const blurbEl = document.getElementById('demo-scramble-loop') as ScrambleEl | null;
  document.getElementById('demo-scramble-normal-btn')?.addEventListener('k3-click', () => {
    if (!blurbEl) return;
    blurbIdx = (blurbIdx + 1) % blurbPhrases.length;
    blurbEl.chars = 'default';
    void blurbEl.play(blurbPhrases[blurbIdx]);
  });
  document.getElementById('demo-scramble-upper-btn')?.addEventListener('k3-click', () => {
    if (!blurbEl) return;
    blurbIdx = (blurbIdx + 1) % blurbPhrases.length;
    blurbEl.chars = 'uppercase';
    void blurbEl.play(blurbPhrases[blurbIdx]!.toUpperCase());
  });

  const phrases = [
    'Hello World!',
    'Goodbye Moon!',
    'Scramble done!',
    'k3-text-scramble',
  ];
  let phraseIdx = 0;
  const changeEl = document.getElementById('demo-scramble-change') as ScrambleEl | null;
  document.getElementById('demo-scramble-change-btn')?.addEventListener('k3-click', () => {
    phraseIdx = (phraseIdx + 1) % phrases.length;
    void changeEl?.play(phrases[phraseIdx]);
  });

  const charsEl = document.getElementById('demo-scramble-chars') as ScrambleEl | null;
  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement =>
        n instanceof HTMLElement && n.hasAttribute('data-scramble-chars'),
    );
    if (!btn || !charsEl) return;
    const set = btn.getAttribute('data-scramble-chars');
    if (!set) return;
    charsEl.chars = set;
    void charsEl.play();
  }) as EventListener);
}

/** Demo page — open local `k3-command-palette`. */
function wireCommandPaletteDemo(): void {
  const page = document.getElementById('page-command-palette');
  if (!page || page.dataset.cmdWired) return;
  page.dataset.cmdWired = '1';
  const palette = document.getElementById('demo-command-palette') as
    | (HTMLElement & { show?: () => Promise<boolean> })
    | null;
  document.getElementById('demo-command-palette-open')?.addEventListener('k3-click', () => {
    void palette?.show?.();
  });
  palette?.addEventListener('k3-command-select', ((e: CustomEvent<{ value?: string }>) => {
    const value = e.detail?.value;
    if (value) location.hash = `#/${value}`;
  }) as EventListener);
}

/** Confetti playground — preset buttons → `k3-confetti#demo-confetti`. */
function wireConfettiDemo(): void {
  const page = document.getElementById('page-confetti');
  if (!page || page.dataset.confettiWired) return;
  page.dataset.confettiWired = '1';
  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement =>
        n instanceof HTMLElement && n.hasAttribute('data-confetti-preset'),
    );
    if (!btn) return;
    const preset = btn.getAttribute('data-confetti-preset');
    const host = document.getElementById('demo-confetti') as
      | (HTMLElement & { presetFire?: (id: string) => void; fire?: () => void })
      | null;
    if (!host || !preset) return;
    if (typeof host.presetFire === 'function') host.presetFire(preset);
    else if (typeof host.fire === 'function') host.fire();
  }) as EventListener);
}

type SparkleMouseHost = HTMLElement & {
  start?: () => void;
  stop?: () => void;
  clear?: () => void;
  burst?: (x: number, y: number, count?: number) => number;
  intensity?: number;
  colors?: string[];
  isRunning?: boolean;
  disabled?: boolean;
};

type SparkleFieldEl = HTMLElement & { value?: string };
type SparkleSliderEl = HTMLElement & { value?: number; label?: string };
type SparkleDialogEl = HTMLElement & {
  show?: () => Promise<boolean>;
  hide?: () => Promise<boolean>;
};

/** Slot defaults when raising the colour count (1–5). */
const SPARKLE_COLOR_DEFAULTS = [
  'primary',
  'secondary',
  'tertiary',
  'error',
  'outline',
] as const;

/** Resolve a freeform colour (role / CSS) to `#rrggbb` for the native swatch. */
function sparkleSwatchHex(raw: string, el: Element | null): string {
  const value = raw.trim();
  if (!value) return '#6750a4';
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    const r = value[1]!;
    const g = value[2]!;
    const b = value[3]!;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  const style = el && typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
  const viaVar = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(value);
  if (viaVar) {
    const resolved = style?.getPropertyValue(viaVar[1]!).trim() || viaVar[2]?.trim() || '';
    return sparkleSwatchHex(resolved, el);
  }
  if (/^[a-z][a-z0-9-]*$/.test(value)) {
    const token = style?.getPropertyValue(`--k3-sys-color-${value}`).trim() ?? '';
    if (token) return sparkleSwatchHex(token, el);
  }
  /* Probe canvas / DOM for named CSS colours and functions. */
  try {
    const probe = document.createElement('span');
    probe.style.color = value;
    (el ?? document.documentElement).append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(computed);
    if (m) {
      const hex = (n: string) => Number(n).toString(16).padStart(2, '0');
      return `#${hex(m[1]!)}${hex(m[2]!)}${hex(m[3]!)}`;
    }
  } catch {
    /* keep fallback */
  }
  return '#6750a4';
}

/** Sparkle-mouse playground — trail + Options (1–5 freeform colours + shell switch). */
function wireSparkleMouseDemo(): void {
  const page = document.getElementById('page-sparkle-mouse');
  if (!page) return;

  /* Re-enter: listeners already bound — restart demo when Sparkle is visible. */
  if (page.dataset.sparkleWired) {
    if (isSparkleDemoPageActive()) void ensureDemoSparkleRunning();
    syncSparkleShellSwitches();
    return;
  }
  page.dataset.sparkleWired = '1';

  /* Always #demo-sparkle-mouse — never #shell-sparkle-mouse (settings overlay). */
  const host = () => document.getElementById('demo-sparkle-mouse') as SparkleMouseHost | null;
  const toggleBtn = document.getElementById('sparkle-toggle');
  const dialog = () =>
    document.getElementById('sparkle-options-dialog') as SparkleDialogEl | null;
  const intensity = document.getElementById('sparkle-intensity') as SparkleSliderEl | null;
  const colorCount = document.getElementById('sparkle-color-count') as SparkleSliderEl | null;

  const syncToggle = () => {
    const el = host();
    const running = !!el?.isRunning;
    if (toggleBtn) {
      toggleBtn.textContent = running
        ? t('doc.sparkle-mouse.action.stop')
        : t('doc.sparkle-mouse.action.start');
      toggleBtn.setAttribute(
        'data-i18n',
        running ? 'doc.sparkle-mouse.action.stop' : 'doc.sparkle-mouse.action.start',
      );
    }
  };

  const readColorSlot = (index: number): string => {
    const field = document.getElementById(`sparkle-color-hex-${index}`) as SparkleFieldEl | null;
    const raw = (field?.value ?? '').trim();
    return raw || SPARKLE_COLOR_DEFAULTS[index] || 'primary';
  };

  const syncSwatchFromField = (index: number): void => {
    const field = document.getElementById(`sparkle-color-hex-${index}`) as SparkleFieldEl | null;
    const swatch = document.getElementById(`sparkle-color-${index}`) as HTMLInputElement | null;
    if (!field || !swatch) return;
    swatch.value = sparkleSwatchHex(field.value || SPARKLE_COLOR_DEFAULTS[index] || 'primary', host());
  };

  const syncColorRowsVisibility = (): void => {
    const n = Math.min(5, Math.max(1, Math.round(Number(colorCount?.value ?? 3))));
    if (colorCount) {
      colorCount.value = n;
      colorCount.label = `${t('doc.sparkle-mouse.knob.color-count')} · ${n}`;
    }
    page.querySelectorAll<HTMLElement>('.sparkle-color-row').forEach((row) => {
      const idx = Number(row.dataset.sparkleColorIndex ?? -1);
      const show = idx >= 0 && idx < n;
      row.hidden = !show;
      if (show) {
        const field = document.getElementById(`sparkle-color-hex-${idx}`) as SparkleFieldEl | null;
        if (field && !(field.value || '').trim()) {
          field.value = SPARKLE_COLOR_DEFAULTS[idx] ?? 'primary';
        }
        syncSwatchFromField(idx);
      }
    });
  };

  const applySparkleOptions = (): void => {
    const n = Math.min(5, Math.max(1, Math.round(Number(colorCount?.value ?? 3))));
    const colors: string[] = [];
    for (let i = 0; i < n; i++) colors.push(readColorSlot(i));
    const intensityVal =
      intensity?.value != null ? Number(intensity.value) : undefined;
    if (intensity && intensityVal != null) {
      intensity.label = `${t('doc.sparkle-mouse.knob.intensity')} · ${Math.round(intensityVal)}`;
    }
    const demo = host();
    if (demo) {
      if (intensityVal != null) demo.intensity = intensityVal;
      demo.colors = colors;
    }
    /* Shell trail mirrors Options so the playground-wide effect matches. */
    const shell = shellSparkleEl();
    if (shell) {
      if (intensityVal != null) shell.intensity = intensityVal;
      shell.colors = colors;
    }
  };

  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement =>
        n instanceof HTMLElement && n.hasAttribute('data-sparkle-action'),
    );
    if (!btn) return;
    const action = btn.getAttribute('data-sparkle-action');
    const el = host();
    if (!action) return;
    if (action === 'options') {
      syncSparkleShellSwitches();
      syncColorRowsVisibility();
      for (let i = 0; i < 5; i++) syncSwatchFromField(i);
      void dialog()?.show?.();
      return;
    }
    if (!el) return;
    if (action === 'toggle') {
      if (el.isRunning) el.stop?.();
      else el.start?.();
      syncToggle();
      return;
    }
    if (action === 'clear') {
      el.clear?.();
      return;
    }
    if (action === 'burst') {
      const rect = page.getBoundingClientRect();
      el.burst?.(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
    }
  }) as EventListener);

  intensity?.addEventListener('k3-change', () => {
    applySparkleOptions();
  });

  colorCount?.addEventListener('k3-change', () => {
    syncColorRowsVisibility();
    applySparkleOptions();
  });

  for (let i = 0; i < 5; i++) {
    const idx = i;
    const field = document.getElementById(`sparkle-color-hex-${idx}`) as SparkleFieldEl | null;
    const swatch = document.getElementById(`sparkle-color-${idx}`) as HTMLInputElement | null;
    swatch?.addEventListener('input', () => {
      if (field && swatch.value) field.value = swatch.value;
      applySparkleOptions();
    });
    field?.addEventListener('k3-change', () => {
      syncSwatchFromField(idx);
      applySparkleOptions();
    });
    field?.addEventListener('k3-input', () => {
      syncSwatchFromField(idx);
      applySparkleOptions();
    });
  }

  document.getElementById('sparkle-shell-switch')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    shellSparkleOn = selected;
    void applyShellSparkle().then(() => {
      syncSparkleShellSwitches();
      syncSettingsSheet();
      void showFlash(
        t('playground.settings.flash.toggle', {
          label: t('playground.ctrl.sparkle'),
          state: t(selected ? 'playground.settings.flash.on' : 'playground.settings.flash.off'),
        }),
      );
    });
  });

  document.getElementById('sparkle-options-done')?.addEventListener('k3-click', () => {
    applySparkleOptions();
    void dialog()?.hide?.();
  });

  syncSparkleShellSwitches();
  syncColorRowsVisibility();
  applySparkleOptions();

  void (async () => {
    const el = host();
    if (!el) return;
    await customElements.whenDefined('k3-sparkle-mouse');
    await (el as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete;
    if (!isSparkleDemoPageActive()) {
      teardownSparkleHost(el);
      return;
    }
    el.disabled = false;
    if (!el.isRunning) el.start?.();
    syncToggle();
  })();
}

type SnowHost = HTMLElement & {
  start?: () => void;
  stop?: () => void;
  reset?: () => void;
  snowflakeCount?: number;
  color?: string;
  speed?: [number, number];
  wind?: [number, number];
  radius?: [number, number];
  images?: CanvasImageSource[] | undefined;
  disableForReducedMotion?: boolean;
  isRunning?: boolean;
};

type SnowRangeSlider = HTMLElement & {
  valueStart?: number;
  valueEnd?: number;
  value?: number;
  label?: string;
};
type SnowSwitchEl = HTMLElement & { selected?: boolean };
type SnowFieldEl = HTMLElement & { value?: string };
type SnowDialogEl = HTMLElement & {
  show?: () => Promise<boolean>;
  hide?: () => Promise<boolean>;
};

/** Tiny SVG snowflake images for the “Use Images” toggle. */
function makeSnowDemoImages(): HTMLImageElement[] {
  const svgs = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="none" stroke="#dee4fd" stroke-width="4" stroke-linecap="round"><path d="M32 4v56M8 18l48 28M8 46l48-28"/><path d="M32 16l-8-6M32 16l8-6M32 48l-8 6M32 48l8 6M16 22l-10 0M16 22l-4 8M48 42l10 0M48 42l4-8M16 42l-10 0M16 42l-4-8M48 22l10 0M48 22l4 8"/></g></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="6" fill="#dee4fd"/><g fill="none" stroke="#dee4fd" stroke-width="3" stroke-linecap="round"><path d="M32 6v52M10 20l44 24M10 44l44-24"/><path d="M32 14l-6-5M32 14l6-5M32 50l-6 5M32 50l6 5"/></g></svg>`,
  ];
  return svgs.map((svg) => {
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    return img;
  });
}

function formatSnowNum(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** Restart Snow page demo (safe after shell teardown / leaving the page). */
async function ensureDemoSnowRunning(): Promise<void> {
  /* Never start from boot wiring / races while another page is visible. */
  if (!isSnowDemoPageActive()) return;
  await ensureK3ux();
  await customElements.whenDefined('k3-snow');
  if (!isSnowDemoPageActive()) return;
  const host = demoSnowEl();
  if (!host) return;
  host.disableForReducedMotion = false;
  if (!host.isRunning) host.start?.();
  const btn = document.getElementById('snow-toggle') as
    | (HTMLElement & { variant?: string })
    | null;
  if (btn) {
    btn.textContent = t('doc.snow.action.stop');
    btn.variant = 'filled';
  }
}

/** Snow playground — fullscreen overlay + options dialog. */
function wireSnowDemo(): void {
  const page = document.getElementById('page-snow');
  if (!page) return;

  /* Re-enter: listeners already bound — restart only when Snow is visible. */
  if (page.dataset.snowWired) {
    if (isSnowDemoPageActive()) void ensureDemoSnowRunning();
    return;
  }
  page.dataset.snowWired = '1';

  /* Always #demo-snow — never #shell-snow (settings overlay). */
  const snow = () => document.getElementById('demo-snow') as SnowHost | null;
  const toggleBtn = () => document.getElementById('snow-toggle');
  const dialog = () =>
    document.getElementById('snow-options-dialog') as SnowDialogEl | null;
  const snowImages = makeSnowDemoImages();
  /** Color picker only overrides theme default after the user edits it. */
  let snowColorCustomized = false;

  const readOnSurfaceHex = (): string => {
    try {
      const raw = getComputedStyle(document.documentElement)
        .getPropertyValue('--k3-sys-color-on-surface')
        .trim();
      if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase();
      if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
        const r = raw[1]!;
        const g = raw[2]!;
        const b = raw[3]!;
        return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
      }
      /* rgb(r, g, b) → hex for <input type="color"> */
      const m = raw.match(
        /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i,
      );
      if (m) {
        const hex = (n: string) =>
          Number(n).toString(16).padStart(2, '0');
        return `#${hex(m[1]!)}${hex(m[2]!)}${hex(m[3]!)}`;
      }
    } catch {
      /* ignore */
    }
    return '#1c1b1f';
  };

  const syncColorFieldsFromTheme = (): void => {
    if (snowColorCustomized) return;
    const hex = readOnSurfaceHex();
    const colorInput = document.getElementById('snow-color') as HTMLInputElement | null;
    const colorHex = document.getElementById('snow-color-hex') as SnowFieldEl | null;
    if (colorInput) colorInput.value = hex;
    if (colorHex) colorHex.value = hex;
  };

  const el = snow();
  if (el) {
    el.disableForReducedMotion = false;
    /* Theme default — do not pin a hardcoded flake color. */
    el.color = '';
  }

  const syncToggleLabel = (): void => {
    const btn = toggleBtn() as (HTMLElement & { variant?: string }) | null;
    const host = snow();
    if (!btn) return;
    const running = !!host?.isRunning;
    btn.textContent = running ? t('doc.snow.action.stop') : t('doc.snow.action.start');
    btn.variant = running ? 'filled' : 'tonal';
  };

  const syncSliderLabels = (): void => {
    const count = document.getElementById('snow-count') as SnowRangeSlider | null;
    const speed = document.getElementById('snow-speed') as SnowRangeSlider | null;
    const wind = document.getElementById('snow-wind') as SnowRangeSlider | null;
    const radius = document.getElementById('snow-radius') as SnowRangeSlider | null;
    if (count && count.value != null) {
      count.label = `${t('doc.snow.knob.count')} · ${formatSnowNum(count.value)}`;
    }
    if (speed && speed.valueStart != null && speed.valueEnd != null) {
      speed.label = `${t('doc.snow.knob.speed')} · ${formatSnowNum(speed.valueStart)} – ${formatSnowNum(speed.valueEnd)}`;
    }
    if (wind && wind.valueStart != null && wind.valueEnd != null) {
      wind.label = `${t('doc.snow.knob.wind')} · ${formatSnowNum(wind.valueStart)} – ${formatSnowNum(wind.valueEnd)}`;
    }
    if (radius && radius.valueStart != null && radius.valueEnd != null) {
      radius.label = `${t('doc.snow.knob.radius')} · ${formatSnowNum(radius.valueStart)} – ${formatSnowNum(radius.valueEnd)}`;
    }
  };

  const syncSnow = (): void => {
    const host = snow();
    if (!host) return;
    const count = document.getElementById('snow-count') as SnowRangeSlider | null;
    const speed = document.getElementById('snow-speed') as SnowRangeSlider | null;
    const wind = document.getElementById('snow-wind') as SnowRangeSlider | null;
    const radius = document.getElementById('snow-radius') as SnowRangeSlider | null;
    const images = document.getElementById('snow-use-images') as SnowSwitchEl | null;
    const colorInput = document.getElementById('snow-color') as HTMLInputElement | null;

    if (count?.value != null) host.snowflakeCount = count.value;
    if (speed?.valueStart != null && speed.valueEnd != null) {
      host.speed = [speed.valueStart, speed.valueEnd];
    }
    if (wind?.valueStart != null && wind.valueEnd != null) {
      host.wind = [wind.valueStart, wind.valueEnd];
    }
    if (radius?.valueStart != null && radius.valueEnd != null) {
      host.radius = [radius.valueStart, radius.valueEnd];
    }
    if (snowColorCustomized && colorInput?.value) host.color = colorInput.value;
    else host.color = '';
    host.images = images?.selected ? snowImages : undefined;
    syncSliderLabels();
  };

  const ensureRunning = (): void => {
    if (!isSnowDemoPageActive()) return;
    const host = snow();
    if (!host) return;
    syncSnow();
    if (!host.isRunning) host.start?.();
    syncToggleLabel();
  };

  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement =>
        n instanceof HTMLElement && n.hasAttribute('data-snow-action'),
    );
    if (!btn) return;
    const action = btn.getAttribute('data-snow-action');
    const host = snow();
    if (!action) return;

    if (action === 'options') {
      syncColorFieldsFromTheme();
      void dialog()?.show?.();
      return;
    }
    if (!host) return;
    if (action === 'toggle') {
      if (host.isRunning) host.stop?.();
      else {
        syncSnow();
        host.start?.();
      }
      syncToggleLabel();
      return;
    }
    if (action === 'reset') {
      host.reset?.();
      syncSnow();
      host.start?.();
      syncToggleLabel();
    }
  }) as EventListener);

  document.getElementById('snow-options-done')?.addEventListener('k3-click', () => {
    void dialog()?.hide?.();
  });

  for (const id of ['snow-count', 'snow-speed', 'snow-wind', 'snow-radius']) {
    const node = document.getElementById(id);
    node?.addEventListener('k3-input', () => {
      syncSnow();
    });
    node?.addEventListener('k3-change', () => {
      syncSnow();
    });
  }

  document.getElementById('snow-use-images')?.addEventListener('k3-change', () => {
    syncSnow();
  });

  const colorInput = document.getElementById('snow-color') as HTMLInputElement | null;
  const colorHex = document.getElementById('snow-color-hex') as SnowFieldEl | null;
  colorInput?.addEventListener('input', () => {
    snowColorCustomized = true;
    if (colorHex && colorInput.value) colorHex.value = colorInput.value;
    syncSnow();
  });
  colorHex?.addEventListener('k3-change', () => {
    const v = (colorHex.value || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(v) && colorInput) {
      snowColorCustomized = true;
      colorInput.value = v;
      syncSnow();
    }
  });
  syncColorFieldsFromTheme();

  /*
   * Boot also calls wireSnowDemo via wireDemoPages — only auto-start when the
   * Snow article is actually visible (not while buried under [hidden]).
   */
  void (async () => {
    const host = snow();
    if (!host) return;
    await customElements.whenDefined('k3-snow');
    await (host as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete;
    if (!isSnowDemoPageActive()) {
      teardownSnowHost(host);
      return;
    }
    ensureRunning();
  })();
}

/** Firework demo paused by navigation (resumed when coming back). */
let demoFireworkParked = false;

/*
 * `auto-start` (the component default) fires as soon as k3ux upgrades the
 * demo — while its page is still a hidden article. Park it right away.
 */
document.addEventListener(
  'k3-firework-start',
  (e) => {
    const host = e.target as FireworkHost | null;
    if (host?.id !== 'demo-firework') return;
    if (articlePageId(currentPageId()) === 'firework') return;
    host.pause?.();
    demoFireworkParked = true;
  },
  true,
);

function syncDemoFireworkForPage(pageId: string): void {
  const host = document.getElementById('demo-firework') as FireworkHost | null;
  if (!host || !customElements.get('k3-firework')) return;
  if (pageId !== 'firework') {
    if (host.isRunning) {
      host.pause?.();
      demoFireworkParked = true;
    }
  } else if (demoFireworkParked) {
    demoFireworkParked = false;
    host.start?.();
  }
}

type FireworkHost = HTMLElement & {
  start?: () => void;
  pause?: () => void;
  stop?: () => void;
  reset?: () => void;
  launchBurst?: (n: number) => void;
  celebrate?: () => void;
  playSequence?: (salvos: Array<{ finale?: boolean; finaleCount?: number }>) => void;
  enableSound?: () => void;
  quality?: number;
  size?: number;
  scaleFactor?: number;
  shell?: string;
  soundEnabled?: boolean;
  trails?: boolean;
  autoLaunch?: boolean;
  finale?: boolean;
  isRunning?: boolean;
  disableForReducedMotion?: boolean;
};

type FireworkDialogEl = HTMLElement & {
  show?: () => Promise<boolean>;
  hide?: () => Promise<boolean>;
};

/** Firework playground — fullscreen overlay + salvos + options dialog. */
function wireFireworkDemo(): void {
  const page = document.getElementById('page-firework');
  if (!page || page.dataset.fwWired) return;
  page.dataset.fwWired = '1';

  const fw = () => document.getElementById('demo-firework') as FireworkHost | null;
  const toggleBtn = () =>
    document.getElementById('fw-toggle') as (HTMLElement & { variant?: string }) | null;
  const dialog = () =>
    document.getElementById('fw-options-dialog') as FireworkDialogEl | null;

  const host0 = fw();
  if (host0) host0.disableForReducedMotion = false;

  const syncToggleLabel = (): void => {
    const btn = toggleBtn();
    const host = fw();
    if (!btn) return;
    const running = !!host?.isRunning;
    btn.textContent = running
      ? t('doc.firework.action.stop')
      : t('doc.firework.action.start');
    btn.variant = running ? 'filled' : 'tonal';
  };

  const formatNum = (n: number): string => {
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  };

  const syncSliderLabels = (): void => {
    type S = HTMLElement & { value?: number; label?: string };
    const quality = document.getElementById('fw-quality') as S | null;
    const size = document.getElementById('fw-size') as S | null;
    const scale = document.getElementById('fw-scale') as S | null;
    if (quality?.value != null) {
      quality.label = `${t('doc.firework.knob.quality')} · ${formatNum(quality.value)}`;
    }
    if (size?.value != null) {
      size.label = `${t('doc.firework.knob.size')} · ${formatNum(size.value)}`;
    }
    if (scale?.value != null) {
      scale.label = `${t('doc.firework.knob.scale')} · ${formatNum(scale.value)}`;
    }
  };

  const syncFw = (): void => {
    const host = fw();
    if (!host) return;
    type S = HTMLElement & { value?: number };
    type Sw = HTMLElement & { selected?: boolean };
    type Sel = HTMLElement & { value?: string };
    const quality = document.getElementById('fw-quality') as S | null;
    const size = document.getElementById('fw-size') as S | null;
    const scale = document.getElementById('fw-scale') as S | null;
    const shell = document.getElementById('fw-shell') as Sel | null;
    const sound = document.getElementById('fw-sound') as Sw | null;
    const trails = document.getElementById('fw-trails') as Sw | null;
    const auto = document.getElementById('fw-auto') as Sw | null;
    const finale = document.getElementById('fw-finale-mode') as Sw | null;
    if (quality?.value != null) host.quality = Math.round(quality.value) as 1 | 2 | 3;
    if (size?.value != null) host.size = size.value;
    if (scale?.value != null) host.scaleFactor = scale.value;
    if (shell?.value) host.shell = shell.value;
    if (sound) {
      host.soundEnabled = !!sound.selected;
      if (sound.selected) host.enableSound?.();
    }
    if (trails) host.trails = !!trails.selected;
    if (auto) host.autoLaunch = !!auto.selected;
    if (finale) host.finale = !!finale.selected;
    syncSliderLabels();
  };

  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement =>
        n instanceof HTMLElement && n.hasAttribute('data-fw-action'),
    );
    if (!btn) return;
    const action = btn.getAttribute('data-fw-action');
    const host = fw();
    if (!action) return;

    if (action === 'options') {
      void dialog()?.show?.();
      return;
    }
    if (!host) return;

    if (action === 'toggle') {
      if (host.isRunning) host.pause?.();
      else {
        syncFw();
        host.start?.();
      }
      syncToggleLabel();
      return;
    }
    if (action === 'reset') {
      host.reset?.();
      syncFw();
      host.start?.();
      syncToggleLabel();
      return;
    }
    syncFw();
    if (!host.isRunning) host.start?.();
    if (action === 'burst') {
      const n = Number(btn.getAttribute('data-fw-count') || '2');
      host.launchBurst?.(n);
    } else if (action === 'finale') {
      host.playSequence?.([{ finale: true, finaleCount: 24 }]);
    } else if (action === 'celebrate') {
      host.celebrate?.();
    }
    syncToggleLabel();
  }) as EventListener);

  document.getElementById('fw-options-done')?.addEventListener('k3-click', () => {
    void dialog()?.hide?.();
  });

  for (const id of ['fw-quality', 'fw-size', 'fw-scale']) {
    const node = document.getElementById(id);
    node?.addEventListener('k3-input', () => syncFw());
    node?.addEventListener('k3-change', () => syncFw());
  }
  for (const id of ['fw-sound', 'fw-trails', 'fw-auto', 'fw-finale-mode', 'fw-shell']) {
    document.getElementById(id)?.addEventListener('k3-change', () => syncFw());
  }

  void (async () => {
    const host = fw();
    if (!host) return;
    await customElements.whenDefined('k3-firework');
    await (host as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete;
    syncFw();
    host.start?.();
    syncToggleLabel();
  })();
}

type VoiceRingHost = HTMLElement & {
  state?: string;
  emotion?: string;
  direction?: number;
  start?: () => void;
  stop?: () => void;
  listen?: () => Promise<MediaStream>;
  detachStream?: () => void;
  setLevel?: (n: number | (() => number) | undefined) => void;
  disableForReducedMotion?: boolean;
  updateComplete?: Promise<unknown>;
};

/** Voice ring playground — state / mic / emotion / direction. */
function wireVoiceRingDemo(): void {
  const page = document.getElementById('page-voice-ring');
  if (!page || page.dataset.vrWired) return;
  page.dataset.vrWired = '1';

  const vr = () =>
    document.getElementById('demo-voice-ring') as VoiceRingHost | null;

  const host0 = vr();
  if (host0) host0.disableForReducedMotion = false;

  const syncDirectionLabel = (): void => {
    type S = HTMLElement & { value?: number; label?: string };
    const dir = document.getElementById('vr-direction') as S | null;
    if (dir?.value != null) {
      const n = Math.round(dir.value * 100) / 100;
      dir.label = `${t('doc.voice-ring.knob.direction')} · ${n}`;
    }
  };

  const applyControls = (): void => {
    const host = vr();
    if (!host) return;
    type Sel = HTMLElement & { value?: string };
    type S = HTMLElement & { value?: number };
    const emotion = document.getElementById('vr-emotion') as Sel | null;
    const dir = document.getElementById('vr-direction') as S | null;
    if (emotion) host.emotion = emotion.value ?? '';
    if (dir?.value != null) host.direction = dir.value;
    syncDirectionLabel();
  };

  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement =>
        n instanceof HTMLElement &&
        (n.hasAttribute('data-vr-state') || n.hasAttribute('data-vr-action')),
    );
    if (!btn) return;
    const host = vr();
    if (!host) return;

    const state = btn.getAttribute('data-vr-state');
    if (state) {
      host.state = state;
      page.querySelectorAll<HTMLElement>('[data-vr-state]').forEach((el) => {
        (el as HTMLElement & { variant?: string }).variant =
          el === btn ? 'filled' : 'tonal';
      });
      return;
    }

    const action = btn.getAttribute('data-vr-action');
    if (action === 'mic') {
      void (async () => {
        try {
          host.state = 'listening';
          await host.listen?.();
        } catch {
          /* permission denied / insecure context */
        }
      })();
      return;
    }
    if (action === 'mic-stop') {
      host.detachStream?.();
      host.setLevel?.(undefined);
      host.state = 'idle';
    }
  }) as EventListener);

  document.getElementById('vr-emotion')?.addEventListener('k3-change', () => {
    applyControls();
  });
  document.getElementById('vr-direction')?.addEventListener('k3-input', () => {
    applyControls();
  });
  document.getElementById('vr-direction')?.addEventListener('k3-change', () => {
    applyControls();
  });

  void (async () => {
    const host = vr();
    if (!host) return;
    await customElements.whenDefined('k3-voice-ring');
    await host.updateComplete;
    applyControls();
    host.start?.();
  })();
}

type OrbFaceHost = HTMLElement & {
  pose?: string;
  size?: number;
  gaze?: boolean;
  playTurn?: (outcome?: string) => void;
  stopTurn?: () => void;
  updateComplete?: Promise<unknown>;
};

/** Price flow playground — +/- buttons adjust demo value. */
function wirePriceFlowDemo(): void {
  const page = document.getElementById('page-price-flow');
  if (!page || page.dataset.priceFlowWired) return;
  page.dataset.priceFlowWired = '1';

  const host = () =>
    document.getElementById('demo-price-flow') as (HTMLElement & { value?: number }) | null;

  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement => n instanceof HTMLElement && n.hasAttribute('data-price-delta'),
    );
    if (!btn) return;
    const el = host();
    if (!el) return;
    const delta = Number(btn.getAttribute('data-price-delta') || 0);
    if (!Number.isFinite(delta)) return;
    const next = Math.max(0, Math.floor(Number(el.value ?? 0) + delta));
    el.value = next;
  }) as EventListener);
}

/** Swipe deck playground — optional reset. */
function wireSwipeDeckDemo(): void {
  const page = document.getElementById('page-swipe-deck');
  if (!page || page.dataset.swipeDeckWired) return;
  page.dataset.swipeDeckWired = '1';

  const deck = () =>
    document.getElementById('demo-swipe-deck') as
      | (HTMLElement & { reset?: () => void })
      | null;

  page.querySelector('#demo-swipe-deck-reset')?.addEventListener('k3-click', () => {
    deck()?.reset?.();
  });
}

/** Swap panel playground — lightly sync amount / quote / flip. */
function wireSwapPanelDemo(): void {
  const page = document.getElementById('page-swap-panel');
  if (!page || page.dataset.swapPanelWired) return;
  page.dataset.swapPanelWired = '1';

  type SwapHost = HTMLElement & {
    amount?: string;
    from?: unknown;
    to?: unknown;
    quote?: unknown;
    status?: string;
  };

  const panel = () => document.getElementById('demo-swap-panel') as SwapHost | null;

  const refreshQuote = (amountStr: string, fromSym: string, toSym: string): void => {
    const el = panel();
    if (!el) return;
    const amt = Number(amountStr);
    const rate = fromSym === 'ETH' ? 3640.8 : 1 / 3640.8;
    const safe = Number.isFinite(amt) ? Math.max(0, amt) : 0;
    const output = (safe * rate).toFixed(fromSym === 'ETH' ? 1 : 6);
    el.quote = {
      output,
      rate: `1 ${fromSym} = ${rate.toFixed(fromSym === 'ETH' ? 1 : 6)} ${toSym}`,
      fee: '0.30%',
    };
  };

  const tokenSym = (raw: unknown): string => {
    if (raw && typeof raw === 'object' && 'symbol' in raw) {
      return String((raw as { symbol: string }).symbol || '');
    }
    if (typeof raw === 'string' && raw.trim()) {
      try {
        const parsed = JSON.parse(raw) as { symbol?: string };
        return String(parsed.symbol || '');
      } catch {
        return '';
      }
    }
    return '';
  };

  page.addEventListener('k3-amount-change', ((e: Event) => {
    const el = panel();
    if (!el) return;
    const amount = String((e as CustomEvent).detail?.amount ?? '');
    el.amount = amount;
    refreshQuote(amount, tokenSym(el.from) || 'ETH', tokenSym(el.to) || 'USDC');
  }) as EventListener);

  page.addEventListener('k3-flip', (() => {
    const el = panel();
    if (!el) return;
    const prevFrom = el.from;
    const prevTo = el.to;
    el.from = prevTo;
    el.to = prevFrom;
    refreshQuote(String(el.amount ?? ''), tokenSym(el.from) || 'USDC', tokenSym(el.to) || 'ETH');
  }) as EventListener);

  page.addEventListener('k3-submit', (() => {
    const el = panel();
    if (!el) return;
    el.status = 'submitting';
    window.setTimeout(() => {
      if (el.isConnected) el.status = 'ready';
    }, 900);
  }) as EventListener);
}

/** Emoji reaction playground — keep reactions attribute in sync. */
function wireEmojiReactionDemo(): void {
  const page = document.getElementById('page-emoji-reaction');
  if (!page || page.dataset.emojiReactionWired) return;
  page.dataset.emojiReactionWired = '1';

  const host = () =>
    document.getElementById('demo-emoji-reaction') as
      | (HTMLElement & { reactions?: unknown })
      | null;

  page.addEventListener('k3-react', (() => {
    const el = host();
    if (!el) return;
    const raw = el.reactions;
    const json = typeof raw === 'string' ? raw : JSON.stringify(raw ?? []);
    el.setAttribute('reactions', json);
  }) as EventListener);
}

/** Orb face playground — pose buttons + scripted turn. */
function wireOrbFaceDemo(): void {
  const page = document.getElementById('page-orb-face');
  if (!page || page.dataset.orbFaceWired) return;
  page.dataset.orbFaceWired = '1';

  const face = () =>
    document.getElementById('demo-orb-face') as OrbFaceHost | null;

  const syncLabel = (pose: string): void => {
    const host = face();
    if (!host) return;
    host.setAttribute(
      'aria-label',
      t('doc.orb-face.ariaState', { pose }),
    );
  };

  const markPose = (pose: string): void => {
    page.querySelectorAll<HTMLElement>('[data-orb-pose]').forEach((el) => {
      (el as HTMLElement & { variant?: string }).variant =
        el.getAttribute('data-orb-pose') === pose ? 'filled' : 'tonal';
    });
  };

  page.addEventListener('k3-click', ((e: Event) => {
    const path = e.composedPath() as EventTarget[];
    const btn = path.find(
      (n): n is HTMLElement =>
        n instanceof HTMLElement &&
        (n.hasAttribute('data-orb-pose') || n.hasAttribute('data-orb-action')),
    );
    if (!btn) return;
    const host = face();
    if (!host) return;

    const action = btn.getAttribute('data-orb-action');
    if (action === 'turn') {
      host.playTurn?.('done');
      return;
    }
    if (action === 'stop') {
      host.stopTurn?.();
      markPose('idle');
      syncLabel('idle');
      return;
    }

    const pose = btn.getAttribute('data-orb-pose');
    if (pose) {
      host.stopTurn?.();
      host.pose = pose;
      markPose(pose);
      syncLabel(pose);
    }
  }) as EventListener);

  face()?.addEventListener('k3-orb-face-pose', ((e: Event) => {
    const pose = String((e as CustomEvent).detail?.pose ?? 'idle');
    markPose(pose);
    syncLabel(pose);
  }) as EventListener);

  void (async () => {
    const host = face();
    if (!host) return;
    await customElements.whenDefined('k3-orb-face');
    await host.updateComplete;
    syncLabel(host.pose ?? 'idle');
    markPose(host.pose ?? 'idle');
  })();
}

/** Practical contact directory — dense A–Z (K3ui v1 symbols + annuaire usable). */
const INDEX_LIST_DEMO_CONTACTS = [
  '#Support K3UI',
  '@social',
  '-Legacy Systems',
  '_internal',
  '—Note spéciale',
  '0123 Numéro',
  '42 Answer Ltd',
  '7-Eleven',
  'Alice Dupont',
  'Amélie Bernard',
  'Antoine Lefèvre',
  'Aurore Marchand',
  'Bob Martin',
  'Bruno Costa',
  'Béatrice Noel',
  'Camille Roux',
  'Claire Dubois',
  'Corentin Vidal',
  'David Nguyen',
  'Diane Moreau',
  'Dylan Pereira',
  'Élodie Martin',
  'Emma Garcia',
  'Estelle Fabre',
  'François Petit',
  'Fatima Benali',
  'Félix Garnier',
  'Gabriel Simon',
  'Gisèle Renault',
  'Guillaume Petit',
  'Hélène Blanc',
  'Hugo Leroy',
  'Hamza Belkacem',
  'Inès Morel',
  'Isabelle Caron',
  'Ivan Petrov',
  'Julien Fabre',
  'Jade Fontaine',
  'Jacques Perrin',
  'Karim Haddad',
  'Karen Davis',
  'Kevin Marchal',
  'Léa Girard',
  'Lucas Bernard',
  'Louise Mercier',
  'Marie Curie',
  'Marc Antoine',
  'Manon Lefebvre',
  'Nicolas Roux',
  'Nora Benali',
  'Noémie Pascal',
  'Olivia Chevalier',
  'Olivier Deschamps',
  'Omar Said',
  'Paul Durand',
  'Pauline Roy',
  'Pierre Lambert',
  'Quentin Vidal',
  'Quincy Adams',
  'Rachel Cohen',
  'Romain Gerard',
  'Rita Oliveira',
  'Sophie Lambert',
  'Samuel Petit',
  'Sarah Nguyen',
  'Thomas Garnier',
  'Théo Marchand',
  'Tina Robinson',
  'Ursula Becker',
  'Ulysse Moreau',
  'Victor Hugo',
  'Valérie Simon',
  'Vincent Blanc',
  'Wendy Hall',
  'William Scott',
  'Xavier Young',
  'Xia Li',
  'Yasmine Said',
  'Yoann Petit',
  'Yvonne Marchal',
  'Zoe Zen',
  'Zacharie Noel',
  'Zineb Amrani',
] as const;

type IndexListHost = HTMLElement & {
  setItems?: (items: Array<{ label: string }>) => void;
  items?: Array<{ label: string }>;
  getActiveKey?: () => string | null;
  disableForReducedMotion?: boolean;
  updateComplete?: Promise<unknown>;
};

/** Index list playground — long contacts + active section readout. */
function wireIndexListDemo(): void {
  const page = document.getElementById('page-index-list');
  if (!page || page.dataset.indexListWired) return;
  page.dataset.indexListWired = '1';

  const host = () =>
    document.getElementById('demo-index-list') as IndexListHost | null;
  const activeEl = () => document.getElementById('demo-index-list-active');

  const syncActive = (key?: string | null): void => {
    const el = activeEl();
    if (!el) return;
    el.textContent = key && key.length ? key : '—';
  };

  page.addEventListener('k3-section-change', ((e: Event) => {
    const detail = (e as CustomEvent<{ key?: string }>).detail;
    if (detail?.key != null) syncActive(detail.key);
  }) as EventListener);

  void (async () => {
    const list = host();
    if (!list) return;
    await customElements.whenDefined('k3-index-list');
    await list.updateComplete;
    const items = INDEX_LIST_DEMO_CONTACTS.map((label) => ({ label }));
    if (typeof list.setItems === 'function') list.setItems(items);
    else list.items = items;
    await list.updateComplete;
    /* Open on A so the letter directory is immediately visible (symbols stay above). */
    const scrollable = list as IndexListHost & {
      scrollToKey?: (key: string, fromUser?: boolean) => void;
    };
    scrollable.scrollToKey?.('A', false);
    await list.updateComplete;
    syncActive(list.getActiveKey?.() ?? 'A');
  })();
}

/** Pad / Grid — live value labels on demo pages (button-group arrows → overview-live shell). */
function wireArrowPadGridDemos(): void {
  const padVal = document.getElementById('pad-val');
  document.querySelectorAll('k3-button-pad').forEach((el) => {
    el.addEventListener('k3-navigate', ((e: CustomEvent<{ direction?: string }>) => {
      if (padVal && e.detail?.direction != null) padVal.textContent = e.detail.direction;
    }) as EventListener);
  });

  const gridVal = document.getElementById('grid-val');
  document.querySelectorAll('k3-button-grid').forEach((el) => {
    el.addEventListener('k3-select', ((e: CustomEvent<{ index?: number; label?: string }>) => {
      if (!gridVal) return;
      const { index, label } = e.detail ?? {};
      gridVal.textContent =
        label != null ? `${label}${index != null ? ` (#${index})` : ''}` : '—';
    }) as EventListener);
  });
}

function wireProgressLab(): void {
  const lab = document.getElementById('progress-lab');
  const el = document.getElementById('progress-lab-el') as
    | (HTMLElement & {
        variant: string;
        shape: string;
        indeterminate: boolean;
        thickness: number;
        showStop: boolean;
        showPercent: boolean;
        showLabel: boolean;
        percentPosition: string;
        layout: string;
        label: string;
        supportingText: string;
        value: number;
        size: number;
        wavy: boolean;
        waveDirection: string;
        incremental: boolean;
      })
    | null;
  if (!lab || !el || lab.dataset.progressWired) return;
  lab.dataset.progressWired = '1';

  type RadioEl = HTMLElement & { value: string; checked: boolean; name: string; localName: string };
  type SwitchEl = HTMLElement & { selected: boolean; localName: string };
  const radioValue = (name: string): string => {
    const radios = [...lab.querySelectorAll<RadioEl>(`k3-radio[name="${name}"]`)];
    const on = radios.find((r) => !!r.checked || r.hasAttribute('checked'));
    const pick = on ?? radios[0];
    if (!pick) return '';
    return pick.value || pick.getAttribute('value') || '';
  };
  const switchOn = (id: string): boolean => {
    const sw = document.getElementById(id) as SwitchEl | null;
    /* Property only — hasAttribute lags Lit reflect and can stick “on”. */
    return sw?.selected === true;
  };

  const valueWrap = document.getElementById('progress-lab-value-wrap');
  const stopField = document.getElementById('progress-lab-stop-field');
  const layoutField = document.getElementById('progress-lab-layout-field');
  const pctPosField = document.getElementById('progress-lab-pct-pos-field');
  const sizeField = document.getElementById('progress-lab-size-field');
  const waveField = document.getElementById('progress-lab-wave-field');
  const pctLabel = document.getElementById('progress-lab-value-pct');
  const slider = document.getElementById('progress-lab-slider') as
    | (HTMLElement & { value: number; disabled: boolean })
    | null;

  const sync = (): void => {
    const variant = radioValue('prog-variant') || 'linear';
    const shape = radioValue('prog-shape') || 'flat';
    const behavior = radioValue('prog-behavior') || 'determinate';
    const thickness = Number(radioValue('prog-thickness') || '4');
    /* Default on — empty / unknown must not wipe the M3 end stop. */
    const stopOn = radioValue('prog-stop') !== 'off';
    const layout = radioValue('prog-layout') || 'default';
    const pctPos = radioValue('prog-pct-pos') || 'inside';
    const sizeRaw = Number(radioValue('prog-size') || '0');
    const waveDir = radioValue('prog-wave-dir') || 'forward';
    /* Three independent chrome toggles — never couple label ↔ value %. */
    const labelOn = switchOn('prog-sw-label');
    const percentOn = switchOn('prog-sw-percent');
    const supportingOn = switchOn('prog-sw-supporting');
    const incrementalOn = switchOn('prog-sw-incremental');
    /* Indeterminate wins — never force determinate when Value % is on. */
    const indeterminate = behavior === 'indeterminate';
    const wavy = shape === 'wavy';

    el.variant = variant;
    el.shape = shape;
    el.wavy = wavy;
    el.waveDirection = waveDir;
    el.incremental = wavy && incrementalOn;
    el.indeterminate = indeterminate;
    el.thickness = thickness;
    el.size = Number.isFinite(sizeRaw) ? sizeRaw : 0;
    /* Linear determinate only — property + reflect (never toggleAttribute). */
    el.showStop = stopOn && variant === 'linear' && !indeterminate;
    el.layout = layout;
    /* Circular defaults to inside (ring center); linear ignores this. */
    el.percentPosition = variant === 'circular' ? pctPos : 'trailing';
    /*
     * String props only via JS — do NOT removeAttribute('label'): Lit then
     * sets the property to null, render's .trim() throws, and the old
     * caption stays on screen (Value % is fine: boolean show-percent).
     */
    el.label = labelOn ? 'Downloading' : '';
    el.supportingText = supportingOn ? 'About 2 minutes left' : '';
    el.showPercent = percentOn && !indeterminate;
    el.showLabel = false;
    el.setAttribute('variant', variant);
    el.setAttribute('shape', shape);
    el.setAttribute('layout', layout);
    el.setAttribute('percent-position', el.percentPosition);
    el.setAttribute('wave-direction', waveDir);
    el.toggleAttribute('wavy', wavy);
    el.toggleAttribute('incremental', el.incremental);
    el.toggleAttribute('indeterminate', indeterminate);
    /* reflect writes "" / "false" — do not removeAttribute (default-true). */
    el.toggleAttribute('show-percent', el.showPercent);
    el.removeAttribute('show-label');
    if (el.size > 0) el.setAttribute('size', String(el.size));
    else el.removeAttribute('size');
    /* Keep attributes in sync without remove→null (use empty string). */
    if (labelOn) el.setAttribute('label', el.label);
    else el.setAttribute('label', '');
    if (supportingOn) el.setAttribute('supporting-text', el.supportingText);
    else el.setAttribute('supporting-text', '');

    if (stopField) {
      (stopField as HTMLElement).hidden = variant !== 'linear' || indeterminate;
    }
    if (layoutField) (layoutField as HTMLElement).hidden = variant !== 'linear';
    if (sizeField) (sizeField as HTMLElement).hidden = variant !== 'circular';
    if (waveField) (waveField as HTMLElement).hidden = !wavy;
    if (pctPosField) {
      (pctPosField as HTMLElement).hidden = variant !== 'circular' || !percentOn || indeterminate;
    }
    if (valueWrap) (valueWrap as HTMLElement).hidden = indeterminate;
    if (slider) {
      slider.disabled = indeterminate;
      if (!indeterminate) el.value = Math.min(1, Math.max(0, (slider.value ?? 65) / 100));
    }
    if (pctLabel && slider) pctLabel.textContent = `${Math.round(slider.value)}%`;
  };

  lab.querySelectorAll<RadioEl>('k3-radio').forEach((radio) => {
    radio.addEventListener('k3-change', () => {
      queueMicrotask(sync);
    });
  });
  lab.querySelectorAll<SwitchEl>('k3-switch').forEach((sw) => {
    sw.addEventListener('k3-change', () => {
      queueMicrotask(sync);
    });
  });
  lab.addEventListener('k3-change', (e) => {
    const t = e.target as HTMLElement | null;
    if (t?.localName === 'k3-slider') sync();
  });
  lab.addEventListener('k3-input', (e) => {
    const t = e.target as HTMLElement | null;
    if (t?.localName === 'k3-slider') sync();
  });
  sync();
}

/** Slider page — H | V frames + size / stops / inset / label / VI / ± / toolbar. */
function wireSliderLab(): void {
  const lab = document.getElementById('slider-lab');
  if (!lab) return;

  type SliderEl = HTMLElement & {
    value: number;
    valueStart: number;
    valueEnd: number;
    min: number;
    max: number;
    step: number;
    size: string;
    variant: string;
    color: string;
    topToBottom: boolean;
    stops: boolean;
    stopLabels: string;
    insetIcon: boolean;
    valueIndicator: boolean;
    label: string;
    disabled: boolean;
  };
  type SwitchEl = HTMLElement & { selected: boolean };
  type GroupEl = HTMLElement & { selectedValues: () => string[] };
  type MuteBtn = HTMLElement & { selected: boolean; disabled: boolean; label: string };

  const sliderH = document.getElementById('slider-lab-h') as SliderEl | null;
  const sliderV = document.getElementById('slider-lab-v') as SliderEl | null;
  const sliders = [sliderH, sliderV].filter(Boolean) as SliderEl[];
  const sizeGroup = document.getElementById('sl-size') as GroupEl | null;
  const variantGroup = document.getElementById('sl-variant') as GroupEl | null;
  const colorGroup = document.getElementById('sl-color') as GroupEl | null;
  const stageH = document.getElementById('slider-lab-stage-h');
  const caseV = document.getElementById('slider-lab-case-v');
  const guideHLabel = document.getElementById('slider-lab-guide-h-label');
  const guideV = document.getElementById('slider-lab-guide-v');
  const muteBtn = document.getElementById('slider-lab-mute') as MuteBtn | null;
  const muteIcon = muteBtn?.querySelector<HTMLElement>('[data-k3-icon]');

  let toolbarMuted = false;
  let toolbarVolBeforeMute = 40;

  const switchOn = (id: string): boolean => {
    const sw = document.getElementById(id) as SwitchEl | null;
    return sw?.selected === true;
  };

  const iconField = document.getElementById('slider-lab-icon-field');
  const labelField = document.getElementById('slider-lab-label-field');

  const setMuteChrome = (): void => {
    if (!muteBtn || !sliderH) return;
    const v = toolbarMuted ? 0 : sliderH.value;
    const glyph = v === 0 ? 'volume_off' : v < 45 ? 'volume_down' : 'volume_up';
    muteBtn.selected = toolbarMuted;
    muteBtn.toggleAttribute('selected', toolbarMuted);
    muteBtn.label = toolbarMuted
      ? t('doc.slider.control.unmute')
      : t('doc.slider.control.mute');
    if (muteIcon) muteIcon.setAttribute('data-k3-icon', glyph);
  };

  muteBtn?.addEventListener('k3-click', () => {
    if (!sliderH) return;
    if (toolbarMuted) {
      toolbarMuted = false;
      sliderH.value = toolbarVolBeforeMute;
    } else {
      toolbarVolBeforeMute = sliderH.value > 0 ? sliderH.value : 40;
      toolbarMuted = true;
      sliderH.value = 0;
    }
    sliderH.dispatchEvent(
      new CustomEvent('k3-change', {
        bubbles: true,
        composed: true,
        detail: { value: sliderH.value },
      }),
    );
    setMuteChrome();
  });

  sliderH?.addEventListener('k3-input', () => {
    if (!sliderH) return;
    if (sliderH.value > 0) toolbarMuted = false;
    setMuteChrome();
  });
  sliderH?.addEventListener('k3-change', () => {
    if (!sliderH) return;
    if (sliderH.value > 0) toolbarMuted = false;
    setMuteChrome();
  });

  const nudge = (slider: SliderEl, dir: -1 | 1): void => {
    if (slider.variant === 'range') return;
    const step = slider.step > 0 ? slider.step : 1;
    const next = Math.min(slider.max, Math.max(slider.min, slider.value + dir * step));
    slider.value = next;
    slider.dispatchEvent(
      new CustomEvent('k3-change', {
        bubbles: true,
        composed: true,
        detail: { value: next },
      }),
    );
  };

  sliders.forEach((slider) => {
    slider
      .querySelector('.sl-pm[data-pm-slot="start"]')
      ?.addEventListener('click', () => nudge(slider, -1));
    slider
      .querySelector('.sl-pm[data-pm-slot="end"]')
      ?.addEventListener('click', () => nudge(slider, 1));
  });

  const setSlot = (el: HTMLElement, name: string, on: boolean): void => {
    if (on) {
      el.slot = name;
      el.hidden = false;
    } else {
      el.removeAttribute('slot');
      el.hidden = true;
    }
  };

  const sync = (): void => {
    const size = sizeGroup?.selectedValues()?.[0] || 'xs';
    const variant = variantGroup?.selectedValues()?.[0] || 'standard';
    const color = colorGroup?.selectedValues()?.[0] || 'primary';
    const isToolbar = variant === 'toolbar';
    const isRange = variant === 'range';
    const isCentered = variant === 'centered';
    const sliderVariant = isToolbar ? 'standard' : variant;
    const stopsOn = switchOn('sl-sw-stops');
    const iconOn = switchOn('sl-sw-icon');
    /* Toolbar chrome never shows a label — option is unavailable. */
    const labelOn = !isToolbar && switchOn('sl-sw-label');
    const viOn = switchOn('sl-sw-vi');
    const pmOn = switchOn('sl-sw-pm') && !isToolbar;
    const disabledOn = switchOn('sl-sw-disabled');
    const ttbOn = switchOn('sl-sw-ttb');
    /* Inset icon: standard · md+ only (M3 — not centered / range / toolbar). */
    const canIcon =
      sliderVariant === 'standard' &&
      !isToolbar &&
      (size === 'md' || size === 'lg' || size === 'xl');

    if (iconField) iconField.hidden = !canIcon;
    if (labelField) labelField.hidden = isToolbar;
    stageH?.classList.toggle('slider-lab-stage--toolbar', isToolbar);
    if (muteBtn) {
      muteBtn.hidden = !isToolbar;
      muteBtn.disabled = disabledOn;
      muteBtn.toggleAttribute('disabled', disabledOn);
    }
    if (caseV) caseV.hidden = isToolbar;
    if (guideV) guideV.hidden = isToolbar;
    if (guideHLabel) {
      guideHLabel.setAttribute(
        'data-i18n',
        isToolbar ? 'doc.slider.variant.toolbar' : 'doc.slider.demo.horizontal',
      );
      guideHLabel.textContent = isToolbar
        ? t('doc.slider.variant.toolbar')
        : t('doc.slider.demo.horizontal');
    }
    if (isToolbar) setMuteChrome();

    sliders.forEach((el) => {
      const isVertical = el.id === 'slider-lab-v';
      /* Range = horizontal only — disable the vertical demo. */
      const forceDisabled = disabledOn || (isRange && isVertical) || (isToolbar && isVertical);
      const elVariant =
        isToolbar || (isRange && isVertical) ? 'standard' : sliderVariant;
      const prevVariant = el.variant;

      el.size = size;
      el.setAttribute('size', size);
      el.variant = elVariant;
      el.setAttribute('variant', elVariant);
      el.color = color;
      el.setAttribute('color', color);
      el.topToBottom = isVertical && ttbOn;
      el.toggleAttribute('top-to-bottom', el.topToBottom);
      el.stops = stopsOn;
      el.toggleAttribute('stops', stopsOn);
      el.step = stopsOn ? 10 : 1;
      el.valueIndicator = viOn;
      el.toggleAttribute('value-indicator', viOn);
      el.insetIcon = iconOn && canIcon;
      el.toggleAttribute('inset-icon', el.insetIcon);
      el.disabled = forceDisabled;
      el.toggleAttribute('disabled', forceDisabled);
      el.label = labelOn ? 'Volume' : '';

      if (isCentered && !isToolbar) {
        if (prevVariant !== 'centered' || el.min !== -50 || el.max !== 50) {
          el.min = -50;
          el.max = 50;
          el.value = 0;
        }
      } else if (isRange && !isVertical && !isToolbar) {
        if (prevVariant !== 'range' || el.min !== 0 || el.max !== 100) {
          el.min = 0;
          el.max = 100;
          el.valueStart = 20;
          el.valueEnd = 70;
          el.setAttribute('value-start', '20');
          el.setAttribute('value-end', '70');
        }
      } else if (
        prevVariant === 'centered' ||
        prevVariant === 'range' ||
        el.min !== 0 ||
        el.max !== 100
      ) {
        el.min = 0;
        el.max = 100;
        if (!isToolbar || el.id !== 'slider-lab-h' || toolbarMuted) {
          el.value = isToolbar && toolbarMuted ? 0 : 40;
        } else if (el.value < 0 || el.value > 100) {
          el.value = 40;
        }
      }

      el.querySelectorAll<HTMLElement>('.sl-inset-icon').forEach((node) => {
        setSlot(node, 'icon', el.insetIcon);
      });
      el.querySelectorAll<HTMLElement>('.sl-inset-icon-min').forEach((node) => {
        setSlot(node, 'icon-min', el.insetIcon);
      });
      el.querySelectorAll<HTMLElement>('.sl-pm').forEach((btn) => {
        const showPm = pmOn && !forceDisabled && !isRange;
        setSlot(btn, btn.dataset.pmSlot ?? '', showPm);
        if ('disabled' in btn) {
          (btn as HTMLElement & { disabled: boolean }).disabled = forceDisabled;
        }
      });
    });
  };

  sizeGroup?.addEventListener('k3-change', () => queueMicrotask(sync));
  variantGroup?.addEventListener('k3-change', () => queueMicrotask(sync));
  colorGroup?.addEventListener('k3-change', () => queueMicrotask(sync));
  lab.querySelectorAll<SwitchEl>('k3-switch').forEach((sw) => {
    sw.addEventListener('k3-change', () => queueMicrotask(sync));
  });
  sync();
}

/** Buttons Pill demos — single-select within each group; lone pills toggle. */
function wireButtonPillDemos(): void {
  const page = document.querySelector<HTMLElement>('[data-page="buttons-pill"]');
  if (!page) return;

  type Pill = HTMLElement & { selected: boolean };
  const setSelected = (pill: Pill, on: boolean): void => {
    pill.selected = on;
    pill.toggleAttribute('selected', on);
  };

  page.querySelectorAll<HTMLElement>('[data-button-pill-group]').forEach((group) => {
    group.addEventListener('k3-activate', (e) => {
      const t = (e.target as HTMLElement | null)?.closest('k3-button-pill') as Pill | null;
      if (!t || !group.contains(t)) return;
      group.querySelectorAll<Pill>('k3-button-pill').forEach((p) => setSelected(p, p === t));
    });
  });

  /* Selected section — standalone pills toggle on / off */
  page.querySelectorAll<Pill>('k3-button-pill').forEach((pill) => {
    if (pill.closest('[data-button-pill-group]')) return;
    pill.addEventListener('k3-activate', () => setSelected(pill, !pill.selected));
  });
}

/**
 * Meet call bar — Reactions toggles `slot=expand` (click again to hide).
 * Strip scaleY opens upward (bottom origin) for bottom-of-screen toolbars.
 */
function wireMeetToolbarDemo(): void {
  const toolbar = document.getElementById('meet-call-toolbar') as
    | (HTMLElement & { expanded: boolean })
    | null;
  const group = document.getElementById('meet-call-actions');
  if (!toolbar || !group || group.dataset.meetWired) return;
  group.dataset.meetWired = '1';

  group.addEventListener('k3-change', (e) => {
    const values = (e as CustomEvent<{ values?: string[] }>).detail?.values ?? [];
    const open = values.includes('reactions');
    toolbar.expanded = open;
    toolbar.toggleAttribute('expanded', open);
  });
}

function wireDrawerLayoutDemo(): void {
  const layout = document.getElementById('demo-drawer-layout') as
    | (HTMLElement & {
        mode: string;
        toggleStart: () => void;
      })
    | null;
  const modes = document.getElementById('demo-drawer-mode');
  const menu = document.getElementById('demo-drawer-menu');
  if (!layout || !modes || modes.dataset.drawerWired) return;
  modes.dataset.drawerWired = '1';

  modes.addEventListener('k3-change', (e) => {
    const values = (e as CustomEvent<{ values?: string[] }>).detail?.values ?? [];
    const next = values[0];
    if (next) layout.mode = next;
  });
  menu?.addEventListener('k3-click', () => layout.toggleStart());
}

void boot();
