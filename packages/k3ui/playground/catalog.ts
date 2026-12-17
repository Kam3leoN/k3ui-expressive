/**
 * Docs catalog — one entry per component (material.io /components style).
 * `product` marks which npm package owns the CE (`k3ux` → badge / pack section).
 * The playground doc is a **unified** catalog (no UI/UX product switch).
 */
import { USAGE_BY_PAGE } from './usage-snippets.js';

export type DocProduct = 'k3ui' | 'k3ux';

export interface DocComponent {
  id: string;
  category: string;
  title: string;
  titleKey: string;
  blurbKey: string;
  /** Defaults to `k3ui`. */
  product?: DocProduct;
  /** Maison / non-M3 component — hero may show a Custom status chip. */
  custom?: boolean;
}

export const DOC_CATEGORIES = [
  'Buttons',
  'Actions',
  'Inputs',
  'Feedback',
  'Charts',
  'Animation',
  'Containment',
  'Navigation',
  'Layout',
  'Helpers',
  'Utilities',
  'Styles',
  'Resources',
] as const;

/** @deprecated Doc is unified — kept for pack URL / legacy callers. */
let activeDocProduct: DocProduct = 'k3ui';

/** @deprecated Prefer {@link catalogEntryProduct} on each entry. */
export function getDocProduct(): DocProduct {
  return activeDocProduct;
}

/** @deprecated No-op for nav/catalog; pack builder no longer remounts on this. */
export function setDocProduct(product: DocProduct): void {
  activeDocProduct = product;
}

/**
 * Nav / catalog labels follow **Family → Type**, then alphabetical.
 * Base type = family name alone (e.g. "Buttons", "FAB").
 * Variants = "Family Type" (e.g. "Buttons Group", "FAB Extended").
 */
/**
 * Legacy hash → canonical slug (title-aligned: Family-Type kebab).
 * Old bookmarks keep working via {@link resolvePageId}.
 */
/**
 * Page-id aliases (short names + CE tags without/with `k3-` prefix).
 * Prefer adding here when a custom element name ≠ catalog page id.
 */
export const PAGE_ID_ALIASES: Record<string, string> = {
  /* Buttons family */
  button: 'buttons',
  'k3-button': 'buttons',
  'icon-button': 'buttons-icon',
  'k3-icon-button': 'buttons-icon',
  'button-arrow': 'buttons-group',
  'buttons-arrow': 'buttons-group',
  'button-card': 'buttons',
  'buttons-card': 'buttons',
  'button-grid': 'buttons-grid',
  'k3-button-grid': 'buttons-grid',
  'button-group': 'buttons-group',
  'k3-button-group': 'buttons-group',
  'button-menu': 'buttons-menu',
  'k3-button-menu': 'buttons-menu',
  'button-pad': 'buttons-pad',
  'k3-button-pad': 'buttons-pad',
  'button-pill': 'buttons-pill',
  'k3-button-pill': 'buttons-pill',
  'button-smart': 'buttons-smart',
  'k3-button-smart': 'buttons-smart',
  'split-button': 'buttons-split',
  'k3-split-button': 'buttons-split',
  'button-segmented': 'buttons-segmented',
  'k3-button-segmented': 'buttons-segmented',
  /* Navigation / chrome */
  index: 'index-list',
  'k3-index-list': 'index-list',
  'extended-fab': 'fab-extended',
  'k3-extended-fab': 'fab-extended',
  'doc-nav': 'prev-next',
  'k3-doc-nav': 'prev-next',
  'nav-bar': 'navigation-bar',
  'k3-nav-bar': 'navigation-bar',
  'k3-nav-item': 'navigation-bar',
  'nav-rail': 'navigation-rail',
  'k3-nav-rail': 'navigation-rail',
  'nav-drawer': 'drawer-layout',
  'k3-nav-drawer': 'drawer-layout',
  'navigation-drawer': 'navigation-drawer',
  'k3-navigation-drawer': 'navigation-drawer',
  'k3-navigation-drawer-item': 'navigation-drawer',
  'top-app-bar': 'app-bar',
  'k3-top-app-bar': 'app-bar',
  'appbar': 'app-bar',
  /* Search / loading / chips */
  search: 'search-view',
  'k3-search': 'search-view',
  'k3-search-view': 'search-view',
  'loading-indicator': 'loading',
  'k3-loading-indicator': 'loading',
  'k3-loading': 'loading',
  'chip-set': 'chip',
  'k3-chip-set': 'chip',
  'card-set': 'card',
  'k3-card-set': 'card',
  'form-field': 'form-field',
  'k3-form-field': 'form-field',
  /* Nested / child tags → parent page */
  'menu-item': 'menu',
  'k3-menu-item': 'menu',
  'menu-group': 'menu',
  'k3-menu-group': 'menu',
  'list-item': 'list',
  'k3-list-item': 'list',
  'carousel-item': 'carousel',
  'k3-carousel-item': 'carousel',
  'coverflow-item': 'coverflow',
  'k3-coverflow-item': 'coverflow',
  'nav-menu-item': 'nav-menu',
  'k3-nav-menu-item': 'nav-menu',
  'fab-menu-item': 'fab-menu',
  'k3-fab-menu-item': 'fab-menu',
  step: 'stepper',
  'k3-step': 'stepper',
  'step-panel': 'stepper',
  'k3-step-panel': 'stepper',
  'stepper-next': 'stepper',
  'k3-stepper-next': 'stepper',
  'stepper-previous': 'stepper',
  'k3-stepper-previous': 'stepper',
  calendar: 'date-picker',
  'k3-calendar': 'date-picker',
  'date-picker-toggle': 'date-picker',
  'k3-date-picker-toggle': 'date-picker',
  'time-picker-toggle': 'time-picker',
  'k3-time-picker-toggle': 'time-picker',
  'time-picker-dial': 'time-picker',
  'k3-time-picker-dial': 'time-picker',
  'k3-timetable': 'timetable',
  'k3-divider': 'divider',
  /* Styles / misc */
  colors: 'color-roles',
  'colors-roles': 'color-roles',
  'colors-palettes': 'color-palettes',
  'colors-m2': 'color-extras',
  'm2-colors': 'color-extras',
  accessibility: 'a11y',
  lazy: 'lazy',
  'k3-lazy': 'lazy',
  home: 'home',
  accueil: 'home',
  hub: 'home',
  /* Doc hub pages (not in DOC_COMPONENTS) */
  start: 'quick-start',
  'quick-start': 'quick-start',
  'getting-started': 'quick-start',
  demarrage: 'quick-start',
  'démarrage': 'quick-start',
  pack: 'pack',
  'pack-builder': 'pack',
  builder: 'pack',
  showcase: 'showcase',
  demo: 'showcase',
  demos: 'showcase',
  exemple: 'showcase',
  exemples: 'showcase',
  example: 'showcase',
  examples: 'showcase',
  motifs: 'showcase',
  sponsors: 'sponsors',
  sponsor: 'sponsors',
  partenaires: 'sponsors',
  partenaire: 'sponsors',
  overview: 'overview',
  apercu: 'overview',
  'aperçu': 'overview',
  browsers: 'browsers',
  navigateurs: 'browsers',
  accordion: 'expansion-panel',
  'k3-accordion': 'expansion-panel',
  'expansion-panel': 'expansion-panel',
  'k3-expansion-panel': 'expansion-panel',
  'avatar-group': 'avatar',
  'k3-avatar-group': 'avatar',
  'tree-item': 'tree',
  'k3-tree-item': 'tree',
  'stepper-reset': 'stepper',
  'k3-stepper-reset': 'stepper',
  'bottom-sheet': 'sheet',
  'k3-bottom-sheet': 'sheet',
  'side-sheet': 'sheet',
  'k3-side-sheet': 'sheet',
  /* k3ux */
  'heart-burst': 'icons-burst',
  'k3-heart-burst': 'icons-burst',
  'fab-dial': 'fab-dial',
  'k3-fab-dial': 'fab-dial',
  /* voice-ring removed — legacy bookmarks → orb-face */
  'voice-ring': 'orb-face',
  'k3-voice-ring': 'orb-face',
  'orb-face': 'orb-face',
  'k3-orb-face': 'orb-face',
  'swipe-deck': 'swipe-deck',
  'k3-swipe-deck': 'swipe-deck',
  'photo-stack': 'photo-stack',
  'k3-photo-stack': 'photo-stack',
  /* swap-panel removed — legacy bookmarks → swipe-deck */
  'swap-panel': 'swipe-deck',
  'k3-swap-panel': 'swipe-deck',
  /* truncate removed — legacy bookmarks → tooltip */
  truncate: 'tooltip',
  'k3-truncate': 'tooltip',
  /* wheel-picker renamed → scroll-picker */
  'wheel-picker': 'scroll-picker',
  'k3-wheel-picker': 'scroll-picker',
  'scroll-picker': 'scroll-picker',
  'k3-scroll-picker': 'scroll-picker',
  /* pagination removed — built into k3-table / index-list */
  pagination: 'table',
  'k3-pagination': 'table',
  'pagination-alpha': 'index-list',
  'k3-pagination-alpha': 'index-list',
  /* removed arcade comps */
  'mood-calendar': 'date-picker',
  'k3-mood-calendar': 'date-picker',
  'emoji-reaction': 'thumbs',
  'k3-emoji-reaction': 'thumbs',
  'power-off-slide': 'slider',
  'k3-power-off-slide': 'slider',
  /* removed — not useful as standalone UI primitives */
  'slide-group': 'chip',
  'k3-slide-group': 'chip',
  'adaptive-layout': 'split-pane',
  'k3-adaptive-layout': 'split-pane',
  'audio-player': 'sound-fx',
  'k3-audio-player': 'sound-fx',
  'music-toggle': 'sound-fx',
  'k3-music-toggle': 'sound-fx',
  /* price-flow / number-animation removed — legacy bookmarks → text-bounce */
  'price-flow': 'text-bounce',
  'k3-price-flow': 'text-bounce',
  'number-animation': 'text-bounce',
  'k3-number-animation': 'text-bounce',
  /* Type scale lives under Styles → Typography (k3-headline demos redundant) */
  headline: 'typography',
  'k3-headline': 'typography',
};

