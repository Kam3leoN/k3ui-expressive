/** Top-level adaptive destinations (rail / bar) — after FAB. */
export interface NavDestination {
  id: string;
  /** Meta key for grouping / active resolve */
  category: string;
  icon: string;
  labelKey: string;
  /**
   * Direct page hash (`#/quick-start`) — navigates on click.
   * Empty → opens the secondary components/styles menu.
   * Pack Builder is reached from Démarrage, not the rail.
   */
  href: string;
}

/** Component categories nested under the Components menu (parent → child pages). */
export interface ComponentMenuGroup {
  category: string;
  icon: string;
  labelKey: string;
}

/** Internal pages under the Resources rail destination (Sober-like). */
export interface ResourcePage {
  id: string;
  icon: string;
  labelKey: string;
}

/**
 * First leaf under Composants (like Sponsors under Démarrage) — catalog hub.
 * Hash `#/overview` · connected card grids per category.
 */
export const COMPONENTS_OVERVIEW_PAGE = {
  id: 'overview',
  icon: 'grid_view',
  labelKey: 'playground.nav.overview',
} as const;

export const COMPONENT_MENU_GROUPS: ComponentMenuGroup[] = [
  { category: 'Buttons', icon: 'touch_app', labelKey: 'doc.nav.buttons' },
  { category: 'Actions', icon: 'bolt', labelKey: 'doc.nav.actions' },
  { category: 'Inputs', icon: 'input', labelKey: 'doc.nav.inputs' },
  { category: 'Feedback', icon: 'notifications', labelKey: 'doc.nav.feedback' },
  { category: 'Charts', icon: 'bar_chart', labelKey: 'doc.nav.charts' },
  { category: 'Containment', icon: 'dashboard', labelKey: 'doc.nav.containment' },
  { category: 'Navigation', icon: 'navigation', labelKey: 'doc.nav.navigation' },
];

/** Top-level / non-component categories (Utilities · Animation · Styles · Resources). */
const OTHER_CATEGORY_ICONS: Record<string, string> = {
  Layout: 'dashboard',
  Helpers: 'code',
  Utilities: 'tune',
  Animation: 'animation',
  Styles: 'palette',
  Resources: 'inventory_2',
  'Quick start': 'rocket_launch',
};

/** Distinct leading icons for secondary menu / sheet leaves (subset ligatures only). */
export const COMPONENT_ITEM_ICONS: Record<string, string> = {
  buttons: 'touch_app',
  'buttons-grid': 'apps',
  'buttons-group': 'view_column',
  'buttons-icon': 'mood',
  'buttons-menu': 'menu_open',
  'buttons-pad': 'sports_esports',
  'buttons-pill': 'change_history',
  'buttons-segmented': 'view_list',
  'buttons-smart': 'bolt',
  'buttons-split': 'arrow_drop_down',
  fab: 'add',
  'fab-dial': 'radio',
  'fab-extended': 'open_in_full',
  'fab-menu': 'apps',
  'fab-rail': 'view_column',
  ripple: 'water_drop',
  'shape-chip': 'shapes',
  'text-field': 'title',
  textarea: 'notes',
  'field-group': 'view_list',
  'form-field': 'title',
  'pin-field': 'grid_on',


  select: 'arrow_drop_down',
  checkbox: 'check_circle',
  radio: 'radio',
  switch: 'tune',
  chip: 'bookmark',
  autocomplete: 'search',
  counter: 'add',
  signature: 'edit',
  slider: 'straighten',
  rating: 'star',
  thumbs: 'thumb_up',
  'date-picker': 'calendar_today',
  'time-picker': 'schedule',
  'scroll-picker': 'timer',
  progress: 'steps',
  loading: 'restart_alt',
  skeleton: 'dashboard',
  lazy: 'schedule',
  snackbar: 'info',
  toast: 'notifications',
  alert: 'warning',
  banner: 'notifications',
  dialog: 'chat',
  tooltip: 'help',
  badge: 'notifications',
  status: 'check_circle',
  kbd: 'keyboard',
  countdown: 'timer',
  marquee: 'view_list',
  confetti: 'celebration',
  snow: 'rainy',
  firework: 'local_fire_department',
  'sparkle-mouse': 'flare',
  'orb-face': 'sentiment_satisfied',
  'sound-fx': 'volume_up',
  'qr-code': 'qr_code_2',
  'charts-bar': 'bar_chart',
  'charts-line': 'show_chart',
  'charts-other': 'pie_chart',
  'text-bounce': 'title',
  'text-scramble': 'shuffle',
  'icons-burst': 'favorite',
  halftone: 'grid_on',
  parallax: 'layers',
  avatar: 'account_circle',
  bubble: 'chat',
  quote: 'notes',
  codeblock: 'code',
  carousel: 'view_column',
  coverflow: 'image',
  card: 'dashboard',
  'card-holo': 'flare',
  'card-lenticular': 'layers',
  'card-scratch': 'content_cut',
  'swipe-deck': 'layers',
  'photo-stack': 'image',
  menu: 'menu',
  list: 'list',
  divider: 'drag_handle',
  tree: 'account_tree',
  'expansion-panel': 'expand_more',
  'command-palette': 'keyboard',
  'iso-filter': 'filter_alt',
  masonry: 'widgets',
  table: 'grid_on',
  timetable: 'schedule',
  sheet: 'upload',
  breadcrumb: 'more_horiz',
  toc: 'menu_book',
  'app-bar': 'menu',
  'footer-bar': 'menu',
  tabs: 'view_column',
  stepper: 'linear_scale',
  'navigation-bar': 'menu',
  'navigation-rail': 'view_column',
  'navigation-drawer': 'menu_open',
  'index-list': 'list',
  'prev-next': 'swap_horiz',
  'scroll-to-top': 'arrow_upward',
  toolbar: 'settings',
  gestures: 'gesture',


  keyboard: 'keyboard',
  'keyboard-media': 'queue_music',
  mouse: 'mouse',
  dnd: 'drag_indicator',
  scrollbar: 'swap_vert',
  a11y: 'accessibility',
  'color-roles': 'palette',
  'color-palettes': 'palette',
  'color-extras': 'flare',
  elevation: 'layers',
  icons: 'mood',
  grid: 'grid_on',
  breakpoints: 'straighten',
  containers: 'dashboard',
  columns: 'view_column',
  gutters: 'space_bar',
  'z-index': 'layers',
  clearfix: 'layers',
  focus: 'touch_app',
  'layout-utilities': 'dashboard',
  truncate: 'more_horiz',
  ratio: 'image',
  'visually-hidden': 'visibility_off',
  'material-symbols': 'mood',
  motion: 'animation',
  shapes: 'shapes',
  spacing: 'space_bar',
  typography: 'match_case',
};

