import { resolvePageId } from './catalog.js';
import { AUTO_DOC_M3_TABS, isAutoDocM3Page } from './doc-m3-auto-pages.js';

/** Sub-tabs on selected component doc pages (m3.material.io Overview / Specs / Guidelines / Accessibility). */
export const DOC_PAGE_TABS = ['overview', 'specs', 'guidelines', 'accessibility'] as const;
export type DocPageTab = (typeof DOC_PAGE_TABS)[number];

/** Legacy hash segment → canonical tab. */
const TAB_ALIASES: Record<string, DocPageTab> = {
  develop: 'specs',
};

/**
 * Allowed tabs per tabbed page. Buttons · buttons-grid · buttons-group use the full md3 set.
 */
export const DOC_TABBED_PAGE_TABS: Readonly<Record<string, readonly DocPageTab[]>> = {
  buttons: DOC_PAGE_TABS,
  'buttons-grid': DOC_PAGE_TABS,
  'buttons-group': DOC_PAGE_TABS,
  'navigation-drawer': DOC_PAGE_TABS,
  toolbar: DOC_PAGE_TABS,
};

/** Hand-made shells that expose Overview · Specs · (Guidelines) · Accessibility. */
export const DOC_TABBED_PAGES = new Set<string>(Object.keys(DOC_TABBED_PAGE_TABS));

/** Hand-made shells + every page upgraded by the generic M3 shell (doc-m3-auto-shell). */
export function isDocTabbedPage(pageId: string): boolean {
  return DOC_TABBED_PAGES.has(pageId) || isAutoDocM3Page(pageId);
}

export function isDocPageTab(value: string | undefined | null): value is DocPageTab {
  return !!value && (DOC_PAGE_TABS as readonly string[]).includes(value);
}

/** Tabs enabled for a tabbed page (empty if the page is not tabbed). */
export function docPageTabsFor(pageId: string): readonly DocPageTab[] {
  return DOC_TABBED_PAGE_TABS[pageId] ?? (isAutoDocM3Page(pageId) ? AUTO_DOC_M3_TABS : []);
}

function resolveTab(segment: string | undefined, pageId: string): DocPageTab | null {
  if (!segment) return null;
  const allowed = docPageTabsFor(pageId);
  if (!allowed.length) return null;
  const raw = isDocPageTab(segment) ? segment : (TAB_ALIASES[segment] ?? null);
  if (!raw) return null;
  return allowed.includes(raw) ? raw : null;
}

/**
 * Parse playground hash path (`buttons`, `buttons/specs`, `button/accessibility`).
 * Returns canonical `pageId` + tab (defaults to overview on tabbed pages).
 * `#/buttons/develop` aliases to Specs.
 * Unknown / disallowed tabs on a tabbed page → overview.
 */
export function parseDocRoute(hashPath: string): { pageId: string; tab: DocPageTab | null } {
  const raw = String(hashPath || '')
    .trim()
    .toLowerCase()
    .split('?')[0]
    .replace(/^\/+/, '');
  const segments = (raw || 'home').split('/').filter(Boolean);
  const head = segments[0] || 'home';
  const pageId = resolvePageId(head === '' ? 'home' : head);
  const maybeTab = segments[1];
  if (isDocTabbedPage(pageId)) {
    const tab = resolveTab(maybeTab, pageId);
    if (tab) return { pageId, tab };
    return { pageId, tab: 'overview' };
  }
  return { pageId, tab: null };
}

/** Build `#/page` or `#/page/specs` (overview omits the segment). */
export function docRouteHash(pageId: string, tab?: DocPageTab | null): string {
  if (isDocTabbedPage(pageId) && tab && tab !== 'overview') {
    const allowed = docPageTabsFor(pageId);
    if (allowed.includes(tab)) return `#/${pageId}/${tab}`;
  }
  return `#/${pageId}`;
}
