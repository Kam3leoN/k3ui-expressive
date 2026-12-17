/**
 * Generic M3 doc shell — upgrades every legacy component / utility /
 * animation / style page to the Buttons layout on first visit:
 *
 *   split hero (title · blurb · badges | scoped live stage + light/dark)
 *   → sticky pill tabs (Overview · Specs · Accessibility, only when needed)
 *   → Overview: lead + feature list + option sections, each multi-case frame
 *     turned into ONE live stage + connected `k3-button-group` of its cases
 *   → every overview frame gets the scoped light/dark toggle (bottom-start)
 *   → outboard TOC built from the active pane.
 *
 * Legacy markup in index.html stays the source of truth (option headers,
 * variant guides, demos keep their ids / i18n keys); the upgrade only moves
 * nodes. Hand-made shells (`HAND_MADE_DOC_M3_PAGES`) are never touched.
 * @see .cursor/skills/k3ui-doc-m3-page/SKILL.md
 */
import type { K3Tabs } from '../src/components/navigation/tabs.js';
import type { K3Toc } from '../src/components/navigation/toc.js';
import type { TocItem } from '../src/components/navigation/toc.specs.js';
import type { ColorMode } from '../src/theme/apply.js';
import { findComponent } from './catalog.js';
import { enhanceAllDemos } from './demo-enhance.js';
import {
  AUTO_DOC_M3_TABS,
  DOC_M3_BADGE_I18N,
  docM3BadgesFor,
  isAutoDocM3Page,
} from './doc-m3-auto-pages.js';
import {
  applyScopedDocTheme,
  docM3T,
  docM3TabPinScrollTop,
  releaseScopedDocTheme,
  setMsIcon,
  syncDocM3TocScrollOffset,
  wireDocM3StickyTabs,
  type DocM3StickyHandle,
} from './doc-m3-shell.js';
import { docRouteHash, parseDocRoute, type DocPageTab } from './doc-route.js';
import { revealActiveDocTab } from './doc-tabs-reveal.js';
import { iconForComponent } from './nav-destinations.js';

/** Attribute on upgraded articles (value = page id). */
export const AUTO_SHELL_ATTR = 'data-doc-m3-auto';
/** Pane attribute (overview | specs | accessibility). */
export const AUTO_TAB_ATTR = 'data-doc-m3-tab';
/** Set once wiring finished (tests / e2e). */
export const AUTO_READY_ATTR = 'data-doc-m3-ready';

/** A connected option row stays readable up to this many cases. */
const MAX_LIVE_CASES = 6;
/** Option chips: keep ≤ ~3 words (skill rule) — longer labels are shortened. */
const LIVE_LABEL_MAX = 22;

const TAB_META: Record<DocPageTab, { key: string; en: string; icon: string }> = {
  overview: { key: 'doc.button.tab.overview', en: 'Overview', icon: 'info' },
  specs: { key: 'doc.button.tab.specs', en: 'Specs', icon: 'style' },
  guidelines: { key: 'doc.button.tab.guidelines', en: 'Guidelines', icon: 'design_services' },
  accessibility: { key: 'doc.button.tab.a11y', en: 'Accessibility', icon: 'accessibility_new' },
};

/**
 * Hero stage: only canvas / heavy page-wiring surfaces fall back to an icon
 * tile. Prefer a live interactive sample (1–2 controls) like Buttons.
 */
const ICON_HERO_CATEGORIES: ReadonlySet<string> = new Set(['Charts']);

/** Last-resort icon when no safe interactive piece exists in the overview. */
const ICON_HERO_PAGES: ReadonlySet<string> = new Set([
  'coverflow',
  'sound-fx',
  'card-holo',
  'card-lenticular',
  'card-scratch',
  'iso-filter',
  'lazy',
]);

/** Never clone these into the hero (portals, fixed position, page wiring). */
const HERO_DENY =
  'k3-dialog, k3-sheet, k3-snackbar, k3-toast, k3-banner, k3-menu, k3-command-palette, ' +
  'k3-scroll-to-top, k3-drawer-layout, k3-split-pane, k3-table, ' +
  'k3-codeblock, k3-toc, .k3-toc-layout, k3-nav-rail, canvas, video, iframe, [popover]';

/** Hero sample: 1–2 live pieces (Buttons pattern) — not a full option grid. */
const HERO_SAMPLE_MAX_ITEMS = 2;

/** Marks an overview heading (or section head) listed in the TOC. */
const TOC_ATTR = 'data-doc-m3-toc';

type AutoContract = {
  pageId: string;
  heroId: string;
  heroThemeId: string;
  heroToggleId: string;
  sentinelId: string;
  stickyId: string;
  tabsId: string;
  tocId: string;
};

export function autoDocContract(pageId: string): AutoContract {
  return {
    pageId,
    heroId: `${pageId}-overview-intro`,
    heroThemeId: `${pageId}-hero-theme`,
    heroToggleId: `${pageId}-hero-theme-toggle`,
    sentinelId: `${pageId}-tabs-sentinel`,
    stickyId: `${pageId}-tabs-sticky`,
    tabsId: `${pageId}-doc-tabs`,
    tocId: `${pageId}-doc-toc`,
  };
}

/* ── DOM helpers ─────────────────────────────────────────────────────── */