/** Leading icon for a catalog category (Components groups + other destinations). */
export function iconForCategory(category: string): string {
  const fromGroup = COMPONENT_MENU_GROUPS.find((g) => g.category === category)?.icon;
  if (fromGroup) return fromGroup;
  return OTHER_CATEGORY_ICONS[category] ?? 'widgets';
}

/** Leading icon for a component leaf — distinct when mapped, else category icon. */
export function iconForComponent(id: string, category: string): string {
  return COMPONENT_ITEM_ICONS[id] ?? iconForCategory(category);
}

/** Material Symbols browser — ligatures only (no ms-icon package). */
export const RESOURCE_PAGES: ResourcePage[] = [
  {
    id: 'material-symbols',
    icon: 'mood',
    labelKey: 'doc.nav.resources.material-symbols',
  },
  {
    id: 'browsers',
    icon: 'devices',
    labelKey: 'doc.browsers.title',
  },
];

/** Leaf under the Démarrage hub (secondary menu / compact sheet). */
export interface StartHubPage {
  id: string;
  icon: string;
  labelKey: string;
  /** Insert a surface gap before this item (after Pack → meta pages). */
  dividerBefore?: boolean;
}

/**
 * Démarrage hub — Accueil · Quick Start · Pack · Showcase · Symbols · Sponsors.
 * Primary rail/bar only keep 5 destinations (M3 nav-bar max).
 * Accueil mirrors the rail FAB for compact bar / secondary menu parity.
 */
export const START_HUB_PAGES: StartHubPage[] = [
  {
    id: 'home',
    icon: 'home',
    labelKey: 'playground.rail.home',
  },
  {
    id: 'quick-start',
    icon: 'rocket_launch',
    labelKey: 'doc.quick-start.title',
  },
  {
    id: 'pack',
    icon: 'inventory_2',
    labelKey: 'doc.nav.pack',
  },
  {
    id: 'showcase',
    icon: 'dashboard',
    labelKey: 'doc.nav.showcase',
  },
  {
    id: 'material-symbols',
    icon: 'mood',
    labelKey: 'doc.nav.resources.material-symbols',
    dividerBefore: true,
  },
  {
    id: 'sponsors',
    icon: 'favorite',
    labelKey: 'playground.nav.sponsors',
  },
];

/** Showcase demo hashes — keep Démarrage active. */
const SHOWCASE_PAGE_IDS = new Set([
  'showcase',
  'showcase-pricing',
  'showcase-login',
  'showcase-dialer',
  'showcase-clocks',
  'showcase-pomodoro',
  'showcase-calendar',
  'showcase-todo',
  'showcase-alarms',
  'showcase-widgets',
]);

/** Pages that arm the Démarrage primary destination (incl. Accueil / home). */
export function isStartHubPage(pageId: string): boolean {
  if (pageId === 'home') return true;
  if (pageId === 'quick-start' || pageId === 'pack' || pageId === 'sponsors') return true;
  if (SHOWCASE_PAGE_IDS.has(pageId)) return true;
  if (RESOURCE_PAGES.some((p) => p.id === pageId)) return true;
  return false;
}