/** Canonical page id (applies aliases). */
export function resolvePageId(id: string): string {
  const key = String(id || '').trim().toLowerCase();
  return PAGE_ID_ALIASES[key] ?? PAGE_ID_ALIASES[key.replace(/^k3-/, '')] ?? id;
}

/** Hub / meta doc pages that exist as `data-page` but not in DOC_COMPONENTS. */
export const DOC_HUB_PAGES = [
  'home',
  'quick-start',
  'pack',
  'showcase',
  'sponsors',
  'overview',
  'browsers',
] as const;

export type DocHubPage = (typeof DOC_HUB_PAGES)[number];

export function isDocHubPage(id: string): id is DocHubPage {
  return (DOC_HUB_PAGES as readonly string[]).includes(id);
}

function pageIdExists(id: string): boolean {
  return isDocHubPage(id) || DOC_COMPONENTS.some((x) => x.id === id);
}

/** Lazy tag → page index from Usage snippets (`k3-button` → `buttons`). */
let usageTagIndex: Map<string, string> | null = null;

function getUsageTagIndex(): Map<string, string> {
  if (usageTagIndex) return usageTagIndex;
  const map = new Map<string, string>();
  /* Prefer primary component (index 0) when the same tag appears on several pages. */
  const ranked = Object.entries(USAGE_BY_PAGE).flatMap(([pageId, snip]) =>
    (snip.components || []).map((tag, i) => ({
      pageId,
      tag: String(tag || '').trim().toLowerCase(),
      rank: i,
    })),
  );
  ranked.sort((a, b) => a.rank - b.rank);
  for (const { pageId, tag, rank } of ranked) {
    if (!tag || !pageIdExists(pageId)) continue;
    const bare = tag.replace(/^k3-/, '');
    const prev = map.get(tag);
    if (prev && rank > 0) continue;
    if (!map.has(tag) || rank === 0) {
      map.set(tag, pageId);
      if (bare) map.set(bare, pageId);
    }
  }
  usageTagIndex = map;
  return map;
}

