/**
 * Buttons doc labs — color matrix is static HTML; this wires:
 * - baseline token set switcher (common · color · size) + live preview
 * - 48dp touch-target overlay
 * - forced-colors preview on the a11y lab stage
 */
import { applyA11yForcedColors } from './a11y-showcase.js';

type BaselineSet = 'common' | 'color' | 'size';

function page(): HTMLElement | null {
  return document.getElementById('page-buttons');
}

function setBaseline(set: BaselineSet): void {
  const root = page();
  if (!root) return;
  root.querySelectorAll<HTMLElement>('[data-baseline-panel]').forEach((panel) => {
    const on = panel.getAttribute('data-baseline-panel') === set;
    panel.hidden = !on;
  });
  root.querySelectorAll<HTMLElement>('[data-baseline-set]').forEach((btn) => {
    const on = btn.getAttribute('data-baseline-set') === set;
    btn.toggleAttribute('selected', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const preview = root.querySelector<HTMLElement>('[data-baseline-preview]');
  if (preview) preview.dataset.baselineSet = set;
  /* Size set — sync live sample size from selected row chip */
  if (set === 'size') {
    const selected = root.querySelector<HTMLElement>(
      '[data-baseline-panel="size"] [data-baseline-size][aria-current="true"]',
    );
    const size = selected?.getAttribute('data-baseline-size') ?? 'sm';
    preview?.querySelectorAll('k3-button').forEach((btn) => {
      btn.setAttribute('size', size);
    });
  }
}

function wireBaselineSwitcher(): void {
  const root = page();
  if (!root || root.dataset.baselineWired === '1') return;
  root.dataset.baselineWired = '1';

  const group = root.querySelector<HTMLElement>('#btn-baseline-set-group');
  group?.addEventListener('k3-change', () => {
    const selected = group.querySelector<HTMLElement>('k3-button[selected]');
    const set = (selected?.getAttribute('data-baseline-set') ?? 'common') as BaselineSet;
    if (set === 'common' || set === 'color' || set === 'size') setBaseline(set);
  });

  root.querySelectorAll<HTMLElement>('[data-baseline-size]').forEach((chip) => {
    chip.addEventListener('click', () => {
      root.querySelectorAll<HTMLElement>('[data-baseline-size]').forEach((c) => {
        c.removeAttribute('aria-current');
      });
      chip.setAttribute('aria-current', 'true');
      const size = chip.getAttribute('data-baseline-size') ?? 'sm';
      root.querySelectorAll('[data-baseline-preview] k3-button').forEach((btn) => {
        btn.setAttribute('size', size);
      });
      setBaseline('size');
    });
  });

  setBaseline('common');
}

function wireTouchTargetOverlay(): void {
  const root = page();
  if (!root || root.dataset.touchOverlayWired === '1') return;
  root.dataset.touchOverlayWired = '1';

  const toggle = root.querySelector<HTMLElement>('#btn-a11y-touch-overlay');
  const stage = root.querySelector<HTMLElement>('#btn-a11y-touch-stage');
  if (!toggle || !stage) return;

  const apply = (on: boolean): void => {
    stage.classList.toggle('btn-touch-overlay-on', on);
    stage.toggleAttribute('data-touch-overlay', on);
  };

  toggle.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    apply(typeof selected === 'boolean' ? selected : toggle.hasAttribute('selected'));
  });
  apply(toggle.hasAttribute('selected'));
}

function wireForcedColorsLab(): void {
  const root = page();
  if (!root || root.dataset.forcedLabWired === '1') return;
  root.dataset.forcedLabWired = '1';

  const sw = root.querySelector<HTMLElement>('#btn-a11y-forced-colors');
  const host = root.querySelector<HTMLElement>('#btn-a11y-forced-stage');
  if (!sw || !host) return;

  sw.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    applyA11yForcedColors(
      host,
      typeof selected === 'boolean' ? selected : sw.hasAttribute('selected'),
    );
  });
  applyA11yForcedColors(host, sw.hasAttribute('selected'));
}

/** Call once when the buttons page shell is ready. */
export function wireButtonsDocLabs(): void {
  wireBaselineSwitcher();
  wireTouchTargetOverlay();
  wireForcedColorsLab();
}
