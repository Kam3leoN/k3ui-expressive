/**
 * Toolbar overview live — variant · color · orientation · fab · arrangement ·
 * placement · scroll. One sample toolbar + connected option group per block.
 *
 * Contract: connected horizontal · nowrap · short labels · listen k3-change only.
 */
import type { K3Toolbar } from '../src/components/navigation/toolbar.js';
import type { ToolbarPlacement } from '../src/components/navigation/toolbar.specs.js';
import { DOC_TOOLBAR_CONTRACT as C } from './doc-m3-shell.js';
import { wireToolbarScrollDemos } from './doc-toolbar-demo.js';

type LiveKind = (typeof C.overviewLiveKinds)[number];

const EDGE_PLACEMENTS = new Set<ToolbarPlacement>(['top', 'bottom', 'start', 'end']);

function page(): HTMLElement | null {
  return document.getElementById(C.pageElId);
}

function liveToolbar(el: HTMLElement): K3Toolbar | null {
  return (
    (el.matches('k3-toolbar') ? el : el.querySelector('k3-toolbar')) as K3Toolbar | null
  );
}

function asPlacement(raw: string | null): ToolbarPlacement {
  return raw && EDGE_PLACEMENTS.has(raw as ToolbarPlacement)
    ? (raw as ToolbarPlacement)
    : 'bottom';
}

function applyOpt(block: HTMLElement, chip: HTMLElement): void {
  const kind = (block.getAttribute('data-tb-live') || '') as LiveKind;
  const targets = [...block.querySelectorAll<HTMLElement>('[data-tb-live-target]')];
  if (!targets.length) return;

  for (const el of targets) {
    const bar = liveToolbar(el);
    if (!bar) continue;

    switch (kind) {
      case 'variant': {
        bar.variant = chip.getAttribute('data-variant') === 'docked' ? 'docked' : 'floating';
        if (bar.variant === 'docked') {
          bar.orientation = 'horizontal';
          bar.flat = false;
        }
        break;
      }
      case 'color': {
        bar.color = chip.getAttribute('data-color') === 'vibrant' ? 'vibrant' : 'standard';
        break;
      }
      case 'orientation': {
        bar.variant = 'floating';
        bar.orientation =
          chip.getAttribute('data-orientation') === 'vertical' ? 'vertical' : 'horizontal';
        break;
      }
      case 'fab': {
        const mode = chip.getAttribute('data-fab') || 'end';
        bar.variant = 'floating';
        bar.flat = mode === 'flat';
        bar.fabPosition = mode === 'start' ? 'start' : 'end';
        break;
      }
      case 'expanded': {
        /* Direction only — expand / fold is toggled by the paired FAB. */
        bar.variant = 'floating';
        bar.orientation =
          chip.getAttribute('data-orientation') === 'vertical' ? 'vertical' : 'horizontal';
        bar.fabPosition =
          chip.getAttribute('data-fab-position') === 'start' ? 'start' : 'end';
        wireExpandedFabToggle(bar);
        break;
      }
      case 'arrangement': {
        bar.variant = 'docked';
        bar.arrangement =
          chip.getAttribute('data-arrangement') === 'spread' ? 'spread' : 'center';
        bar.orientation = 'horizontal';
        break;
      }
      case 'placement': {
        bar.variant = 'floating';
        /* Orientation follows placement in the component (m3epg). */
        bar.placement = asPlacement(chip.getAttribute('data-placement'));
        break;
      }
      case 'scroll': {
        const scroll = chip.getAttribute('data-scroll') || 'exit';
        bar.orientation = 'horizontal';
        bar.collapsed = false;
        bar.show();
        bar.placement = 'bottom';
        bar.expanded = true;
        if (scroll === 'docked') {
          bar.variant = 'docked';
          bar.scrollBehavior = 'collapse';
        } else if (scroll === 'collapse') {
          /* Floating 3→1 — hide leading/trailing on scroll down */
          bar.variant = 'floating';
          bar.scrollBehavior = 'collapse';
        } else {
          bar.variant = 'floating';
          bar.scrollBehavior = 'exit';
        }
        break;
      }
      default:
        break;
    }
  }

  if (kind === 'scroll') wireToolbarScrollDemos();
}

/** FAB click toggles M3 expanded fold — once per toolbar. */
function wireExpandedFabToggle(bar: K3Toolbar): void {
  if (bar.dataset.expandedFabWired === '1') return;
  bar.dataset.expandedFabWired = '1';
  bar.addEventListener('k3-click', (e) => {
    const t = e.target as HTMLElement | null;
    if (!t || t.getAttribute('slot') !== 'fab') return;
    e.stopPropagation();
    bar.toggleExpanded();
  });
}

function wireBlock(block: HTMLElement): void {
  const group = block.querySelector('k3-button-group.btn-live-opts');
  const opts = [...block.querySelectorAll<HTMLElement>('[data-tb-live-opt]')];
  if (!opts.length) return;

  const pick = (): HTMLElement =>
    block.querySelector<HTMLElement>('[data-tb-live-opt][selected]') ?? opts[0]!;

  group?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const chip = selected && opts.includes(selected) ? selected : pick();
    if (chip) applyOpt(block, chip);
  });

  applyOpt(block, pick());
}

/** Hero FAB (start) toggles expand — bar opens to the end when expanded. */
function wireHeroExpandedFab(): void {
  const hero = document.getElementById('tb-hero-toolbar') as K3Toolbar | null;
  if (hero) wireExpandedFabToggle(hero);
}

/** Wire Overview live playgrounds on the toolbar page. */
export function wireToolbarOverviewLive(): void {
  const root = page();
  if (!root || root.dataset.overviewLiveWired === '1') return;
  root.dataset.overviewLiveWired = '1';
  root.querySelectorAll<HTMLElement>('[data-tb-live]').forEach(wireBlock);
  wireHeroExpandedFab();
  wireToolbarScrollDemos();
}
