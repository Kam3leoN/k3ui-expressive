/**
 * Single mount point for component doc chrome — Usage + narrative sections + API tables.
 * @see .cursor/rules/doc-page-template.mdc
 */
import { DOC_SECTIONS, isDocNa, type DocSections } from './doc-sections.js';
import {
  createDocTable,
  docTablesForPage,
  isDocTableNa,
  type DocTableSection,
} from './doc-tables.js';
import { createUsageSection } from './mount-usage.js';
import { USAGE_BY_PAGE } from './usage-snippets.js';

/** Fixed h2 order (subset allowed). Titles via i18n keys. */
export const DOC_SECTION_ORDER = [
  'examples',
  'states',
  'versions',
  'usage',
  'theming',
  'keyboard',
  'focus',
  'motion',
  'a11y',
  'specs',
  'properties',
  'methods',
  'events',
  'slots',
  'css-parts',
  'options',
  'init',
] as const;

export type DocSectionId = (typeof DOC_SECTION_ORDER)[number];

const SECTION_I18N: Partial<Record<DocSectionId, { key: string; en: string }>> = {
  examples: { key: 'doc.section.examples', en: 'Examples' },
  states: { key: 'doc.section.states', en: 'States' },
  versions: { key: 'doc.section.versions', en: 'Versions' },
  usage: { key: 'doc.usage.title', en: 'Usage' },
  theming: { key: 'doc.section.theming', en: 'Theming' },
  keyboard: { key: 'doc.section.keyboard', en: 'Keyboard' },
  focus: { key: 'doc.section.focus', en: 'Focus' },
  motion: { key: 'doc.section.motion', en: 'Motion' },
  a11y: { key: 'doc.section.a11y', en: 'Accessibility' },
};

function heading(id: DocSectionId): HTMLHeadingElement {
  const h2 = document.createElement('h2');
  const meta = SECTION_I18N[id];
  if (meta) {
    h2.dataset.i18n = meta.key;
    h2.textContent = meta.en;
  } else {
    h2.textContent = id;
  }
  return h2;
}

function proseSection(
  id: 'focus' | 'a11y' | 'versions',
  value: DocSections[typeof id],
  anchorId?: string,
): HTMLElement | null {
  if (isDocNa(value)) return null;
  const section = document.createElement('section');
  section.className = `doc-narrative doc-narrative--${id}`;
  if (anchorId) section.id = anchorId;
  section.append(heading(id));
  const p = document.createElement('p');
  if (value.startsWith('doc.')) {
    p.dataset.i18n = value;
    p.textContent = value;
  } else {
    p.textContent = value;
  }
  section.append(p);
  return section;
}

function tableSection(
  id: 'theming' | 'keyboard' | 'motion',
  rows: DocSections[typeof id],
  columns: string,
  title: string,
  anchorId?: string,
): HTMLElement | null {
  if (isDocNa(rows) || !rows.length) return null;
  const sec: DocTableSection = { id, title, columns, rows };
  const el = createDocTable(sec);
  if (anchorId && el) el.id = anchorId;
  return el;
}

const API_TABLE_IDS = new Set([
  'specs',
  'properties',
  'methods',
  'events',
  'slots',
  'css-parts',
  'options',
  'init',
]);

/**
 * Mount Usage + DOC_SECTIONS narrative + API tables for a component page.
 * When `[data-doc-mount="specs"|"develop"]` / `[data-doc-mount="a11y"]` exist (Buttons shell),
 * split chrome into those panes instead of appending after demos.
 */