/**
 * Resolve a user/tag-ish id to a real catalog page.
 * `k3-card` → `card`, `k3-button` → `buttons`, `k3-nav-bar` → `navigation-bar`.
 * Returns null if nothing matches — callers should search the catalog instead.
 */
export function resolveAssistantPageId(raw: string): string | null {
  let input = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^<+|>+$/g, '')
    .replace(/\s+/g, '-');
  if (!input) return null;
  /* Allow bare tag with angle brackets already stripped; drop trailing punctuation. */
  input = input.replace(/[?!.,;:]+$/g, '');

  const stripped = input.replace(/^k3ux-/, '').replace(/^k3-/, '');

  const candidates = [
    input,
    stripped,
    `${stripped}s`,
    stripped.endsWith('s') ? stripped.slice(0, -1) : '',
    stripped.replace(/-indicator$/, ''),
    stripped.replace(/-view$/, ''),
    stripped.replace(/^top-/, ''),
    stripped.replace(/-item$/, ''),
    stripped.replace(/-group$/, ''),
    stripped.replace(/-set$/, ''),
    stripped.replace(/-toggle$/, ''),
    stripped.replace(/-dial$/, ''),
    stripped.replace(/-panel$/, ''),
  ].filter(Boolean);

  /* Aliases / heuristics first — Usage snippets may list secondary tags (banner ships k3-top-app-bar). */
  for (const c of candidates) {
    const id = resolvePageId(c);
    if (pageIdExists(id)) return id;
  }

  const usage = getUsageTagIndex();
  const fromUsage = usage.get(input) || usage.get(stripped);
  if (fromUsage && pageIdExists(fromUsage)) return fromUsage;

  /* Fuzzy: page id equals / starts with / contains the stripped tag. */
  const pool = DOC_COMPONENTS;
  const exact = pool.find((c) => c.id === stripped);
  if (exact) return exact.id;

  const starts = pool.filter(
    (c) => c.id.startsWith(`${stripped}-`) || c.id.startsWith(stripped),
  );
  if (starts.length === 1) return starts[0]!.id;
  /* Prefer shortest id among prefix matches (card before card-holo). */
  if (starts.length > 1) {
    starts.sort((a, b) => a.id.length - b.id.length || a.id.localeCompare(b.id));
    if (starts[0]!.id === stripped || starts[0]!.id.startsWith(`${stripped}-`)) {
      return starts[0]!.id;
    }
  }

  const contains = pool.filter(
    (c) =>
      c.id.includes(stripped) ||
      stripped.includes(c.id) ||
      c.title.toLowerCase().replace(/\s+/g, '-') === stripped,
  );
  if (contains.length === 1) return contains[0]!.id;
  if (contains.length > 1) {
    contains.sort((a, b) => a.id.length - b.id.length || a.id.localeCompare(b.id));
    return contains[0]!.id;
  }

  return null;
}

