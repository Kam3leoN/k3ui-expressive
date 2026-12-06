/**
 * Buttons Group overview live — variant · selection · shape · size · orientation · labels.
 * Arrow chevron demos update #bgrp-arrow-val (scoped to this page).
 */

function page(): HTMLElement | null {
  return document.getElementById('page-buttons-group');
}

type LiveKind =
  | 'variant'
  | 'selection'
  | 'shape'
  | 'size'
  | 'orientation'
  | 'labels';

const ARROW_LABELS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot'];

function applyOpt(block: HTMLElement, chip: HTMLElement): void {
  const kind = (block.getAttribute('data-bgrp-live') || '') as LiveKind;
  const targets = [...block.querySelectorAll<HTMLElement>('[data-bgrp-live-target]')];
  if (!targets.length) return;

  for (const group of targets) {
    switch (kind) {
      case 'variant': {
        const variant = chip.getAttribute('data-variant') || 'standard';
        group.setAttribute('variant', variant);
        break;
      }
      case 'selection': {
        const selection = chip.getAttribute('data-selection') || 'single';
        group.setAttribute('selection', selection);
        break;
      }
      case 'shape': {
        const shape = chip.getAttribute('data-shape') || 'round';
        group.setAttribute('shape', shape);
        break;
      }
      case 'size': {
        const size = chip.getAttribute('data-size') || 'sm';
        group.setAttribute('size', size);
        break;
      }
      case 'orientation': {
        const orientation = chip.getAttribute('data-orientation') || 'horizontal';
        group.setAttribute('orientation', orientation);
        break;
      }
      case 'labels': {
        const labels = chip.getAttribute('data-labels') || 'always';
        group.setAttribute('labels', labels);
        break;
      }
      default:
        break;
    }
  }
}

function wireBlock(block: HTMLElement): void {
  const group = block.querySelector<HTMLElement>('.btn-live-opts');
  const opts = [...block.querySelectorAll<HTMLElement>('[data-bgrp-live-opt]')];
  if (!opts.length) return;

  const pick = (): HTMLElement =>
    block.querySelector<HTMLElement>('[data-bgrp-live-opt][selected]') ?? opts[0]!;

  group?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const chip = selected && opts.includes(selected) ? selected : pick();
    if (chip) applyOpt(block, chip);
  });

  applyOpt(block, pick());
}

function wireArrowDemos(root: HTMLElement): void {
  if (root.dataset.arrowWired === '1') return;
  root.dataset.arrowWired = '1';

  const arrowVal = root.querySelector('#bgrp-arrow-val');
  let arrowIndex = 0;
  const syncArrowVal = (): void => {
    if (arrowVal) arrowVal.textContent = ARROW_LABELS[arrowIndex] ?? '';
  };

  root.querySelectorAll<HTMLElement>('[data-arrow-step]').forEach((btn) => {
    if (btn.dataset.arrowStepWired === '1') return;
    btn.dataset.arrowStepWired = '1';
    btn.addEventListener('k3-click', () => {
      const step = Number(btn.getAttribute('data-arrow-step') || '0');
      if (!step || !ARROW_LABELS.length) return;
      arrowIndex =
        (((arrowIndex + step) % ARROW_LABELS.length) + ARROW_LABELS.length) % ARROW_LABELS.length;
      syncArrowVal();
    });
  });

  syncArrowVal();
}

/** Wire Overview live playgrounds on the buttons-group page. */
export function wireButtonsGroupOverviewLive(): void {
  const root = page();
  if (!root || root.dataset.overviewLiveWired === '1') return;
  root.dataset.overviewLiveWired = '1';
  root.querySelectorAll<HTMLElement>('[data-bgrp-live]').forEach(wireBlock);
  wireArrowDemos(root);
}