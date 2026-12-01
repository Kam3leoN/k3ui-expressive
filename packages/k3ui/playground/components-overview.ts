/**
 * Components → Overview (Aperçu) — connected card grids on layout tracks
 * (3-up @12 · 2-up @8 · 1-up @4 — same as overlay, never columns=N).
 */
import { registry } from '../src/registry/register.js';
import {
  componentsInCategory,
  type DocComponent,
} from './catalog.js';
import {
  COMPONENT_MENU_GROUPS,
  iconForComponent,
} from './nav-destinations.js';

function t(key: string): string {
  return window.K3UI?.i18n.t(key) ?? key;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(s: string): string {
  return escapeHtml(s).replace(/'/g, '&#39;');
}

function galleryKey(category: string, kind: '' | '.blurb' = ''): string {
  return `playground.gallery.cat.${category.toLowerCase()}${kind}`;
}

function cardMarkup(comp: DocComponent): string {
  const icon = iconForComponent(comp.id, comp.category);
  const title = escapeHtml(t(comp.titleKey));
  const blurb = escapeHtml(t(comp.blurbKey));
  const product = comp.product === 'k3ux' ? 'k3ux' : 'k3ui';
  const productLabel = product === 'k3ux' ? 'k3ux' : 'k3ui';
  return `<k3-card
    class="comp-overview-card"
    variant="filled"
    interactive
    data-overview-href="#/${escapeAttr(comp.id)}"
    data-product="${escapeAttr(product)}"
  >
    <span
      slot="avatar"
      class="ms notranslate"
      translate="no"
      lang="zxx"
      data-k3-icon="${escapeAttr(icon)}"
      aria-hidden="true"
    ></span>
    <span slot="headline">${title}</span>
    <span slot="supporting">${blurb}</span>
    <k3-chip slot="header-actions" class="comp-overview-card__pkg notranslate" translate="no" lang="zxx"
      >${escapeHtml(productLabel)}</k3-chip
    >
  </k3-card>`;
}

function sectionMarkup(
  category: string,
  labelKey: string,
  items: DocComponent[],
): string {
  if (!items.length) return '';
  const title = escapeHtml(t(labelKey));
  const blurbKey = galleryKey(category, '.blurb');
  const blurb = escapeHtml(t(blurbKey));
  const label = escapeAttr(title);
  const count = items.length;
  return `<section class="comp-overview-section" data-category="${escapeAttr(category)}">
  <header class="comp-overview-section__head">
    <k3-badge
      class="comp-overview-section__badge"
      value="${count}"
      position="top-end"
    >
      <h2 class="comp-overview-section__title">${title}</h2>
    </k3-badge>
    <p class="comp-overview-section__blurb">${blurb}</p>
  </header>
  <k3-card-set
    class="comp-overview-set"
    variant="connected"
    layout="grid"
    label="${label}"
  >
    ${items.map(cardMarkup).join('')}
  </k3-card-set>
</section>`;
}

let stopNav: (() => void) | null = null;

function wireCardNav(root: HTMLElement): () => void {
  const onClick = (e: Event) => {
    const card = (e.target as Element | null)?.closest?.('k3-card[data-overview-href]');
    if (!card || !root.contains(card)) return;
    const href = card.getAttribute('data-overview-href');
    if (!href) return;
    e.preventDefault();
    if (location.hash === href) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      location.hash = href;
    }
  };
  root.addEventListener('k3-click', onClick);
  return () => root.removeEventListener('k3-click', onClick);
}

/** Mount overview grids into `#components-overview-root`. */
export async function mountComponentsOverview(): Promise<void> {
  const root = document.getElementById('components-overview-root');
  if (!root) return;

  stopNav?.();
  stopNav = null;

  await registry.registerAll(['k3-card-set', 'k3-card', 'k3-chip', 'k3-badge']);

  const sections = COMPONENT_MENU_GROUPS.filter(
    (g) => componentsInCategory(g.category).length > 0,
  )
    .map((g) => sectionMarkup(g.category, g.labelKey, componentsInCategory(g.category)))
    .join('');

  root.innerHTML = `<div class="comp-overview">${sections}</div>`;
  stopNav = wireCardNav(root);
}

export function syncComponentsOverviewI18n(): void {
  const root = document.getElementById('components-overview-root');
  if (!root?.querySelector('.comp-overview')) return;
  void mountComponentsOverview();
}