export const DOC_COMPONENTS: DocComponent[] = [
  // Buttons — Family Type · alpha: Grid · Group · Icon · Menu · Pad · Pill · Smart · Split
  {
    id: 'buttons',
    category: 'Buttons',
    title: 'Buttons',
    titleKey: 'doc.button.title',
    blurbKey: 'doc.button.blurb',
  },
  {
    id: 'buttons-grid',
    category: 'Buttons',
    title: 'Buttons Grid',
    titleKey: 'doc.button-grid.title',
    blurbKey: 'doc.button-grid.blurb',
    custom: true,
  },
  {
    id: 'buttons-group',
    category: 'Buttons',
    title: 'Buttons Group',
    titleKey: 'doc.button-group.title',
    blurbKey: 'doc.button-group.blurb',
  },
  {
    id: 'buttons-icon',
    category: 'Buttons',
    title: 'Buttons Icon',
    titleKey: 'doc.icon-button.title',
    blurbKey: 'doc.icon-button.blurb',
  },
  {
    id: 'buttons-menu',
    category: 'Buttons',
    title: 'Buttons Menu',
    titleKey: 'doc.button-menu.title',
    blurbKey: 'doc.button-menu.blurb',
  },
  {
    id: 'buttons-pad',
    category: 'Buttons',
    title: 'Buttons Pad',
    titleKey: 'doc.button-pad.title',
    blurbKey: 'doc.button-pad.blurb',
  },
  {
    id: 'buttons-pill',
    category: 'Buttons',
    title: 'Buttons Pill',
    titleKey: 'doc.button-pill.title',
    blurbKey: 'doc.button-pill.blurb',
  },
  {
    id: 'buttons-segmented',
    category: 'Buttons',
    title: 'Buttons Segmented',
    titleKey: 'doc.button-segmented.title',
    blurbKey: 'doc.button-segmented.blurb',
  },
  {
    id: 'buttons-smart',
    category: 'Buttons',
    title: 'Buttons Smart',
    titleKey: 'doc.button-smart.title',
    blurbKey: 'doc.button-smart.blurb',
  },
  {
    id: 'buttons-split',
    category: 'Buttons',
    title: 'Buttons Split',
    titleKey: 'doc.split-button.title',
    blurbKey: 'doc.split-button.blurb',
  },
  // Actions — FAB family · alpha: FAB · Dial · Extended · Menu · Rail · then Ripple
  {
    id: 'fab',
    category: 'Actions',
    title: 'FAB',
    titleKey: 'doc.fab.title',
    blurbKey: 'doc.fab.blurb',
  },
  {
    id: 'fab-dial',
    category: 'Actions',
    title: 'FAB Dial',
    titleKey: 'doc.fab-dial.title',
    blurbKey: 'doc.fab-dial.blurb',
  },
  {
    id: 'fab-extended',
    category: 'Actions',
    title: 'FAB Extended',
    titleKey: 'doc.extended-fab.title',
    blurbKey: 'doc.extended-fab.blurb',
  },
  {
    id: 'fab-menu',
    category: 'Actions',
    title: 'FAB Menu',
    titleKey: 'doc.fab-menu.title',
    blurbKey: 'doc.fab-menu.blurb',
  },
  {
    id: 'fab-rail',
    category: 'Actions',
    title: 'FAB Rail',
    titleKey: 'doc.fab-rail.title',
    blurbKey: 'doc.fab-rail.blurb',
  },
  {
    id: 'ripple',
    category: 'Actions',
    title: 'Ripple',
    titleKey: 'doc.ripple.title',
    blurbKey: 'doc.ripple.blurb',
  },
  {
    id: 'shape-chip',
    category: 'Actions',
    title: 'Shape Chip',
    titleKey: 'doc.shape-chip.title',
    blurbKey: 'doc.shape-chip.blurb',
  },
  // Inputs
  {
    id: 'text-field',
    category: 'Inputs',
    title: 'Text fields',
    titleKey: 'doc.text-field.title',
    blurbKey: 'doc.text-field.blurb',
  },
  {
    id: 'textarea',
    category: 'Inputs',
    title: 'Text area',
    titleKey: 'doc.textarea.title',
    blurbKey: 'doc.textarea.blurb',
  },
  {
    id: 'field-group',
    category: 'Inputs',
    title: 'Field group',
    titleKey: 'doc.field-group.title',
    blurbKey: 'doc.field-group.blurb',
  },
  {
    id: 'form-field',
    category: 'Inputs',
    title: 'Form field',
    titleKey: 'doc.form-field.title',
    blurbKey: 'doc.form-field.blurb',
  },
  {
    id: 'pin-field',
    category: 'Inputs',
    title: 'PIN field',

    titleKey: 'doc.pin-field.title',
    blurbKey: 'doc.pin-field.blurb',
  },
  {
    id: 'select',
    category: 'Inputs',
    title: 'Select',
    titleKey: 'doc.select.title',
    blurbKey: 'doc.select.blurb',
  },
  {
    id: 'checkbox',
    category: 'Inputs',
    title: 'Checkbox',
    titleKey: 'doc.checkbox.title',
    blurbKey: 'doc.checkbox.blurb',
  },
  {
    id: 'radio',
    category: 'Inputs',
    title: 'Radio',
    titleKey: 'doc.radio.title',
    blurbKey: 'doc.radio.blurb',
  },
  {
    id: 'switch',
    category: 'Inputs',
    title: 'Switch',
    titleKey: 'doc.switch.title',
    blurbKey: 'doc.switch.blurb',
  },
  {
    id: 'chip',
    category: 'Inputs',
    title: 'Chips',
    titleKey: 'doc.chip.title',
    blurbKey: 'doc.chip.blurb',
  },
  {
    id: 'autocomplete',
    category: 'Inputs',
    title: 'Autocomplete',
    titleKey: 'doc.autocomplete.title',
    blurbKey: 'doc.autocomplete.blurb',
  },
  {
    id: 'search-view',
    category: 'Inputs',
    title: 'Search view',
    titleKey: 'doc.search-view.title',
    blurbKey: 'doc.search-view.blurb',
  },
  {
    id: 'counter',
    category: 'Inputs',
    title: 'Counter',
    titleKey: 'doc.counter.title',
    blurbKey: 'doc.counter.blurb',
  },
  {
    id: 'signature',
    category: 'Inputs',
    title: 'Signature',
    titleKey: 'doc.signature.title',
    blurbKey: 'doc.signature.blurb',
    product: 'k3ux',
  },
  {
    id: 'slider',
    category: 'Inputs',
    title: 'Slider',
    titleKey: 'doc.slider.title',
    blurbKey: 'doc.slider.blurb',
  },
  {
    id: 'rating',
    category: 'Inputs',
    title: 'Rating',
    titleKey: 'doc.rating.title',
    blurbKey: 'doc.rating.blurb',
    product: 'k3ux',
  },
  {
    id: 'thumbs',
    category: 'Inputs',
    title: 'Thumbs',
    titleKey: 'doc.thumbs.title',
    blurbKey: 'doc.thumbs.blurb',
    product: 'k3ux',
  },
  {
    id: 'date-picker',
    category: 'Inputs',
    title: 'Date picker',
    titleKey: 'doc.date-picker.title',
    blurbKey: 'doc.date-picker.blurb',
  },
  {
    id: 'time-picker',
    category: 'Inputs',
    title: 'Time picker',
    titleKey: 'doc.time-picker.title',
    blurbKey: 'doc.time-picker.blurb',
  },
  {
    id: 'scroll-picker',
    category: 'Inputs',
    title: 'Scroll picker',
    titleKey: 'doc.scroll-picker.title',
    blurbKey: 'doc.scroll-picker.blurb',
    product: 'k3ux',
  },
  // Feedback
  {
    id: 'progress',
    category: 'Feedback',
    title: 'Progress',
    titleKey: 'doc.progress.title',
    blurbKey: 'doc.progress.blurb',
  },
  {
    id: 'loading',
    category: 'Feedback',
    title: 'Loading indicator',
    titleKey: 'doc.loading.title',
    blurbKey: 'doc.loading.blurb',
  },
  {
    id: 'skeleton',
    category: 'Feedback',
    title: 'Skeleton',
    titleKey: 'doc.skeleton.title',
    blurbKey: 'doc.skeleton.blurb',
  },
  {
    id: 'lazy',
    category: 'Feedback',
    title: 'Lazy loading',
    titleKey: 'doc.lazy.title',
    blurbKey: 'doc.lazy.blurb',
  },
  {
    id: 'snackbar',
    category: 'Feedback',
    title: 'Snackbar',
    titleKey: 'doc.snackbar.title',
    blurbKey: 'doc.snackbar.blurb',
  },
  {
    id: 'toast',
    category: 'Feedback',
    title: 'Toast',
    titleKey: 'doc.toast.title',
    blurbKey: 'doc.toast.blurb',
  },
  {
    id: 'alert',
    category: 'Feedback',
    title: 'Alert',
    titleKey: 'doc.alert.title',
    blurbKey: 'doc.alert.blurb',
  },
  {
    id: 'banner',
    category: 'Feedback',
    title: 'Banner',
    titleKey: 'doc.banner.title',
    blurbKey: 'doc.banner.blurb',
  },
  {
    id: 'dialog',
    category: 'Feedback',
    title: 'Dialog',
    titleKey: 'doc.dialog.title',
    blurbKey: 'doc.dialog.blurb',
  },
  {
    id: 'tooltip',
    category: 'Feedback',
    title: 'Tooltip',
    titleKey: 'doc.tooltip.title',
    blurbKey: 'doc.tooltip.blurb',
  },
  {
    id: 'badge',
    category: 'Feedback',
    title: 'Badge',
    titleKey: 'doc.badge.title',
    blurbKey: 'doc.badge.blurb',
  },
  {
    id: 'status',
    category: 'Feedback',
    title: 'Status',
    titleKey: 'doc.status.title',
    blurbKey: 'doc.status.blurb',
  },
  {
    id: 'kbd',
    category: 'Feedback',
    title: 'Kbd',
    titleKey: 'doc.kbd.title',
    blurbKey: 'doc.kbd.blurb',
  },
  {
    id: 'countdown',
    category: 'Feedback',
    title: 'Countdown',
    titleKey: 'doc.countdown.title',
    blurbKey: 'doc.countdown.blurb',
    product: 'k3ux',
  },
  {
    id: 'marquee',
    category: 'Feedback',
    title: 'Marquee',
    titleKey: 'doc.marquee.title',
    blurbKey: 'doc.marquee.blurb',
    product: 'k3ux',
  },
  {
    id: 'sound-fx',
    category: 'Feedback',
    title: 'Sound FX',
    titleKey: 'doc.sound-fx.title',
    blurbKey: 'doc.sound-fx.blurb',
    product: 'k3ux',
  },
  // k3ux — decorative UX / animations (companion package)
  {
    id: 'confetti',
    category: 'Animation',
    title: 'Confetti',
    titleKey: 'doc.confetti.title',
    blurbKey: 'doc.confetti.blurb',
    product: 'k3ux',
  },
  {
    id: 'snow',
    category: 'Animation',
    title: 'Snow',
    titleKey: 'doc.snow.title',
    blurbKey: 'doc.snow.blurb',
    product: 'k3ux',
  },
  {
    id: 'firework',
    category: 'Animation',
    title: 'Firework',
    titleKey: 'doc.firework.title',
    blurbKey: 'doc.firework.blurb',
    product: 'k3ux',
  },
  {
    id: 'sparkle-mouse',
    category: 'Animation',
    title: 'Sparkle mouse',
    titleKey: 'doc.sparkle-mouse.title',
    blurbKey: 'doc.sparkle-mouse.blurb',
    product: 'k3ux',
  },
  {
    id: 'orb-face',
    category: 'Animation',
    title: 'Orb face',
    titleKey: 'doc.orb-face.title',
    blurbKey: 'doc.orb-face.blurb',
    product: 'k3ux',
  },
  {
    id: 'text-bounce',
    category: 'Animation',
    title: 'Text bounce',
    titleKey: 'doc.text-bounce.title',
    blurbKey: 'doc.text-bounce.blurb',
    product: 'k3ux',
  },
  {
    id: 'text-scramble',
    category: 'Animation',
    title: 'Text scramble',
    titleKey: 'doc.text-scramble.title',
    blurbKey: 'doc.text-scramble.blurb',
    product: 'k3ux',
  },
  {
    id: 'icons-burst',
    category: 'Animation',
    title: 'Icons burst',
    titleKey: 'doc.icons-burst.title',
    blurbKey: 'doc.icons-burst.blurb',
    product: 'k3ux',
  },
  {
    id: 'halftone',
    category: 'Animation',
    title: 'Halftone',
    titleKey: 'doc.halftone.title',
    blurbKey: 'doc.halftone.blurb',
    product: 'k3ux',
  },
  {
    id: 'parallax',
    category: 'Animation',
    title: 'Parallax',
    titleKey: 'doc.parallax.title',
    blurbKey: 'doc.parallax.blurb',
    product: 'k3ux',
  },
  {
    id: 'card-holo',
    category: 'Containment',
    title: 'Card holographic',
    titleKey: 'doc.card-holo.title',
    blurbKey: 'doc.card-holo.blurb',
    product: 'k3ux',
  },
  {
    id: 'card-lenticular',
    category: 'Containment',
    title: 'Card lenticular',
    titleKey: 'doc.card-lenticular.title',
    blurbKey: 'doc.card-lenticular.blurb',
    product: 'k3ux',
  },
  {
    id: 'card-scratch',
    category: 'Containment',
    title: 'Card scratch',
    titleKey: 'doc.card-scratch.title',
    blurbKey: 'doc.card-scratch.blurb',
    product: 'k3ux',
  },
  {
    id: 'swipe-deck',
    category: 'Containment',
    title: 'Swipe deck',
    titleKey: 'doc.swipe-deck.title',
    blurbKey: 'doc.swipe-deck.blurb',
    product: 'k3ux',
  },
  {
    id: 'photo-stack',
    category: 'Containment',
    title: 'Photo stack',
    titleKey: 'doc.photo-stack.title',
    blurbKey: 'doc.photo-stack.blurb',
    product: 'k3ux',
  },
  {
    id: 'qr-code',
    category: 'Feedback',
    title: 'QR code',
    titleKey: 'doc.qr-code.title',
    blurbKey: 'doc.qr-code.blurb',
    product: 'k3ux',
  },
  // Charts — bar / line / other (k3-chart pages) → k3ux
  {
    id: 'charts-bar',
    category: 'Charts',
    title: 'Bar charts',
    titleKey: 'doc.charts-bar.title',
    blurbKey: 'doc.charts-bar.blurb',
    product: 'k3ux',
  },
  {
    id: 'charts-line',
    category: 'Charts',
    title: 'Line charts',
    titleKey: 'doc.charts-line.title',
    blurbKey: 'doc.charts-line.blurb',
    product: 'k3ux',
  },
  {
    id: 'charts-other',
    category: 'Charts',
    title: 'Other charts',
    titleKey: 'doc.charts-other.title',
    blurbKey: 'doc.charts-other.blurb',
    product: 'k3ux',
  },
  // Containment — decorative card effects (holo / lenticular / scratch) live in `k3ux`
  {
    id: 'avatar',
    category: 'Containment',
    title: 'Avatars',
    titleKey: 'doc.avatar.title',
    blurbKey: 'doc.avatar.blurb',
  },
  {
    id: 'bubble',
    category: 'Containment',
    title: 'Bubble',
    titleKey: 'doc.bubble.title',
    blurbKey: 'doc.bubble.blurb',
  },
  {
    id: 'quote',
    category: 'Containment',
    title: 'Quote',
    titleKey: 'doc.quote.title',
    blurbKey: 'doc.quote.blurb',
  },
  {
    id: 'codeblock',
    category: 'Containment',
    title: 'Code block',
    titleKey: 'doc.codeblock.title',
    blurbKey: 'doc.codeblock.blurb',
  },
  {
    id: 'carousel',
    category: 'Containment',
    title: 'Carousel',
    titleKey: 'doc.carousel.title',
    blurbKey: 'doc.carousel.blurb',
  },
  {
    id: 'coverflow',
    category: 'Containment',
    title: 'Cover flow',
    titleKey: 'doc.coverflow.title',
    blurbKey: 'doc.coverflow.blurb',
  },
  {
    id: 'card',
    category: 'Containment',
    title: 'Cards',
    titleKey: 'doc.card.title',
    blurbKey: 'doc.card.blurb',
  },
  {
    id: 'menu',
    category: 'Containment',
    title: 'Menus',
    titleKey: 'doc.menu.title',
    blurbKey: 'doc.menu.blurb',
  },
  {
    id: 'list',
    category: 'Containment',
    title: 'Lists',
    titleKey: 'doc.list.title',
    blurbKey: 'doc.list.blurb',
  },
  {
    id: 'divider',
    category: 'Containment',
    title: 'Divider',
    titleKey: 'doc.divider.title',
    blurbKey: 'doc.divider.blurb',
  },
  {
    id: 'tree',
    category: 'Containment',
    title: 'Tree',
    titleKey: 'doc.tree.title',
    blurbKey: 'doc.tree.blurb',
  },
  {
    id: 'split-pane',
    category: 'Containment',
    title: 'Split pane',
    titleKey: 'doc.split-pane.title',
    blurbKey: 'doc.split-pane.blurb',
  },
  {
    id: 'content-pane',
    category: 'Containment',
    title: 'Content pane',
    titleKey: 'doc.content-pane.title',
    blurbKey: 'doc.content-pane.blurb',
  },
  {
    id: 'expansion-panel',
    category: 'Containment',
    title: 'Expansion panel',
    titleKey: 'doc.expansion-panel.title',
    blurbKey: 'doc.expansion-panel.blurb',
  },
  {
    id: 'command-palette',
    category: 'Containment',
    title: 'Command palette',
    titleKey: 'doc.command-palette.title',
    blurbKey: 'doc.command-palette.blurb',
  },
  {
    id: 'iso-filter',
    category: 'Containment',
    title: 'Iso filter',
    titleKey: 'doc.iso-filter.title',
    blurbKey: 'doc.iso-filter.blurb',
    product: 'k3ux',
  },
  {
    id: 'masonry',
    category: 'Containment',
    title: 'Masonry',
    titleKey: 'doc.masonry.title',
    blurbKey: 'doc.masonry.blurb',
    product: 'k3ux',
  },
  {
    id: 'table',
    category: 'Containment',
    title: 'Tables',
    titleKey: 'doc.table.title',
    blurbKey: 'doc.table.blurb',
  },
  {
    id: 'timetable',
    category: 'Containment',
    title: 'Timetable',
    titleKey: 'doc.timetable.title',
    blurbKey: 'doc.timetable.blurb',
    custom: true,
  },
  {
    id: 'sheet',
    category: 'Containment',
    title: 'Sheets',
    titleKey: 'doc.sheet.title',
    blurbKey: 'doc.sheet.blurb',
  },
  // Navigation
  {
    id: 'breadcrumb',
    category: 'Navigation',
    title: 'Breadcrumb',
    titleKey: 'doc.breadcrumb.title',
    blurbKey: 'doc.breadcrumb.blurb',
  },
  {
    id: 'toc',
    category: 'Navigation',
    title: 'Table of contents',
    titleKey: 'doc.toc.title',
    blurbKey: 'doc.toc.blurb',
  },
  {
    id: 'app-bar',
    category: 'Navigation',
    title: 'App bars',
    titleKey: 'doc.app-bar.title',
    blurbKey: 'doc.app-bar.blurb',
  },
  {
    id: 'footer-bar',
    category: 'Navigation',
    title: 'Footer bar',
    titleKey: 'doc.footer-bar.title',
    blurbKey: 'doc.footer-bar.blurb',
  },
  {
    id: 'tabs',
    category: 'Navigation',
    title: 'Tabs',
    titleKey: 'doc.tabs.title',
    blurbKey: 'doc.tabs.blurb',
  },
  {
    id: 'stepper',
    category: 'Navigation',
    title: 'Stepper',
    titleKey: 'doc.stepper.title',
    blurbKey: 'doc.stepper.blurb',
  },
  {
    id: 'navigation-bar',
    category: 'Navigation',
    title: 'Navigation Bar',
    titleKey: 'doc.nav-bar.title',
    blurbKey: 'doc.nav-bar.blurb',
  },
  {
    id: 'navigation-rail',
    category: 'Navigation',
    title: 'Navigation Rail',
    titleKey: 'doc.nav-rail.title',
    blurbKey: 'doc.nav-rail.blurb',
  },
  {
    id: 'navigation-drawer',
    category: 'Navigation',
    title: 'Navigation Drawer',
    titleKey: 'doc.navigation-drawer.title',
    blurbKey: 'doc.navigation-drawer.blurb',
  },
  {
    id: 'nav-menu',
    category: 'Navigation',
    title: 'Nav menu',
    titleKey: 'doc.nav-menu.title',
    blurbKey: 'doc.nav-menu.blurb',
  },
  {
    id: 'index-list',
    category: 'Navigation',
    title: 'Index list',
    titleKey: 'doc.index-list.title',
    blurbKey: 'doc.index-list.blurb',
  },
  {
    id: 'prev-next',
    category: 'Navigation',
    title: 'Prev Next',
    titleKey: 'doc.doc-nav.title',
    blurbKey: 'doc.doc-nav.blurb',
  },
  {
    id: 'scroll-to-top',
    category: 'Navigation',
    title: 'Scroll to top',
    titleKey: 'doc.scroll-to-top.title',
    blurbKey: 'doc.scroll-to-top.blurb',
  },
  {
    id: 'toolbar',
    category: 'Navigation',
    title: 'Toolbar',
    titleKey: 'doc.toolbar.title',
    blurbKey: 'doc.toolbar.blurb',
  },
  {
    id: 'drawer-layout',
    category: 'Navigation',
    title: 'Drawer layout',
    titleKey: 'doc.drawer-layout.title',
    blurbKey: 'doc.drawer-layout.blurb',
  },
  // Utilities

  {
    id: 'gestures',
    category: 'Utilities',
    title: 'Gestures',
    titleKey: 'doc.gestures.title',
    blurbKey: 'doc.gestures.blurb',
  },
  {
    id: 'keyboard',
    category: 'Utilities',
    title: 'Keyboard',
    titleKey: 'doc.keyboard.title',
    blurbKey: 'doc.keyboard.blurb',
  },
  {
    id: 'keyboard-media',
    category: 'Utilities',
    title: 'Media hotkeys',
    titleKey: 'doc.keyboard-media.title',
    blurbKey: 'doc.keyboard-media.blurb',
  },
  {
    id: 'mouse',
    category: 'Utilities',
    title: 'Mouse',
    titleKey: 'doc.mouse.title',
    blurbKey: 'doc.mouse.blurb',
  },
  {
    id: 'dnd',
    category: 'Utilities',
    title: 'Drag & drop',
    titleKey: 'doc.dnd.title',
    blurbKey: 'doc.dnd.blurb',
  },
  {
    id: 'scrollbar',
    category: 'Utilities',
    title: 'Scrollbar',
    titleKey: 'doc.scrollbar.title',
    blurbKey: 'doc.scrollbar.blurb',
  },
  // Styles — M3 foundation (Color · Elevation · Icons · Motion · Shape · Spacing · Typography)
  {
    id: 'color-roles',
    category: 'Styles',
    title: 'Roles',
    titleKey: 'doc.color-roles.title',
    blurbKey: 'doc.color-roles.blurb',
  },
  {
    id: 'color-palettes',
    category: 'Styles',
    title: 'Palettes',
    titleKey: 'doc.color-palettes.title',
    blurbKey: 'doc.color-palettes.blurb',
  },
  {
    id: 'color-extras',
    category: 'Styles',
    title: 'Additional colors',
    titleKey: 'doc.color-extras.title',
    blurbKey: 'doc.color-extras.blurb',
  },
  {
    id: 'elevation',
    category: 'Styles',
    title: 'Elevation',
    titleKey: 'doc.elevation.title',
    blurbKey: 'doc.elevation.blurb',
  },
  {
    id: 'icons',
    category: 'Styles',
    title: 'Icons',
    titleKey: 'doc.icons.title',
    blurbKey: 'doc.icons.blurb',
  },
  // Layout — breakpoints · containers · grid · columns · gutters · z-index
  {
    id: 'breakpoints',
    category: 'Layout',
    title: 'Breakpoints',
    titleKey: 'doc.breakpoints.title',
    blurbKey: 'doc.breakpoints.blurb',
  },
  {
    id: 'containers',
    category: 'Layout',
    title: 'Containers',
    titleKey: 'doc.containers.title',
    blurbKey: 'doc.containers.blurb',
  },
  {
    id: 'grid',
    category: 'Layout',
    title: 'Grid',
    titleKey: 'doc.grid.title',
    blurbKey: 'doc.grid.blurb',
  },
  {
    id: 'columns',
    category: 'Layout',
    title: 'Columns',
    titleKey: 'doc.columns.title',
    blurbKey: 'doc.columns.blurb',
  },
  {
    id: 'gutters',
    category: 'Layout',
    title: 'Gutters',
    titleKey: 'doc.gutters.title',
    blurbKey: 'doc.gutters.blurb',
  },
  {
    id: 'z-index',
    category: 'Layout',
    title: 'z-index',
    titleKey: 'doc.z-index.title',
    blurbKey: 'doc.z-index.blurb',
  },
  // Helpers — a11y · clearfix · display · focus · ratio · truncate · visually hidden
  {
    id: 'a11y',
    category: 'Helpers',
    title: 'Accessibility',
    titleKey: 'doc.a11y.title',
    blurbKey: 'doc.a11y.blurb',
  },
  {
    id: 'clearfix',
    category: 'Helpers',
    title: 'Clearfix',
    titleKey: 'doc.clearfix.title',
    blurbKey: 'doc.clearfix.blurb',
  },
  {
    id: 'focus',
    category: 'Helpers',
    title: 'Focus',
    titleKey: 'doc.focus.title',
    blurbKey: 'doc.focus.blurb',
  },
  {
    id: 'layout-utilities',
    category: 'Helpers',
    title: 'Display',
    titleKey: 'doc.layout-utilities.title',
    blurbKey: 'doc.layout-utilities.blurb',
  },
  {
    id: 'ratio',
    category: 'Helpers',
    title: 'Ratio',
    titleKey: 'doc.ratio.title',
    blurbKey: 'doc.ratio.blurb',
  },
  {
    id: 'truncate',
    category: 'Helpers',
    title: 'Truncate',
    titleKey: 'doc.truncate.title',
    blurbKey: 'doc.truncate.blurb',
  },
  {
    id: 'visually-hidden',
    category: 'Helpers',
    title: 'Visually hidden',
    titleKey: 'doc.visually-hidden.title',
    blurbKey: 'doc.visually-hidden.blurb',
  },
  /* Resources — Material Symbols ligature browser */
  {
    id: 'material-symbols',
    category: 'Resources',
    title: 'Material Symbols',
    titleKey: 'doc.material-symbols.title',
    blurbKey: 'doc.material-symbols.blurb',
  },
  {
    id: 'motion',
    category: 'Styles',
    title: 'Motion',
    titleKey: 'doc.motion.title',
    blurbKey: 'doc.motion.blurb',
  },
  {
    id: 'shapes',
    category: 'Styles',
    title: 'Shape',
    titleKey: 'doc.shapes.title',
    blurbKey: 'doc.shapes.blurb',
  },
  {
    id: 'spacing',
    category: 'Styles',
    title: 'Spacing',
    titleKey: 'doc.spacing.title',
    blurbKey: 'doc.spacing.blurb',
  },
  {
    id: 'typography',
    category: 'Styles',
    title: 'Typography',
    titleKey: 'doc.typography.title',
    blurbKey: 'doc.typography.blurb',
  },
];

