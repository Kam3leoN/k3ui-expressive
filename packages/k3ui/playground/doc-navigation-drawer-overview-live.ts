/**
 * Navigation drawer overview live — density · icons · sections · variant · position.
 */

import type { K3NavigationDrawer } from '../src/components/navigation/navigation-drawer.js';
import { DOC_NAVIGATION_DRAWER_CONTRACT as C } from './doc-m3-shell.js';

type LiveKind = (typeof C.overviewLiveKinds)[number];

function page(): HTMLElement | null {
  return document.getElementById(C.pageElId);
}

function liveDrawer(el: HTMLElement): K3NavigationDrawer | null {
  return (
    (el.matches('k3-navigation-drawer')
      ? el
      : el.querySelector('k3-navigation-drawer')) as K3NavigationDrawer | null
  );
}

function wireModalOpen(block: HTMLElement, drawer: K3NavigationDrawer): void {
  const btn = block.querySelector<HTMLElement>('[data-nd-modal-open]');
  if (!btn || btn.dataset.ndModalOpenWired === '1') return;
  btn.dataset.ndModalOpenWired = '1';
  btn.addEventListener('k3-click', () => void drawer.show());
}

function applyOpt(block: HTMLElement, chip: HTMLElement): void {
  const kind = (block.getAttribute('data-nd-live') || '') as LiveKind;
  const targets = [...block.querySelectorAll<HTMLElement>('[data-nd-live-target]')];
  if (!targets.length && kind !== 'icons') return;

  switch (kind) {
    case 'density': {
      const dense = chip.getAttribute('data-dense') === 'true';
      for (const t of targets) {
        const drawer = liveDrawer(t);
        if (drawer) drawer.dense = dense;
      }
      break;
    }
    case 'icons': {
      const mode = chip.getAttribute('data-icons') || 'with';
      block.querySelectorAll<HTMLElement>('[data-nd-icons-case]').forEach((el) => {
        el.hidden = el.getAttribute('data-nd-icons-case') !== mode;
      });
      break;
    }
    case 'sections': {
      const expanded = chip.getAttribute('data-sections') !== 'collapsed';
      for (const t of targets) {
        const drawer = liveDrawer(t);
        if (!drawer) continue;
        if (expanded) drawer.expandSection('projects');
        else drawer.collapseSection('projects');
      }
      break;
    }
    case 'variant': {
      const variant = chip.getAttribute('data-variant') || 'standard';
      for (const t of targets) {
        const drawer = liveDrawer(t);
        if (!drawer) continue;
        drawer.variant = variant === 'modal' ? 'modal' : 'standard';
        if (drawer.variant === 'modal') void drawer.hide('api');
      }
      const openBtn = block.querySelector<HTMLElement>('[data-nd-modal-open]');
      if (openBtn) openBtn.hidden = variant !== 'modal';
      const primary = liveDrawer(targets[0]!);
      if (primary && variant === 'modal') wireModalOpen(block, primary);
      break;
    }
    case 'position': {
      const position = chip.getAttribute('data-position') || 'start';
      for (const t of targets) {
        const drawer = liveDrawer(t);
        if (drawer) drawer.position = position === 'end' ? 'end' : 'start';
      }
      break;
    }
    default:
      break;
  }
}

function wireBlock(block: HTMLElement): void {
  const group = block.querySelector('k3-button-group.btn-live-opts');
  const opts = [...block.querySelectorAll<HTMLElement>('[data-nd-live-opt]')];
  if (!opts.length) return;

  const pick = (): HTMLElement =>
    block.querySelector<HTMLElement>('[data-nd-live-opt][selected]') ?? opts[0]!;

  group?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const chip = selected && opts.includes(selected) ? selected : pick();
    if (chip) applyOpt(block, chip);
  });

  applyOpt(block, pick());
}

/** Wire Overview live playgrounds on the navigation-drawer page. */
export function wireNavigationDrawerOverviewLive(): void {
  const root = page();
  if (!root || root.dataset.overviewLiveWired === '1') return;
  root.dataset.overviewLiveWired = '1';
  root.querySelectorAll<HTMLElement>('[data-nd-live]').forEach(wireBlock);
}