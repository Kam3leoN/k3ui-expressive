/**
 * Buttons Grid overview live — variant · trigger · count · orientation · order.
 * Listen k3-change only (same contract as buttons overview live).
 */

function page(): HTMLElement | null {
  return document.getElementById('page-buttons-grid');
}

type LiveKind = 'variant' | 'trigger' | 'count' | 'orientation' | 'order';

function applyOpt(block: HTMLElement, chip: HTMLElement): void {
  const kind = (block.getAttribute('data-bg-live') || '') as LiveKind;
  const targets = [...block.querySelectorAll<HTMLElement>('[data-bg-live-target]')];
  if (!targets.length) return;

  for (const grid of targets) {
    switch (kind) {
      case 'variant': {
        const variant = chip.getAttribute('data-variant') || 'filled';
        grid.setAttribute('variant', variant);
        break;
      }
      case 'trigger': {
        const mode = chip.getAttribute('data-trigger') || 'fab';
        if (mode === 'pad') {
          grid.setAttribute('trigger-fab', 'false');
          grid.setAttribute('data-trigger', 'pad');
        } else {
          grid.setAttribute('trigger-fab', '');
          grid.setAttribute('data-trigger', 'fab');
        }
        break;
      }
      case 'count': {
        const count = chip.getAttribute('data-count') || '9';
        grid.setAttribute('count', count);
        break;
      }
      case 'orientation': {
        const orientation = chip.getAttribute('data-orientation') || 'horizontal';
        grid.setAttribute('orientation', orientation);
        break;
      }
      case 'order': {
        const order = chip.getAttribute('data-order') || 'sequential';
        grid.setAttribute('order', order);
        break;
      }
      default:
        break;
    }
  }
}

function wireBlock(block: HTMLElement): void {
  const group = block.querySelector<HTMLElement>('.btn-live-opts');
  const opts = [...block.querySelectorAll<HTMLElement>('[data-bg-live-opt]')];
  if (!opts.length) return;

  const pick = (): HTMLElement =>
    block.querySelector<HTMLElement>('[data-bg-live-opt][selected]') ?? opts[0]!;

  group?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const chip = selected && opts.includes(selected) ? selected : pick();
    if (chip) applyOpt(block, chip);
  });

  applyOpt(block, pick());
}

/** Wire Overview live playgrounds on the buttons-grid page. */
export function wireButtonsGridOverviewLive(): void {
  const root = page();
  if (!root || root.dataset.overviewLiveWired === '1') return;
  root.dataset.overviewLiveWired = '1';
  root.querySelectorAll<HTMLElement>('[data-bg-live]').forEach(wireBlock);
  root.querySelectorAll('k3-button-grid').forEach((el) => {
    if ((el as HTMLElement).dataset.selectWired === '1') return;
    (el as HTMLElement).dataset.selectWired = '1';
    el.addEventListener('k3-select', (e) => {
      const detail = (e as CustomEvent<{ index?: number; label?: string }>).detail;
      const out = root.querySelector('#bg-overview-selected');
      if (out && detail) {
        const label = detail.label ?? '—';
        const countAttr = (el as HTMLElement).getAttribute('count');
        const count = countAttr ? Number(countAttr) : 9;
        const n = (detail.index ?? 0) + 1;
        const total = Number.isFinite(count) && count > 0 ? count : 9;
        out.textContent = `${label} (${n}/${total})`;
      }
    });
  });
}