/** Alphabetical by English `title` (Family Type). */
/* One collator — `localeCompare(…, options)` builds a new one per comparison. */
const titleCollator = new Intl.Collator('en', { sensitivity: 'base' });

export function compareDocTitle(a: DocComponent, b: DocComponent): number {
  return titleCollator.compare(a.title, b.title);
}

const byCategory = new Map<string, readonly DocComponent[]>();

/** Components in a category, sorted Family → Type (alpha). Fresh array, memoized sort. */
export function componentsInCategory(category: string): DocComponent[] {
  let sorted = byCategory.get(category);
  if (!sorted) {
    sorted = DOC_COMPONENTS.filter((c) => c.category === category).sort(compareDocTitle);
    byCategory.set(category, sorted);
  }
  return [...sorted];
}

export function componentsByCategory(): Map<string, DocComponent[]> {
  const map = new Map<string, DocComponent[]>();
  for (const cat of DOC_CATEGORIES) {
    map.set(cat, componentsInCategory(cat));
  }
  for (const c of DOC_COMPONENTS) {
    if (!map.has(c.category)) {
      map.set(c.category, componentsInCategory(c.category));
    }
  }
  return map;
}

/** Flat catalog order: categories as declared, items alpha within each. */
export function orderedComponents(): DocComponent[] {
  const out: DocComponent[] = [];
  for (const cat of DOC_CATEGORIES) {
    out.push(...componentsInCategory(cat));
  }
  return out;
}