/**
 * Primary rail destinations — up to 7 (M3 nav-rail).
 * Démarrage is a hub (empty href → secondary menu / sheet).
 * Compact bar stays at 5 via {@link NAV_BAR_DESTINATIONS}.
 */
export const NAV_DESTINATIONS: NavDestination[] = [
  {
    id: 'quick-start',
    category: 'Quick start',
    icon: 'rocket_launch',
    labelKey: 'doc.nav.quick-start',
    href: '',
  },
  {
    id: 'components',
    category: 'Components',
    icon: 'widgets',
    labelKey: 'doc.nav.components',
    href: '',
  },
  {
    id: 'layout',
    category: 'Layout',
    icon: 'dashboard',
    labelKey: 'doc.nav.layout',
    href: '',
  },
  {
    id: 'helpers',
    category: 'Helpers',
    icon: 'code',
    labelKey: 'doc.nav.helpers',
    href: '',
  },
  {
    id: 'utilities',
    category: 'Utilities',
    icon: 'tune',
    labelKey: 'doc.nav.utilities',
    href: '',
  },
  {
    id: 'animations',
    category: 'Animation',
    icon: 'animation',
    labelKey: 'doc.nav.animation',
    href: '',
  },
  {
    id: 'styles',
    category: 'Styles',
    icon: 'palette',
    labelKey: 'doc.nav.styles',
    href: '',
  },
];

/**
 * Compact nav-bar destinations — 5 max (M3 nav-bar).
 * Layout / Helpers / Utilities stay rail-only; bar swaps Utilities → Actions.
 */
export const NAV_BAR_DESTINATIONS: NavDestination[] = [
  NAV_DESTINATIONS[0]!, // quick-start
  NAV_DESTINATIONS[1]!, // components
  NAV_DESTINATIONS[5]!, // animations
  NAV_DESTINATIONS[6]!, // styles
  {
    id: 'actions',
    category: 'Actions',
    icon: 'more_horiz',
    labelKey: 'playground.nav.actions',
    href: '',
  },
];

/**
 * Rail destinations — unified doc (k3ui + k3ux in one catalog).
 * `product` kept for call-site compat; ignored.
 */
export function navDestinationsForProduct(_product?: 'k3ui' | 'k3ux'): NavDestination[] {
  return [...NAV_DESTINATIONS];
}

/** Destinations for the live shell host (rail vs compact bar). */
export function navDestinationsForShell(mode: 'bar' | 'rail'): NavDestination[] {
  return mode === 'bar' ? [...NAV_BAR_DESTINATIONS] : [...NAV_DESTINATIONS];
}

export function isComponentCategory(category: string): boolean {
  return COMPONENT_MENU_GROUPS.some((g) => g.category === category);
}

export function destinationForPage(
  pageId: string,
  categoryOf: (id: string) => string | undefined,
): NavDestination | null {
  /* Components → Overview hub (first leaf, before category groups). */
  if (pageId === COMPONENTS_OVERVIEW_PAGE.id) {
    return NAV_DESTINATIONS.find((d) => d.id === 'components') ?? null;
  }
  /* Accueil (#/home) lives under Démarrage — keep the primary pill armed. */
  if (isStartHubPage(pageId)) {
    return NAV_DESTINATIONS.find((d) => d.id === 'quick-start') ?? null;
  }
  /* Legacy Color hashes share the Styles destination */
  if (
    pageId === 'colors' ||
    pageId === 'colors-roles' ||
    pageId === 'colors-palettes' ||
    pageId === 'colors-m2' ||
    pageId === 'm2-colors'
  ) {
    return NAV_DESTINATIONS.find((d) => d.id === 'styles') ?? null;
  }
  const cat = categoryOf(pageId);
  if (!cat) return null;
  if (cat === 'Layout') {
    return NAV_DESTINATIONS.find((d) => d.id === 'layout') ?? null;
  }
  if (cat === 'Helpers') {
    return NAV_DESTINATIONS.find((d) => d.id === 'helpers') ?? null;
  }
  if (cat === 'Styles') {
    return NAV_DESTINATIONS.find((d) => d.id === 'styles') ?? null;
  }
  if (cat === 'Utilities') {
    return NAV_DESTINATIONS.find((d) => d.id === 'utilities') ?? null;
  }
  if (cat === 'Animation') {
    return NAV_DESTINATIONS.find((d) => d.id === 'animations') ?? null;
  }
  /* Resources (Material Symbols) live under the Démarrage hub */
  if (cat === 'Resources') {
    return NAV_DESTINATIONS.find((d) => d.id === 'quick-start') ?? null;
  }
  if (isComponentCategory(cat)) {
    return NAV_DESTINATIONS.find((d) => d.id === 'components') ?? null;
  }
  return null;
}