function el<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  attrs?: Record<string, string>,
): HTMLElementTagNameMap[K];
function el(doc: Document, tag: string, attrs?: Record<string, string>): HTMLElement;
function el(doc: Document, tag: string, attrs: Record<string, string> = {}): HTMLElement {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function msIcon(doc: Document, name: string, extraClass = ''): HTMLElement {
  const span = el(doc, 'span', {
    class: `ms notranslate${extraClass ? ` ${extraClass}` : ''}`,
    translate: 'no',
    lang: 'zxx',
    'data-k3-icon': name,
    'aria-hidden': 'true',
  });
  return span;
}

function textOf(node: Element | null | undefined): string {
  return (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** "Off — track outlined, handle 16dp" → "Off" (full text stays in the caption). */
export function shortLiveLabel(full: string): string {
  const text = full.replace(/\s+/g, ' ').trim();
  if (text.length <= LIVE_LABEL_MAX) return text;
  for (const sep of [' — ', ' – ', ' - ', ' · ', ': ', ' (', ', ', ' / ', ' + ']) {
    const i = text.indexOf(sep);
    if (i >= 2 && i <= LIVE_LABEL_MAX) return text.slice(0, i).trim();
  }
  let out = '';
  for (const word of text.split(' ')) {
    const next = out ? `${out} ${word}` : word;
    if (next.length > LIVE_LABEL_MAX - 1) break;
    out = next;
  }
  return `${out || text.slice(0, LIVE_LABEL_MAX - 1)}…`;
}

function slug(text: string, fallback: string): string {
  const s = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return s || fallback;
}

/** Free id in the document and in `scope` (a page body may still be detached). */
function uniqueId(doc: Document, base: string, scope?: ParentNode): string {
  const taken = (id: string): boolean =>
    !!doc.getElementById(id) || !!scope?.querySelector(`[id="${id.replace(/"/g, '\\"')}"]`);
  let id = base;
  let n = 2;
  while (taken(id)) id = `${base}-${n++}`;
  return id;
}

/* ── Upgrade (DOM restructure, once per page) ────────────────────────── */

function badgeRow(doc: Document): HTMLElement {
  return el(doc, 'div', {
    class: 'doc-hero__badges',
    role: 'list',
    'aria-label': 'Badges',
    'data-i18n-aria-label': 'doc.m3.badges.label',
  });
}

function fillBadges(doc: Document, row: HTMLElement, pageId: string): void {
  const badges = docM3BadgesFor(pageId);
  const chip = (variant: 'filled' | 'tonal', key: string, en: string): void => {
    const c = el(doc, 'k3-chip', {
      class: `doc-hero-badge doc-hero-badge--${variant}`,
      role: 'listitem',
      variant: 'suggestion',
    });
    const span = el(doc, 'span', { 'data-i18n': key });
    span.textContent = docM3T(key, en);
    c.append(span);
    row.append(c);
  };
  const meta = DOC_M3_BADGE_I18N[badges.kind];
  chip('filled', meta.key, meta.en);
  if (badges.expressive) chip('tonal', 'doc.badge.expressive', 'Expressive');
  if (badges.k3ux) chip('tonal', 'doc.badge.requiresK3ux', 'Requires k3ux');
}

function stripIds(root: HTMLElement): void {
  const refAttrs = ['for', 'aria-controls', 'aria-describedby', 'aria-labelledby', 'anchor'];
  for (const node of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
    node.removeAttribute('id');
    for (const a of refAttrs) node.removeAttribute(a);
  }
}

/**
 * Keep the first HERO_SAMPLE_MAX_ITEMS pieces of a cloned sample — through
 * plain wrappers ('.demo-field-col' of many fields → 2), never inside a component.
 */
function trimSample(root: Element): void {
  let box = root;
  for (let depth = 0; depth < 4; depth++) {
    const kids = [...box.children];
    if (kids.length > HERO_SAMPLE_MAX_ITEMS) {
      kids.slice(HERO_SAMPLE_MAX_ITEMS).forEach((k) => k.remove());
      return;
    }
    if (kids.length !== 1 || kids[0]!.localName.startsWith('k3-')) return;
    box = kids[0]!;
  }
}

function isK3Host(node: Element): boolean {
  return node.localName.startsWith('k3-');
}

/**
 * Collect up to HERO_SAMPLE_MAX_ITEMS interactive hosts from a stage, skipping
 * portals / fixed chrome listed in HERO_DENY (e.g. take the trigger button next
 * to a dialog, not the dialog itself).
 */
function pickHeroPieces(stage: HTMLElement): Element[] {
  const out: Element[] = [];
  const visit = (parent: Element): void => {
    for (const child of parent.children) {
      if (out.length >= HERO_SAMPLE_MAX_ITEMS) return;
      if (child.matches(HERO_DENY)) continue;
      if (isK3Host(child)) {
        out.push(child);
        continue;
      }
      if (child.querySelector(HERO_DENY)) {
        visit(child);
        continue;
      }
      if ([...child.querySelectorAll('*')].some(isK3Host)) {
        out.push(child);
      }
    }
  };
  visit(stage);
  return out.slice(0, HERO_SAMPLE_MAX_ITEMS);
}

function wrapHeroSample(doc: Document, pieces: Element[]): HTMLElement | null {
  if (!pieces.length) return null;
  const wrap = el(doc, 'div', {
    class: 'doc-hero__sample',
    role: 'group',
    'aria-label': 'Interactive example',
  });
  for (const piece of pieces) wrap.append(piece.cloneNode(true));
  wrap.querySelectorAll('.demo-case-num').forEach((n) => n.remove());
  trimSample(wrap);
  stripIds(wrap);
  if (![...wrap.querySelectorAll('*')].some(isK3Host)) return null;
  return wrap;
}

function isSafeHeroHost(node: Element): boolean {
  return (
    isK3Host(node) &&
    !node.matches(HERO_DENY) &&
    !node.closest(HERO_DENY) &&
    !node.querySelector(HERO_DENY)
  );
}

/** First self-contained demo stage on the page — live interactive hero (1–2). */
function heroSample(doc: Document, pageId: string, overview: HTMLElement): HTMLElement | null {
  const category = findComponent(pageId)?.category ?? '';
  if (ICON_HERO_CATEGORIES.has(category) || ICON_HERO_PAGES.has(pageId)) return null;
  const stages = [
    ...overview.querySelectorAll<HTMLElement>(
      '.demo-frame--live .demo-case:not([hidden]) > .demo-case-stage, .demo-frame .demo-case-stage',
    ),
  ].slice(0, 12);
  for (const stage of stages) {
    const pieces = pickHeroPieces(stage);
    const sample = wrapHeroSample(doc, pieces);
    if (sample) return sample;
  }
  /* Fallback: first safe k3-* hosts in overview (skip portals / nested slots). */
  const loose: Element[] = [];
  for (const node of overview.querySelectorAll('*')) {
    if (!isSafeHeroHost(node)) continue;
    if (node.parentElement && isK3Host(node.parentElement)) continue;
    loose.push(node);
    if (loose.length >= HERO_SAMPLE_MAX_ITEMS) break;
  }
  return wrapHeroSample(doc, loose);
}

function heroIconTile(doc: Document, pageId: string): HTMLElement {
  const comp = findComponent(pageId);
  const tile = el(doc, 'div', { class: 'doc-hero__icon-tile', 'aria-hidden': 'true' });
  tile.append(msIcon(doc, iconForComponent(pageId, comp?.category ?? '')));
  return tile;
}

function buildHero(
  doc: Document,
  c: AutoContract,
  parts: { h1: HTMLElement | null; blurb: HTMLElement | null },
): HTMLElement {
  const hero = el(doc, 'div', {
    class:
      'doc-hero doc-hero--split special k3-container-breakout k3-layout-grid k3-demo-cols-2',
    id: c.heroId,
  });
  const copy = el(doc, 'div', { class: 'doc-hero__copy special' });
  if (parts.h1) copy.append(parts.h1);
  if (parts.blurb) {
    parts.blurb.classList.add('doc-hero__blurb');
    copy.append(parts.blurb);
  }
  copy.append(badgeRow(doc));

  const stage = el(doc, 'div', {
    class: 'doc-hero__stage',
    id: c.heroThemeId,
    'data-hero-color-mode': 'light',
    'data-doc-m3-hero-stage': '',
  });
  /* Decorative: an inert clone of a demo below, or the page icon (first visit). */
  stage.append(el(doc, 'div', { class: 'doc-hero__actions' }));
  hero.append(copy, stage);
  return hero;
}

function heroToggle(doc: Document, c: AutoContract): HTMLElement {
  const toggle = el(doc, 'k3-icon-button', {
    id: c.heroToggleId,
    class: 'doc-hero__theme-toggle',
    variant: 'tonal',
    size: 'sm',
    shape: 'round',
    'aria-label': 'Show this block in dark mode',
    'data-i18n-aria-label': 'doc.button.hero.theme.dark',
  });
  toggle.append(msIcon(doc, 'dark_mode'));
  return toggle;
}

function buildTabBand(doc: Document, c: AutoContract): HTMLElement[] {
  const sentinel = el(doc, 'div', {
    class: 'doc-page-tabs-sentinel',
    id: c.sentinelId,
    'aria-hidden': 'true',
  });
  const sticky = el(doc, 'div', {
    class: 'doc-page-tabs-sticky k3-container-breakout',
    id: c.stickyId,
  });
  sticky.append(el(doc, 'div', { class: 'doc-page-tabs-inner' }));
  return [sentinel, sticky];
}

function buildTabs(doc: Document, c: AutoContract, title: string): HTMLElement {
  return el(doc, 'k3-tabs', {
    id: c.tabsId,
    class: 'doc-page-tabs',
    variant: 'pill',
    labels: AUTO_DOC_M3_TABS.map((t) => TAB_META[t].en).join(','),
    icons: AUTO_DOC_M3_TABS.map((t) => TAB_META[t].icon).join(','),
    'data-i18n-labels': AUTO_DOC_M3_TABS.map((t) => TAB_META[t].key).join(','),
    'aria-label': `${title} pages`,
  });
}

/** Option headers (`.section-head.sub` with a title + blurb) → feature bullets. */
function buildFeatureList(doc: Document, overview: HTMLElement): HTMLElement | null {
  const heads = [...overview.querySelectorAll<HTMLElement>('.section-head.sub')].filter(
    (h) =>
      !h.hidden &&
      !h.closest('.demo-frame') &&
      !!h.querySelector(':scope > h2, :scope > h3') &&
      !!h.querySelector(':scope > p'),
  );
  if (heads.length < 2) return null;
  const section = el(doc, 'section', {
    class: 'surface stack gap-md doc-m3-features',
  });
  const label = el(doc, 'h2', { class: 'visually-hidden', 'data-i18n': 'doc.m3.features' });
  label.textContent = docM3T('doc.m3.features', 'Key features');
  const list = el(doc, 'ul', {
    class: 'doc-feature-list',
    'aria-label': label.textContent,
    'data-i18n-aria-label': 'doc.m3.features',
  });
  for (const head of heads.slice(0, 6)) {
    const title = head.querySelector<HTMLElement>(':scope > h2, :scope > h3')!;
    const desc = head.querySelector<HTMLElement>(':scope > p')!;
    const li = el(doc, 'li');
    li.append(msIcon(doc, 'flare', 'doc-feature-list__spark'));
    const body = el(doc, 'span');
    const strong = el(doc, 'strong');
    strong.textContent = textOf(title);
    if (title.dataset.i18n) strong.dataset.i18n = title.dataset.i18n;
    const sep = doc.createTextNode(' — ');
    const text = el(doc, 'span');
    text.textContent = textOf(desc);
    if (desc.dataset.i18n) text.dataset.i18n = desc.dataset.i18n;
    body.append(strong, sep, text);
    li.append(body);
    list.append(li);
  }
  section.append(label, list);
  return section;
}

function findGuide(block: HTMLElement, count: number): HTMLElement | null {
  const inside = block.querySelector<HTMLElement>(':scope > ol.variant-guide');
  const prev = block.previousElementSibling as HTMLElement | null;
  for (const g of [inside, prev?.matches('ol.variant-guide') ? prev : null]) {
    if (g && g.querySelectorAll(':scope > li').length === count) return g;
  }
  return null;
}

function guideLabel(li: Element): Element {
  return li.querySelector('.variant-label') ?? li;
}

/** Closest option title above a demo block (for the option group's aria-label). */
function sectionTitleFor(block: HTMLElement): string {
  let node: Element | null = block.previousElementSibling;
  while (node) {
    if (node.matches('.section-head')) {
      return textOf(node.querySelector('h2, h3'));
    }
    node = node.previousElementSibling;
  }
  return '';
}

/** Multi-case frame + numbered guide → one live stage + connected option group. */
function convertLiveBlocks(doc: Document, overview: HTMLElement): number {
  let converted = 0;
  overview.querySelectorAll<HTMLElement>('.demo-block').forEach((block) => {
    if (block.closest('[data-doc-m3-live-off], .demo-frame')) return;
    const frame = block.querySelector<HTMLElement>(':scope > .demo-frame--cases');
    if (!frame || frame.matches('.demo-frame--width-matrix, .demo-frame--fab-menu')) return;
    const cases = [...frame.querySelectorAll<HTMLElement>(':scope > .demo-case')];
    if (cases.length < 1 || cases.length > MAX_LIVE_CASES) return;
    const guide = findGuide(block, cases.length);
    if (!guide) return;
    if (cases.length === 1) {
      /* Lone case: no numbering — its guide line becomes the caption. */
      frame.dataset.m3Single = '';
      guide.hidden = true;
      const only = el(doc, 'p', { class: 'doc-m3-live-caption' });
      const label = guideLabel(guide.querySelector(':scope > li')!);
      only.textContent = textOf(label);
      if (label instanceof HTMLElement && label.dataset.i18n && !label.children.length) {
        only.dataset.i18n = label.dataset.i18n;
      }
      block.append(only);
      return;
    }

    frame.classList.add('demo-frame--live');
    frame.dataset.m3Live = '';
    guide.hidden = true;
    guide.dataset.m3LiveSource = '';
    cases.forEach((c, i) => {
      c.hidden = i !== 0;
      c.dataset.m3LiveCase = String(i);
    });

    const caption = el(doc, 'p', { class: 'doc-m3-live-caption', 'aria-live': 'polite' });
    caption.textContent = textOf(guideLabel(guide.querySelector(':scope > li')!));
    block.append(caption);
    block.dataset.m3LiveBlock = '';
    converted++;
  });
  return converted;
}

/** Connected option group of a live block (first visit — one chip per case). */
function addLiveGroup(doc: Document, block: HTMLElement): void {
  if (block.querySelector(':scope > [data-m3-live-group]')) return;
  const guide =
    block.querySelector<HTMLElement>(':scope > [data-m3-live-source]') ??
    (block.previousElementSibling?.hasAttribute('data-m3-live-source')
      ? (block.previousElementSibling as HTMLElement)
      : null);
  if (!guide) return;
  const title = sectionTitleFor(block);
  const group = el(doc, 'k3-button-group', {
    class: 'btn-live-opts',
    variant: 'connected',
    size: 'sm',
    selection: 'single',
    required: '',
    'aria-label': title || 'Options',
    'data-m3-live-group': '',
  });
  [...guide.querySelectorAll(':scope > li')].forEach((li, i) => {
    const btn = el(doc, 'k3-button', {
      size: 'sm',
      variant: i === 0 ? 'filled' : 'tonal',
      value: String(i),
      'data-m3-live-opt': String(i),
    });
    if (i === 0) btn.setAttribute('selected', '');
    const span = el(doc, 'span', { 'data-m3-live-label': '' });
    span.textContent = shortLiveLabel(textOf(guideLabel(li)));
    btn.append(span);
    group.append(btn);
  });
  const caption = block.querySelector(':scope > .doc-m3-live-caption');
  if (caption) caption.before(group);
  else block.append(group);
}

/** Inside a demo (frame, case or a component's light DOM) — not page structure. */
function insideDemo(node: Element, root: Element): boolean {
  if (node.closest('.demo-frame, .demo-case, .doc-m3-features, .visually-hidden')) return true;
  for (let n = node.parentElement; n && n !== root; n = n.parentElement) {
    if (n.localName.startsWith('k3-')) return true;
  }
  return false;
}

/**
 * Column titles the boot enhancer lifted out of a grid ("Outlined · Filled ·
 * Standard" stacked before one 3-case frame): the case guide / live option
 * group already names each case — as display titles they would read as three
 * empty sections.
 */
function hideLiftedColumnTitles(overview: HTMLElement): void {
  overview.querySelectorAll<HTMLElement>('.demo-block').forEach((block) => {
    const run: HTMLElement[] = [];
    for (let n = block.previousElementSibling; n instanceof HTMLElement; n = n.previousElementSibling) {
      const only = n.children.length === 1 ? n.firstElementChild : null;
      if (!n.matches('.section-head') || !only?.matches('h3')) break;
      run.push(n);
    }
    const cases = block.querySelectorAll(':scope > .demo-frame--cases > .demo-case').length;
    if (run.length >= 2 && run.length === cases) run.forEach((h) => (h.hidden = true));
  });
}

/** Overview section titles for the TOC, in document order. */
function tocTargets(overview: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  overview.querySelectorAll<HTMLElement>('.section-head, h2, h3').forEach((node) => {
    /* Only hidden inside the pane counts — the article itself is hidden while inactive. */
    const hiddenBox = node.closest<HTMLElement>('[hidden]');
    if (node.hidden || (hiddenBox && overview.contains(hiddenBox)) || insideDemo(node, overview)) {
      return;
    }
    if (node.matches('.section-head')) {
      if (node.querySelector(':scope > h2, :scope > h3')) out.push(node);
      return;
    }
    if (node.closest('.section-head') || !textOf(node)) return;
    out.push(node);
  });
  return out;
}

/**
 * Phase 1 — restructure a legacy article into the M3 shell. Creates plain
 * elements only (no component), so it can run at stamp time on a detached
 * body; `completeAutoDocPage` adds the components at first visit.
 * Idempotent; false when not an auto page or no legacy header.
 */
export function upgradeAutoDocPage(page: HTMLElement, pageId: string): boolean {
  if (!isAutoDocM3Page(pageId)) return false;
  if (page.hasAttribute(AUTO_SHELL_ATTR)) return true;
  const doc = page.ownerDocument;
  const header = page.querySelector<HTMLElement>(':scope > header.section-head');
  if (!header) return false;
  const c = autoDocContract(pageId);

  const h1 = header.querySelector<HTMLElement>(':scope > h1');
  const category = header.querySelector<HTMLElement>(':scope > .comp-category');
  const intro = header.querySelector<HTMLElement>(':scope > .doc-intro');
  const blurb =
    [...header.querySelectorAll<HTMLElement>(':scope > p')].find(
      (p) => p !== category && p !== intro,
    ) ?? null;
  header.querySelectorAll('[data-product-badge]').forEach((n) => n.remove());
  const extras = [...header.children].filter(
    (n) => n !== h1 && n !== category && n !== intro && n !== blurb,
  );
  const legacy = [...page.children].filter((n) => n !== header);

  const overview = el(doc, 'div', { [AUTO_TAB_ATTR]: 'overview', 'data-active': '' });
  if (intro || extras.length) {
    const lead = el(doc, 'section', { class: 'surface stack gap-md doc-m3-lead' });
    if (intro) lead.append(intro);
    lead.append(...extras);
    overview.append(lead);
  }
  overview.append(...legacy);

  /* "Examples" group title adds nothing once options are display titles. */
  overview.querySelectorAll<HTMLElement>('[data-doc-examples] > .section-head.sub').forEach((h) => {
    const h2 = h.querySelector('h2');
    if (h2?.dataset.i18n === 'doc.section.examples' && h.children.length === 1) h.hidden = true;
  });
  overview.querySelectorAll<HTMLElement>('h2[data-i18n="doc.section.examples"]').forEach((h) => {
    if (!h.closest('.section-head') && !insideDemo(h, overview)) h.hidden = true;
  });
  hideLiftedColumnTitles(overview);

  convertLiveBlocks(doc, overview);

  const features = buildFeatureList(doc, overview);
  if (features) {
    const lead = overview.querySelector(':scope > .doc-m3-lead');
    if (lead) lead.after(features);
    else overview.prepend(features);
  }

  const hero = buildHero(doc, c, { h1, blurb });

  const specs = el(doc, 'div', { [AUTO_TAB_ATTR]: 'specs', hidden: '' });
  specs.append(el(doc, 'div', { 'data-doc-mount': 'specs', class: 'stack gap-lg' }));
  const a11y = el(doc, 'div', { [AUTO_TAB_ATTR]: 'accessibility', hidden: '' });
  a11y.append(el(doc, 'div', { 'data-doc-mount': 'a11y', class: 'stack gap-lg' }));

  const shell = el(doc, 'div', { class: 'doc-tab-shell k3-toc-layout' });
  const content = el(doc, 'div', { class: 'k3-toc-layout__content' });
  content.append(overview, specs, a11y);
  const aside = el(doc, 'aside', {
    class: 'k3-toc-layout__toc',
    'aria-label': 'On this page',
    'data-i18n-aria-label': 'doc.toc.label',
  });
  shell.append(content, aside);

  header.remove();
  category?.remove();
  page.replaceChildren(hero, ...buildTabBand(doc, c), shell);

  /*
   * Stable anchors for TOC / deep links on every option + section title —
   * from the i18n key (locale-independent), else the position. Bare h2/h3
   * section titles (legacy '.doc-section > h2', '.demo-block > h3') count too.
   */
  const used = new Set<string>();
  tocTargets(overview).forEach((target, i) => {
    target.setAttribute(TOC_ATTR, '');
    if (target.id) return;
    const t = target.matches('h2, h3') ? target : target.querySelector('h2, h3');
    const key = (t?.getAttribute('data-i18n') ?? '').split('.').slice(-2).join('-');
    let id = uniqueId(doc, `${pageId}-ov-${slug(key, `s${i}`)}`, page);
    while (used.has(id)) id = `${id}-${i}`;
    used.add(id);
    target.id = id;
  });

  page.setAttribute(AUTO_SHELL_ATTR, pageId);
  page.setAttribute('data-doc-m3-shell', pageId);
  if (!page.hasAttribute('data-doc-mount-prefix')) {
    page.setAttribute('data-doc-mount-prefix', pageId);
  }
  return true;
}

/** Set once `completeAutoDocPage` added the components. */
export const AUTO_COMPLETE_ATTR = 'data-doc-m3-complete';

/**
 * Phase 2 (first visit) — add the components: badges, hero sample / icon and
 * theme toggle, pill tabs, TOC, live option groups. Only inserts new nodes:
 * nothing already rendered moves. Idempotent.
 */
export function completeAutoDocPage(page: HTMLElement, pageId: string): boolean {
  if (!isAutoDocM3Page(pageId) || page.getAttribute(AUTO_SHELL_ATTR) !== pageId) return false;
  if (page.hasAttribute(AUTO_COMPLETE_ATTR)) return true;
  const doc = page.ownerDocument;
  const c = autoDocContract(pageId);
  const overview = page.querySelector<HTMLElement>(`[${AUTO_TAB_ATTR}="overview"]`);
  if (!overview) return false;

  const badges = page.querySelector<HTMLElement>('.doc-hero__copy .doc-hero__badges');
  if (badges && !badges.childElementCount) fillBadges(doc, badges, pageId);

  overview.querySelectorAll<HTMLElement>('[data-m3-live-block]').forEach((b) => addLiveGroup(doc, b));

  const stage = page.querySelector<HTMLElement>('[data-doc-m3-hero-stage]');
  const actions = stage?.querySelector<HTMLElement>('.doc-hero__actions');
  if (actions && !actions.childElementCount) {
    actions.append(heroSample(doc, pageId, overview) ?? heroIconTile(doc, pageId));
  }
  if (stage && !stage.querySelector('.doc-hero__theme-toggle')) stage.append(heroToggle(doc, c));

  const inner = page.querySelector<HTMLElement>('.doc-page-tabs-inner');
  if (inner && !inner.querySelector('k3-tabs')) {
    const title = textOf(page.querySelector('.doc-hero__copy h1')) || pageId;
    inner.append(buildTabs(doc, c, title));
  }
  const aside = page.querySelector<HTMLElement>('.doc-tab-shell > .k3-toc-layout__toc');
  if (aside && !aside.querySelector('k3-toc')) {
    aside.append(
      el(doc, 'k3-toc', {
        id: c.tocId,
        'scroll-root': '.shell-scroll',
        items: '[]',
        'data-i18n-aria-label': 'doc.toc.label',
      }),
    );
  }
  page.setAttribute(AUTO_COMPLETE_ATTR, '');
  return true;
}

/** Set on a live article whose body was enhanced before it was stamped. */
export const DEMO_ENHANCED_ATTR = 'data-demo-enhanced';
/** Attributes the upgrade puts on the article itself. */
const ARTICLE_ATTRS = [AUTO_SHELL_ATTR, 'data-doc-m3-shell', 'data-doc-mount-prefix'] as const;

/**
 * Stamp-time path: enhance + restructure a page body while it is still
 * detached (a shallow copy of its article holds it), so the nodes connect —
 * and their components upgrade and first-render — already in place. Moving a
 * rendered component later runs its disconnect teardown (charts, signature
 * pads, resize observers…), which firstUpdated never rebuilds.
 * Returns the nodes to stream into `article`, or null for other pages.
 */
export function prepareAutoDocPageBody(article: HTMLElement, body: DocumentFragment): Node[] | null {
  const pageId = article.dataset.page ?? '';
  if (!isAutoDocM3Page(pageId) || article.hasAttribute(AUTO_SHELL_ATTR)) return null;
  const scratch = article.cloneNode(false) as HTMLElement;
  scratch.append(body);
  enhanceAllDemos(scratch);
  if (upgradeAutoDocPage(scratch, pageId)) {
    for (const name of ARTICLE_ATTRS) {
      const value = scratch.getAttribute(name);
      if (value !== null) article.setAttribute(name, value);
    }
  }
  article.setAttribute(DEMO_ENHANCED_ATTR, '');
  return [...scratch.childNodes];
}

/* ── Runtime wiring (per visit) ──────────────────────────────────────── */

type WireOpts = {
  resolvedIsDark: () => boolean;
  register: (tags: string[]) => Promise<unknown>;
};

let current: AutoContract | null = null;
let resolvedIsDarkFn: () => boolean = () => false;
let heroMode: ColorMode = 'light';
let applyingTheme = false;
let stickyHandle: DocM3StickyHandle | null = null;
let visibleTabs: DocPageTab[] = ['overview'];
let globalsWired = false;

function pageEl(c: AutoContract | null = current): HTMLElement | null {
  if (!c) return null;
  return document.querySelector<HTMLElement>(
    `.comp-page[${AUTO_SHELL_ATTR}="${CSS.escape(c.pageId)}"]`,
  );
}

function tabsEl(): (K3Tabs & HTMLElement) | null {
  return current ? (document.getElementById(current.tabsId) as (K3Tabs & HTMLElement) | null) : null;
}

function tocEl(): (K3Toc & HTMLElement) | null {
  return current ? (document.getElementById(current.tocId) as (K3Toc & HTMLElement) | null) : null;
}

function pane(tab: DocPageTab): HTMLElement | null {
  return pageEl()?.querySelector<HTMLElement>(`[${AUTO_TAB_ATTR}="${tab}"]`) ?? null;
}

function paneHasContent(tab: DocPageTab): boolean {
  const p = pane(tab);
  if (!p) return false;
  if (tab === 'overview') return true;
  return [...p.querySelectorAll('[data-doc-mount]')].some((m) => m.childElementCount > 0);
}

/* Theme scopes (hero + frames) ------------------------------------------ */

function syncToggleChrome(btn: HTMLElement | null, dark: boolean, scope: 'hero' | 'demo'): void {
  if (!btn) return;
  setMsIcon(btn.querySelector<HTMLElement>('[data-k3-icon], .ms'), dark ? 'light_mode' : 'dark_mode');
  const key = dark ? `doc.button.${scope}.theme.light` : `doc.button.${scope}.theme.dark`;
  const what = scope === 'hero' ? 'block' : 'demo';
  btn.setAttribute(
    'aria-label',
    docM3T(key, dark ? `Show this ${what} in light mode` : `Show this ${what} in dark mode`),
  );
  btn.dataset.i18nAriaLabel = key;
  btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
}

function applyHeroTheme(mode: ColorMode): void {
  if (!current) return;
  const stage = document.getElementById(current.heroThemeId);
  if (!stage) return;
  heroMode = mode === 'dark' ? 'dark' : 'light';
  stage.dataset.heroColorMode = heroMode;
  applyingTheme = true;
  try {
    applyScopedDocTheme(stage, heroMode, { amoled: false });
  } finally {
    applyingTheme = false;
  }
  syncToggleChrome(document.getElementById(current.heroToggleId), heroMode === 'dark', 'hero');
}

function applyFrameTheme(frame: HTMLElement, mode: ColorMode): void {
  const next = mode === 'dark' ? 'dark' : 'light';
  frame.dataset.demoColorMode = next;
  applyingTheme = true;
  try {
    applyScopedDocTheme(frame, next, { amoled: false });
  } finally {
    applyingTheme = false;
  }
  syncToggleChrome(
    frame.querySelector<HTMLElement>(':scope > .demo-frame__theme-toggle'),
    next === 'dark',
    'demo',
  );
}

function wireHeroToggle(): void {
  if (!current) return;
  const btn = document.getElementById(current.heroToggleId);
  if (!btn || btn.dataset.wired === '1') return;
  btn.dataset.wired = '1';
  btn.addEventListener('k3-click', () => applyHeroTheme(heroMode === 'dark' ? 'light' : 'dark'));
}

/** Top-level overview frames only (nested frames inherit their parent scope). */
function overviewFrames(): HTMLElement[] {
  const p = pane('overview');
  if (!p) return [];
  return [...p.querySelectorAll<HTMLElement>('.demo-frame')].filter(
    (f) => !f.parentElement?.closest('.demo-frame') && f.dataset.docTheme !== 'off',
  );
}

function wireFrameThemes(): void {
  const dark = resolvedIsDarkFn();
  for (const frame of overviewFrames()) {
    if (frame.dataset.themeWired === '1') {
      applyFrameTheme(frame, frame.dataset.demoColorMode === 'dark' ? 'dark' : 'light');
      continue;
    }
    frame.dataset.themeWired = '1';
    frame.classList.add('demo-frame--themed');
    let btn = frame.querySelector<HTMLElement>(':scope > .demo-frame__theme-toggle');
    if (!btn) {
      btn = document.createElement('k3-icon-button');
      btn.className = 'demo-frame__theme-toggle';
      btn.setAttribute('variant', 'tonal');
      btn.setAttribute('size', 'sm');
      btn.setAttribute('shape', 'round');
      btn.append(msIcon(document, 'dark_mode'));
      frame.append(btn);
    }
    applyFrameTheme(frame, dark ? 'dark' : 'light');
    btn.addEventListener('k3-click', () => {
      applyFrameTheme(frame, frame.dataset.demoColorMode === 'dark' ? 'light' : 'dark');
    });
  }
}

/* Live option groups -------------------------------------------------------- */

/** The hidden numbered guide that feeds a live block (inside or just before it). */
function liveGuide(block: HTMLElement): HTMLElement | null {
  const inside = block.querySelector<HTMLElement>(':scope > [data-m3-live-source]');
  if (inside) return inside;
  const prev = block.previousElementSibling as HTMLElement | null;
  return prev?.hasAttribute('data-m3-live-source') ? prev : null;
}

function syncLiveBlock(block: HTMLElement, index: number): void {
  const frame = block.querySelector<HTMLElement>(':scope > .demo-frame--live');
  frame?.querySelectorAll<HTMLElement>(':scope > [data-m3-live-case]').forEach((c) => {
    c.hidden = c.dataset.m3LiveCase !== String(index);
  });
  const guide = liveGuide(block);
  const li = guide?.querySelectorAll(':scope > li')[index];
  const caption = block.querySelector<HTMLElement>(':scope > .doc-m3-live-caption');
  if (caption && li) caption.textContent = textOf(guideLabel(li));
}

/** Option labels follow the (translated) hidden guide after a locale switch. */
function refreshLiveLabels(): void {
  pageEl()
    ?.querySelectorAll<HTMLElement>('[data-m3-live-block]')
    .forEach((block) => {
      const guide = liveGuide(block);
      const items = guide ? [...guide.querySelectorAll(':scope > li')] : [];
      const labels = items.map((li) => shortLiveLabel(textOf(guideLabel(li))));
      const collide = new Set(labels).size !== labels.length;
      block.querySelectorAll<HTMLElement>('[data-m3-live-opt]').forEach((btn, i) => {
        const span = btn.querySelector<HTMLElement>('[data-m3-live-label]');
        const full = textOf(guideLabel(items[i]!));
        if (span && items[i]) span.textContent = collide ? full : labels[i]!;
      });
      const selected = block.querySelector<HTMLElement>('[data-m3-live-opt][selected]');
      syncLiveBlock(block, Number(selected?.dataset.m3LiveOpt ?? 0));
    });
}

function wireLiveBlocks(): void {
  pageEl()
    ?.querySelectorAll<HTMLElement>('[data-m3-live-block]')
    .forEach((block) => {
      if (block.dataset.m3LiveWired === '1') return;
      block.dataset.m3LiveWired = '1';
      const group = block.querySelector<HTMLElement>(':scope > [data-m3-live-group]');
      group?.addEventListener('k3-change', (e) => {
        const picked = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
        const chip =
          picked?.dataset.m3LiveOpt !== undefined
            ? picked
            : block.querySelector<HTMLElement>('[data-m3-live-opt][selected]');
        syncLiveBlock(block, Number(chip?.dataset.m3LiveOpt ?? 0));
      });
    });
  refreshLiveLabels();
}

/* Hero title ------------------------------------------------------------------ */

let heroTitleObserver: ResizeObserver | null = null;
let heroTitleWidth = 0;

/** Widest single word of an element's text, as laid out (px). */
function widestWord(node: HTMLElement): number {
  const range = document.createRange();
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let widest = 0;
  for (let t = walker.nextNode() as Text | null; t; t = walker.nextNode() as Text | null) {
    for (const m of t.data.matchAll(/\S+/g)) {
      range.setStart(t, m.index ?? 0);
      range.setEnd(t, (m.index ?? 0) + m[0].length);
      widest = Math.max(widest, range.getBoundingClientRect().width);
    }
  }
  return widest;
}

/**
 * Display title: words never split — shrink the font until the longest word
 * fits the copy card ("Typographie", "Accessibilité" at 96px overflow 400px).
 */
function fitHeroTitle(): void {
  if (!current) return;
  const h1 = document.querySelector<HTMLElement>(`#${CSS.escape(current.heroId)} .doc-hero__copy h1`);
  if (!h1) return;
  h1.style.removeProperty('font-size');
  h1.style.overflowWrap = 'normal';
  const avail = h1.clientWidth;
  const widest = avail ? widestWord(h1) : 0;
  h1.style.removeProperty('overflow-wrap');
  if (!avail || widest <= avail) return;
  const size = parseFloat(getComputedStyle(h1).fontSize) || 0;
  if (size) h1.style.fontSize = `${Math.floor(size * (avail / widest) * 0.98)}px`;
}

/** Hero sample: small controls (a chip, a switch) scale up toward the stage. */
const HERO_SAMPLE_MAX_ZOOM = 1.6;

function fitHeroSample(): void {
  if (!current) return;
  const stage = document.getElementById(current.heroThemeId);
  const sample = stage?.querySelector<HTMLElement>('.doc-hero__sample');
  if (!stage || !sample) return;
  sample.style.removeProperty('zoom');
  const box = sample.getBoundingClientRect();
  const room = stage.getBoundingClientRect();
  if (!box.width || !box.height || !room.width || !room.height) return;
  const scale = Math.min(
    HERO_SAMPLE_MAX_ZOOM,
    (room.width * 0.7) / box.width,
    (room.height * 0.5) / box.height,
  );
  if (scale > 1.05) sample.style.zoom = String(Math.round(scale * 100) / 100);
}

function watchHeroTitle(): void {
  heroTitleObserver?.disconnect();
  heroTitleObserver = null;
  heroTitleWidth = 0;
  if (!current || typeof ResizeObserver === 'undefined') {
    fitHeroTitle();
    fitHeroSample();
    return;
  }
  const copy = document.querySelector<HTMLElement>(`#${CSS.escape(current.heroId)} .doc-hero__copy`);
  if (!copy) return;
  /* Width only — the refit changes the card height, which must not loop. */
  heroTitleObserver = new ResizeObserver((entries) => {
    const w = Math.round(entries[0]?.contentRect.width ?? 0);
    if (w === heroTitleWidth) return;
    heroTitleWidth = w;
    fitHeroTitle();
    fitHeroSample();
  });
  heroTitleObserver.observe(copy);
}

/* Tabs · TOC · hash ---------------------------------------------------------- */

/** TOC label — first letter up (legacy option titles are API names). */
function headingText(node: Element): string {
  const h =
    node.matches('h2, h3') ? node : node.querySelector('.doc-table-title, h2, h3');
  const text = textOf(h);
  return text ? text.charAt(0).toLocaleUpperCase() + text.slice(1) : text;
}

function tocItemsFor(tab: DocPageTab): TocItem[] {
  if (!current) return [];
  const p = pane(tab);
  if (!p) return [];
  const items: TocItem[] = [];
  if (tab === 'overview') {
    items.push({ text: docM3T(TAB_META.overview.key, 'Overview'), href: `#${current.heroId}` });
    p.querySelectorAll<HTMLElement>(`[${TOC_ATTR}][id]`).forEach((head) => {
      if (head.hidden || head.closest('[hidden]')) return;
      const text = headingText(head);
      if (text) items.push({ text, href: `#${head.id}` });
    });
    return items;
  }
  let n = 0;
  p.querySelectorAll<HTMLElement>(
    '.doc-usage, .doc-narrative, [data-doc-table], section > .section-head.sub',
  ).forEach((node) => {
    const target = node.matches('.section-head') ? node.parentElement! : node;
    if (target.closest('[hidden]')) return;
    const text = headingText(node);
    if (!text) return;
    if (!target.id) target.id = uniqueId(document, `${current!.pageId}-${tab}-${++n}`);
    if (items.some((it) => it.href === `#${target.id}`)) return;
    items.push({ text, href: `#${target.id}` });
  });
  return items;
}

function syncToc(tab: DocPageTab): void {
  const toc = tocEl();
  if (!toc) return;
  const items = tocItemsFor(tab);
  toc.items = items;
  toc.setAttribute('items', JSON.stringify(items));
  /* A one-entry TOC ("Overview") is noise — the column stays, the card goes. */
  toc.closest('.doc-tab-shell')?.toggleAttribute('data-doc-m3-toc-off', items.length < 2);
}

function activeTabFromHash(): DocPageTab {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const { pageId, tab } = parseDocRoute(raw);
  if (current && pageId === current.pageId && tab && visibleTabs.includes(tab)) return tab;
  return 'overview';
}

function scrollPaneToTop(): void {
  if (!current) return;
  const scroll = document.querySelector<HTMLElement>('.shell-scroll');
  if (!scroll || pageEl()?.querySelector('.doc-page-tabs-sticky')?.hasAttribute('hidden')) return;
  const pin = docM3TabPinScrollTop(scroll, current.sentinelId);
  if (scroll.scrollTop <= pin) return;
  scroll.scrollTop = pin;
  document.getElementById(current.stickyId)?.toggleAttribute('data-stuck', true);
}

function applyTab(tab: DocPageTab): void {
  const root = pageEl();
  if (!root) return;
  const safe = visibleTabs.includes(tab) ? tab : 'overview';
  root.querySelectorAll<HTMLElement>(`[${AUTO_TAB_ATTR}]`).forEach((p) => {
    const match = p.getAttribute(AUTO_TAB_ATTR) === safe;
    p.hidden = !match;
    p.toggleAttribute('data-active', match);
  });
  const tabs = tabsEl();
  if (tabs) {
    tabs.index = Math.max(0, visibleTabs.indexOf(safe));
    revealActiveDocTab(tabs);
  }
  syncToc(safe);
  scrollPaneToTop();
}

/** Back / forward / deep link (`#/switch/specs`). */
export function syncAutoDocFromHash(): void {
  if (!current) return;
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  if (parseDocRoute(raw).pageId !== current.pageId) return;
  applyTab(activeTabFromHash());
}

function onTabsChange(e: Event): void {
  if (!current) return;
  const detail = (e as CustomEvent<{ index?: number }>).detail;
  const index = typeof detail?.index === 'number' ? detail.index : (tabsEl()?.index ?? 0);
  const tab = visibleTabs[index] ?? 'overview';
  applyTab(tab);
  const next = docRouteHash(current.pageId, tab);
  if (location.hash !== next) history.pushState(null, '', next);
}

/** Tab labels in the active locale (only the panes that have content). */
export function syncAutoDocTabLabels(): void {
  const tabs = tabsEl();
  if (!tabs) return;
  const labels = visibleTabs.map((t) => docM3T(TAB_META[t].key, TAB_META[t].en)).join(',');
  const icons = visibleTabs.map((t) => TAB_META[t].icon).join(',');
  (tabs as HTMLElement & { labels?: string }).labels = labels;
  tabs.setAttribute('labels', labels);
  tabs.setAttribute('icons', icons);
  tabs.setAttribute('data-i18n-labels', visibleTabs.map((t) => TAB_META[t].key).join(','));
}

function wireGlobals(): void {
  if (globalsWired) return;
  globalsWired = true;
  /* Page light / dark switch → hero + every demo frame follow (Buttons parity). */
  document.addEventListener('k3-theme-change', (e) => {
    if (applyingTheme || !current || !pageEl()?.hasAttribute(AUTO_READY_ATTR)) return;
    if (e.target !== document.documentElement) return;
    const mode: ColorMode = resolvedIsDarkFn() ? 'dark' : 'light';
    applyHeroTheme(mode);
    for (const frame of overviewFrames()) {
      if (frame.dataset.themeWired === '1') applyFrameTheme(frame, mode);
    }
  });
  document.addEventListener('k3-locale-change', () => {
    /* After the playground re-applies [data-i18n] texts. */
    requestAnimationFrame(() => {
      if (!current || !pageEl()?.hasAttribute(AUTO_READY_ATTR)) return;
      syncAutoDocTabLabels();
      refreshLiveLabels();
      syncToc(activeTabFromHash());
      fitHeroTitle();
      fitHeroSample();
    });
  });
}

/**
 * Wire the upgraded page (call after `ensureDocTables` so Specs / A11y
 * mounts are filled). Safe to call on every visit.
 */
export async function wireAutoDocShell(pageId: string, opts: WireOpts): Promise<void> {
  if (!isAutoDocM3Page(pageId)) return;
  const c = autoDocContract(pageId);
  if (current && current.pageId !== pageId) releaseAutoDocShell();
  current = c;
  const root = pageEl(c);
  if (!root) {
    current = null;
    return;
  }
  resolvedIsDarkFn = opts.resolvedIsDark;
  await opts.register(['k3-tabs', 'k3-toc', 'k3-button', 'k3-icon-button', 'k3-button-group', 'k3-chip']);

  visibleTabs = AUTO_DOC_M3_TABS.filter((t) => paneHasContent(t));
  const sticky = document.getElementById(c.stickyId);
  const single = visibleTabs.length < 2;
  sticky?.toggleAttribute('hidden', single);
  root.toggleAttribute('data-doc-m3-single', single);
  syncAutoDocTabLabels();

  const tabs = tabsEl();
  if (tabs && tabs.dataset.tabWired !== '1') {
    tabs.dataset.tabWired = '1';
    tabs.addEventListener('k3-change', onTabsChange);
  }
  wireGlobals();
  applyHeroTheme(resolvedIsDarkFn() ? 'dark' : 'light');
  wireHeroToggle();
  try {
    wireFrameThemes();
  } catch {
    /* progressive — a demo that throws must not block the shell */
  }
  wireLiveBlocks();
  applyTab(activeTabFromHash());
  watchHeroTitle();
  /* Webfont swap can widen the title after the first fit. */
  void document.fonts?.ready.then(() => {
    fitHeroTitle();
    fitHeroSample();
  });

  stickyHandle?.disconnect();
  stickyHandle = single
    ? null
    : wireDocM3StickyTabs({
        stickyId: c.stickyId,
        sentinelId: c.sentinelId,
        pinScrollTop: (scroll) => docM3TabPinScrollTop(scroll, c.sentinelId),
      });
  const toc = tocEl();
  if (toc) {
    syncDocM3TocScrollOffset({ pageEl: root, toc });
    requestAnimationFrame(() => {
      const t = tocEl();
      if (t && pageEl()) syncDocM3TocScrollOffset({ pageEl: pageEl()!, toc: t });
    });
  }
  root.setAttribute(AUTO_READY_ATTR, 'ready');
}

/** Leaving the page: drop scoped themes and observers. */
export function releaseAutoDocShell(): void {
  const root = pageEl();
  if (current) releaseScopedDocTheme(document.getElementById(current.heroThemeId));
  root?.querySelectorAll<HTMLElement>('.demo-frame--themed').forEach((f) => releaseScopedDocTheme(f));
  root?.removeAttribute(AUTO_READY_ATTR);
  stickyHandle?.disconnect();
  stickyHandle = null;
  heroTitleObserver?.disconnect();
  heroTitleObserver = null;
  current = null;
}

/** Page id currently wired (tests / app routing). */
export function currentAutoDocPage(): string | null {
  return current?.pageId ?? null;
}
