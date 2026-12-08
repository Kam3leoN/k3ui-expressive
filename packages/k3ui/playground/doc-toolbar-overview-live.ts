/**
 * Toolbar overview live — variant · color · orientation · fab · arrangement ·
 * placement · scroll. One sample toolbar + connected option group per block.
 *
 * Contract: connected horizontal · nowrap · short labels · listen k3-change only.
 */
import type { K3Toolbar } from '../src/components/navigation/toolbar.js';
import { DOC_TOOLBAR_CONTRACT as C } from './doc-m3-shell.js';
import { wireToolbarScrollDemos } from './doc-toolbar-demo.js';

type LiveKind = (typeof C.overviewLiveKinds)[number];

function page(): HTMLElement | null {
  return document.getElementById(C.pageElId);
}

function liveToolbar(el: HTMLElement): K3Toolbar | null {
  return (
    (el.matches('k3-toolbar') ? el : el.querySelector('k3-toolbar')) as K3Toolbar | null
  );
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
        const variant = chip.getAttribute('data-variant') || 'floating';
        bar.variant = variant === 'docked' ? 'docked' : 'floating';
        if (bar.variant === 'docked') {
          bar.orientation = 'horizontal';
          bar.flat = false;
        }
        break;
      }
      case 'color': {
        const color = chip.getAttribute('data-color') || 'standard';
        bar.color = color === 'vibrant' ? 'vibrant' : 'standard';
        break;
      }
      case 'orientation': {
        const orientation = chip.getAttribute('data-orientation') || 'horizontal';
        bar.variant = 'floating';
        bar.orientation = orientation === 'vertical' ? 'vertical' : 'horizontal';
        break;
      }
      case 'fab': {
        const mode = chip.getAttribute('data-fab') || 'end';
        bar.variant = 'floating';
        bar.flat = mode === 'flat';
        bar.fabPosition = mode === 'start' ? 'start' : 'end';
        break;
      }
      case 'arrangement': {
        const arrangement = chip.getAttribute('data-arrangement') || 'center';
        bar.variant = 'docked';
        bar.arrangement = arrangement === 'spread' ? 'spread' : 'center';
        bar.orientation = 'horizontal';
        break;
      }
      case 'placement': {
        const placement = chip.getAttribute('data-placement') || 'bottom';
        bar.variant = 'floating';
        if (placement === 'end') {
          bar.orientation = 'vertical';
          bar.placement = 'end';
        } else {
          bar.orientation = 'horizontal';
          bar.placement = 'bottom';
        }
        break;
      }
      case 'scroll': {
        const scroll = chip.getAttribute('data-scroll') || 'exit';
        if (scroll === 'collapse') {
          bar.variant = 'docked';
          bar.scrollBehavior = 'collapse';
          bar.placement = 'bottom';
          bar.orientation = 'horizontal';
        } else {
          bar.variant = 'floating';
          bar.scrollBehavior = 'exit';
          bar.placement = 'bottom';
        }
        bar.collapsed = false;
        break;
      }
      default:
        break;
    }
  }

  if (kind === 'scroll') wireToolbarScrollDemos();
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

/** Wire Overview live playgrounds on the toolbar page. */
export function wireToolbarOverviewLive(): void {
  const root = page();
  if (!root || root.dataset.overviewLiveWired === '1') return;
  root.dataset.overviewLiveWired = '1';
  root.querySelectorAll<HTMLElement>('[data-tb-live]').forEach(wireBlock);
  wireToolbarScrollDemos();
}