export function findComponent(id: string): DocComponent | undefined {
  const canonical = resolvePageId(id);
  return DOC_COMPONENTS.find((c) => c.id === canonical);
}

/** @deprecated Alias of {@link findComponent} — catalog is unified. */
export function findComponentAnyProduct(id: string): DocComponent | undefined {
  return findComponent(id);
}

export function neighborComponents(id: string): {
  prev?: DocComponent;
  next?: DocComponent;
} {
  const list = orderedComponents();
  const i = list.findIndex((c) => c.id === resolvePageId(id));
  if (i < 0) return {};
  return {
    prev: list[i - 1],
    next: list[i + 1],
  };
}

/** Fold accents + case for catalog search (`Cartes` ↔ `cartes` ↔ `carte`). */
export function normalizeCatalogQuery(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();
}

/** Light FR/EN plural stem so `cartes` hits `carte holographique`. */
export function stemCatalogQuery(value: string): string {
  const q = normalizeCatalogQuery(value);
  /* Strip a trailing plural `s` / `x` (cartes → carte), keep stems intact. */
  if (q.length > 3 && (q.endsWith('s') || q.endsWith('x')) && !q.endsWith('ss')) {
    return q.slice(0, -1);
  }
  return q;
}

/** Extra keywords per family id prefix — nav labels + common aliases. */
export const CATALOG_KEYWORDS: Record<string, readonly string[]> = {
  card: ['cartes', 'carte', 'cards', 'card'],
  'card-holo': ['cartes', 'carte', 'cards', 'card', 'holo', 'holographique'],
  'card-lenticular': ['cartes', 'carte', 'cards', 'card', 'lenticular', 'lenticulaire'],
  'card-scratch': ['cartes', 'carte', 'cards', 'card', 'scratch', 'gratter'],
  buttons: ['boutons', 'bouton', 'button'],
  fab: ['fab', 'floating'],
  list: ['listes', 'liste', 'lists'],
  dialog: ['dialogue', 'modal'],
  sheet: ['panneau', 'drawer'],
  snackbar: ['toast', 'notification'],
  toast: ['snackbar', 'notification', 'stack', 'promise'],
  tooltip: ['infobulle'],
  search: ['recherche'],
  kbd: ['clavier', 'keyboard', 'shortcut', 'raccourci'],
  'command-palette': ['palette', 'commande', 'command', 'raccourcis', 'shortcuts'],
};

