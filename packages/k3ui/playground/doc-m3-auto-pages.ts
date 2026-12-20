/**
 * Pages served by the generic M3 doc shell (`doc-m3-auto-shell.ts`): every
 * catalog component, utility, animation and style page except the hand-made
 * md3 shells (static markup in index.html) and the Resources browser.
 *
 * Kept free of DOM code — `doc-route.ts` imports it to expose tabs.
 */
import { DOC_COMPONENTS, findComponent, catalogEntryProduct } from './catalog.js';
import type { DocPageTab } from './doc-route.js';

/** Hand-made shells (`doc-*-shell.ts` + static hero / tabs / TOC markup). */
export const HAND_MADE_DOC_M3_PAGES: ReadonlySet<string> = new Set([
  'buttons',
  'buttons-grid',
  'buttons-group',
  'navigation-drawer',
  'toolbar',
]);

const AUTO_CATEGORIES: ReadonlySet<string> = new Set([
  'Buttons',
  'Actions',
  'Inputs',
  'Feedback',
  'Animation',
  'Containment',
  'Navigation',
  'Layout',
  'Helpers',
  'Utilities',
  'Styles',
]);

export const AUTO_DOC_M3_PAGES: ReadonlySet<string> = new Set(
  DOC_COMPONENTS.filter(
    (c) => AUTO_CATEGORIES.has(c.category) && !HAND_MADE_DOC_M3_PAGES.has(c.id),
  ).map((c) => c.id),
);

/** Overview · Specs · Accessibility — no Guidelines prose on generated pages. */
export const AUTO_DOC_M3_TABS: readonly DocPageTab[] = ['overview', 'specs', 'accessibility'];

export function isAutoDocM3Page(pageId: string): boolean {
  return AUTO_DOC_M3_PAGES.has(pageId);
}

/** Official Material 3 components (m3.material.io/components). */
const M3_OFFICIAL: ReadonlySet<string> = new Set([
  'buttons-icon',
  'buttons-segmented',
  'buttons-split',
  'fab',
  'fab-extended',
  'fab-menu',
  'text-field',
  'textarea',
  'select',
  'checkbox',
  'radio',
  'switch',
  'chip',
  'search-view',
  'slider',
  'date-picker',
  'time-picker',
  'progress',
  'loading',
  'snackbar',
  'dialog',
  'tooltip',
  'badge',
  'carousel',
  'card',
  'menu',
  'list',
  'sheet',
  'app-bar',
  'tabs',
  'navigation-bar',
  'navigation-rail',
]);

/** Components / foundations reworked or introduced by M3 Expressive. */
const M3_EXPRESSIVE: ReadonlySet<string> = new Set([
  'buttons-icon',
  'buttons-split',
  'fab',
  'fab-extended',
  'fab-menu',
  'slider',
  'progress',
  'loading',
  'app-bar',
  'navigation-bar',
  'navigation-rail',
  'motion',
  'shapes',
  'typography',
]);

export type DocM3BadgeKind = 'official' | 'custom' | 'foundation' | 'utility';

export interface DocM3Badges {
  /** Filled chip — provenance. */
  kind: DocM3BadgeKind;
  /** Tonal "Expressive" chip. */
  expressive: boolean;
  /** Companion package chip ("Requires k3ux"). */
  k3ux: boolean;
}

export function docM3BadgesFor(pageId: string): DocM3Badges {
  const comp = findComponent(pageId);
  const category = comp?.category ?? '';
  const kind: DocM3BadgeKind =
    category === 'Styles'
      ? 'foundation'
      : category === 'Utilities'
        ? 'utility'
        : M3_OFFICIAL.has(pageId)
          ? 'official'
          : 'custom';
  return {
    kind,
    expressive: M3_EXPRESSIVE.has(pageId),
    k3ux: !!comp && catalogEntryProduct(comp) === 'k3ux',
  };
}

export const DOC_M3_BADGE_I18N: Readonly<Record<DocM3BadgeKind, { key: string; en: string }>> = {
  official: { key: 'doc.badge.official', en: 'Official M3 component' },
  custom: { key: 'doc.badge.custom', en: 'Custom K3ui component' },
  foundation: { key: 'doc.badge.foundation', en: 'M3 foundation' },
  utility: { key: 'doc.badge.utility', en: 'K3ui utility' },
};