export function mountDocPage(page: HTMLElement, pageId: string): void {
  /* Clear every prior mount — querySelector('.doc-tables') only hits the first
   * (specs), so a11y keyboard/motion were re-appended on every ensureDocTables. */
  page.querySelectorAll('.doc-tables, .doc-narrative, .doc-usage[data-auto-mount]').forEach((n) => {
    n.remove();
  });
  page.querySelectorAll<HTMLElement>('[data-doc-mount]').forEach((mount) => {
    mount.replaceChildren();
  });

  const developMount = page.querySelector<HTMLElement>(
    '[data-doc-mount="specs"], [data-doc-mount="develop"]',
  );
  const a11yMount = page.querySelector<HTMLElement>('[data-doc-mount="a11y"]');
  const split = !!(developMount && a11yMount);
  /** Anchor prefix — Buttons `btn`, Buttons Grid `bg`, … */
  const idPrefix = page.getAttribute('data-doc-mount-prefix') || 'btn';
  /* Static HTML sections — skip auto chrome for those ids */
  const hasStaticKeyboard = !!page.querySelector(
    `#${idPrefix}-a11y-keyboard, #btn-a11y-keyboard`,
  );
  const hasStaticMotion = !!page.querySelector(
    `#${idPrefix}-a11y-motion, #btn-a11y-motion`,
  );
  const hasStaticFocus = !!page.querySelector(
    `#${idPrefix}-a11y-focus, #btn-a11y-focus`,
  );
  const hasStaticA11y = !!page.querySelector(`#${idPrefix}-a11y-a11y, #btn-a11y-a11y`);

  const sections = DOC_SECTIONS[pageId];
  const developFrag = document.createDocumentFragment();
  const legacyFrag = document.createDocumentFragment();

  /* Usage — Specs pane when split; else after demos */
  if (!page.querySelector('.doc-usage')) {
    const snip = USAGE_BY_PAGE[pageId];
    if (snip) {
      const usage = createUsageSection(snip);
      usage.dataset.autoMount = '';
      if (split) usage.id = `${idPrefix}-develop-usage`;
      (split ? developFrag : legacyFrag).append(usage);
    }
  }

  const host = document.createElement('div');
  host.className = 'doc-tables';
  if (split) host.id = `${idPrefix}-develop-api`;

  const a11yHost = document.createElement('div');
  a11yHost.className = 'doc-tables doc-tables--a11y';

  if (sections) {
    const theming = tableSection(
      'theming',
      sections.theming,
      'Token, Default, Description',
      'Theming',
      split ? `${idPrefix}-develop-theming` : undefined,
    );
    const keyboard =
      hasStaticKeyboard
        ? null
        : tableSection(
            'keyboard',
            sections.keyboard,
            'Key, Action',
            'Keyboard',
            split ? `${idPrefix}-a11y-keyboard` : undefined,
          );
    const focus = hasStaticFocus
      ? null
      : proseSection('focus', sections.focus, split ? `${idPrefix}-a11y-focus` : undefined);
    const motion =
      hasStaticMotion
        ? null
        : tableSection(
            'motion',
            sections.motion,
            'Interaction, Effect, Reduced motion',
            'Motion',
            split ? `${idPrefix}-a11y-motion` : undefined,
          );
    const a11y = hasStaticA11y
      ? null
      : proseSection('a11y', sections.a11y, split ? `${idPrefix}-a11y-a11y` : undefined);
    const versions = proseSection('versions', sections.versions);

    if (split) {
      for (const el of [theming, versions]) {
        if (el) host.append(el);
      }
      for (const el of [keyboard, focus, motion, a11y]) {
        if (el) a11yHost.append(el);
      }
    } else {
      for (const el of [theming, keyboard, focus, motion, a11y, versions]) {
        if (el) host.append(el);
      }
    }
  }

  /* Styles token pages already render Specs inside `.token-scale` */
  const skipSpecs = !!page.querySelector('.token-scale k3-table, .token-scale .doc-table-title');

  for (const s of docTablesForPage(pageId)) {
    if (s.id === 'specs' && skipSpecs) continue;
    if (s.id === 'keyboard' && hasStaticKeyboard) continue;
    if (s.id === 'motion' && hasStaticMotion) continue;
    if (s.id === 'theming' || s.id === 'keyboard' || s.id === 'motion') {
      if (host.querySelector(`[data-doc-table="${s.id}"]`)) continue;
      if (a11yHost.querySelector(`[data-doc-table="${s.id}"]`)) continue;
    }
    const table = createDocTable(s);
    if (split && !API_TABLE_IDS.has(s.id) && (s.id === 'keyboard' || s.id === 'motion')) {
      a11yHost.append(table);
    } else {
      host.append(table);
    }
  }

  if (split) {
    if (developFrag.childNodes.length) developMount!.append(developFrag);
    if (host.childElementCount) developMount!.append(host);
    if (a11yHost.childElementCount) a11yMount!.append(a11yHost);
    return;
  }

  if (host.childElementCount) legacyFrag.append(host);
  if (legacyFrag.childNodes.length) page.appendChild(legacyFrag);
}

export { isDocTableNa };