/** True when a catalog entry matches the user query (accent/plural tolerant). */
export function catalogEntryMatches(
  c: DocComponent,
  category: string,
  filter: string,
  t: (key: string) => string,
): boolean {
  const q = normalizeCatalogQuery(filter);
  if (!q) return true;
  const stem = stemCatalogQuery(q);
  const family = c.id.split('-')[0] ?? c.id;
  const keywords = CATALOG_KEYWORDS[family] ?? CATALOG_KEYWORDS[c.id] ?? [];
  const hay = normalizeCatalogQuery(
    [
      c.id,
      c.title,
      family,
      category,
      t(c.titleKey),
      t(c.blurbKey),
      ...keywords,
    ].join(' '),
  );
  return hay.includes(q) || hay.includes(stem);
}

export type CatalogSearchScope = 'active' | 'all';

/**
 * Flat matches for appbar suggestions / command palette.
 * Unified catalog — `scope` kept for API compat (`active` ≡ full non-Styles list).
 */
export function catalogSearchHits(
  t: (key: string) => string,
  filter: string,
  limit = 12,
  _scope: CatalogSearchScope = 'all',
): DocComponent[] {
  const q = filter.trim();
  if (!q) return [];
  const pool = DOC_COMPONENTS.filter(
    (c) => c.category !== 'Styles' && c.category !== 'Resources',
  );

  const matched = pool.filter((c) => catalogEntryMatches(c, c.category, q, t));
  matched.sort((a, b) => {
    /* k3ui first, then k3ux — stable within category. */
    const ap = catalogEntryProduct(a) === 'k3ui' ? 0 : 1;
    const bp = catalogEntryProduct(b) === 'k3ui' ? 0 : 1;
    if (ap !== bp) return ap - bp;
    const cat = a.category.localeCompare(b.category);
    if (cat !== 0) return cat;
    return compareDocTitle(a, b);
  });
  return matched.slice(0, limit);
}

/** Pack label for a catalog entry (`k3ui` | `k3ux`). */
export function catalogEntryProduct(c: DocComponent): DocProduct {
  return c.product ?? 'k3ui';
}
