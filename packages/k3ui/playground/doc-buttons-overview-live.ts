/**
 * Overview live playgrounds — one sample button + connected option group.
 * Select an option → apply attrs / slots on `[data-btn-live-target]`.
 * Selection chrome is owned by 'k3-button-group' (do not pre-set 'selected'
 * on 'k3-click' — that races the group and clears / reverts the pick).
 *
 * Contract (skill k3ui-doc-m3-page): connected horizontal · nowrap · no
 * overflow scroll · chip labels ≤ ~3 words · listen k3-change only.
 */
import { i18n } from '../src/i18n/index.js';

function page(): HTMLElement | null {
  return document.getElementById('page-buttons');
}

function t(key: string, fallback: string): string {
  const v = i18n.t(key);
  return v && v !== key ? v : fallback;
}

function setMsIcon(el: HTMLElement | null, name: string): void {
  if (!el) return;
  el.classList.add('ms', 'notranslate');
  el.setAttribute('translate', 'no');
  el.setAttribute('lang', 'zxx');
  el.setAttribute('data-k3-icon', name);
  el.setAttribute('aria-hidden', 'true');
  el.textContent = '';
}

function clearButtonChrome(btn: HTMLElement): void {
  btn.querySelectorAll('[slot="icon"], [slot="trailing-icon"]').forEach((n) => n.remove());
  btn.removeAttribute('disabled');
  btn.removeAttribute('selected');
  btn.removeAttribute('loading');
  btn.removeAttribute('progress');
  btn.removeAttribute('toggle');
  btn.style.removeProperty('--k3-btn-pad-inline');
}

function ensureLabel(btn: HTMLElement): HTMLElement {
  let label = btn.querySelector<HTMLElement>('[data-btn-live-label]');
  if (!label) {
    label = document.createElement('span');
    label.setAttribute('data-btn-live-label', '');
    btn.appendChild(label);
  }
  return label;
}

function setLabel(btn: HTMLElement, key: string | null, fallback: string): void {
  const label = ensureLabel(btn);
  if (key) {
    label.dataset.i18n = key;
    label.textContent = t(key, fallback);
  } else {
    delete label.dataset.i18n;
    label.textContent = fallback;
  }
}

function addIcon(btn: HTMLElement, slot: 'icon' | 'trailing-icon', name: string): void {
  const span = document.createElement('span');
  span.slot = slot;
  setMsIcon(span, name);
  if (slot === 'icon') btn.insertBefore(span, btn.firstChild);
  else btn.appendChild(span);
}

type LiveKind =
  | 'variant'
  | 'size'
  | 'padding'
  | 'shape'
  | 'icon'
  | 'toggle'
  | 'state';

function applyOpt(block: HTMLElement, chip: HTMLElement): void {
  const kind = (block.getAttribute('data-btn-live') || '') as LiveKind;
  const targets = [...block.querySelectorAll<HTMLElement>('[data-btn-live-target]')];
  if (!targets.length) return;

  for (const btn of targets) {
    switch (kind) {
      case 'variant': {
        const variant = chip.getAttribute('data-variant') || 'filled';
        btn.setAttribute('variant', variant);
        const key = chip.getAttribute('data-label-i18n');
        setLabel(btn, key, chip.textContent?.trim() || variant);
        break;
      }
      case 'size': {
        const size = chip.getAttribute('data-size') || 'sm';
        btn.setAttribute('size', size);
        btn.setAttribute('variant', 'filled');
        btn.setAttribute('shape', 'round');
        if (!btn.querySelector('[slot="icon"]')) addIcon(btn, 'icon', 'edit');
        setLabel(btn, 'doc.button.size.sample.edit', 'Edit');
        break;
      }
      case 'padding': {
        const pad = chip.getAttribute('data-pad');
        if (pad === '24') btn.style.setProperty('--k3-btn-pad-inline', '1.5rem');
        else btn.style.removeProperty('--k3-btn-pad-inline');
        const key = chip.getAttribute('data-label-i18n');
        setLabel(btn, key, chip.textContent?.trim() || `${pad ?? 16}dp`);
        break;
      }
      case 'shape': {
        const shape = chip.getAttribute('data-shape') || 'round';
        btn.setAttribute('shape', shape);
        const key = chip.getAttribute('data-label-i18n');
        setLabel(btn, key, chip.textContent?.trim() || shape);
        break;
      }
      case 'icon': {
        const mode = chip.getAttribute('data-icon') || 'none';
        clearButtonChrome(btn);
        btn.setAttribute('variant', 'filled');
        btn.setAttribute('size', 'md');
        if (mode === 'leading') {
          addIcon(btn, 'icon', 'edit');
          setLabel(btn, 'playground.btn.leadingIcon', 'Edit');
        } else if (mode === 'trailing') {
          setLabel(btn, 'playground.btn.trailingIcon', 'Next');
          addIcon(btn, 'trailing-icon', 'arrow_forward');
        } else {
          setLabel(btn, 'playground.btn.labelOnly', 'Save');
        }
        break;
      }
      case 'toggle': {
        const shape = chip.getAttribute('data-shape') || 'round';
        clearButtonChrome(btn);
        btn.setAttribute('variant', 'tonal');
        btn.setAttribute('size', 'md');
        btn.setAttribute('shape', shape);
        btn.setAttribute('toggle', '');
        setLabel(btn, 'playground.btn.follow', 'Follow');
        break;
      }
      case 'state': {
        const state = chip.getAttribute('data-state') || 'disabled';
        clearButtonChrome(btn);
        btn.setAttribute('variant', state === 'selected' ? 'tonal' : 'filled');
        btn.setAttribute('size', 'md');
        if (state === 'disabled') {
          btn.setAttribute('disabled', '');
          setLabel(btn, 'playground.btn.disabled', 'Disabled');
        } else if (state === 'selected') {
          btn.setAttribute('selected', '');
          setLabel(btn, 'playground.btn.selected', 'Selected');
        } else if (state === 'loading') {
          btn.setAttribute('loading', '');
          addIcon(btn, 'icon', 'upload');
          setLabel(btn, 'playground.btn.loading', 'Loading');
        } else if (state === 'progress') {
          btn.setAttribute('loading', '');
          btn.setAttribute('progress', '0.62');
          addIcon(btn, 'icon', 'upload');
          setLabel(btn, 'playground.btn.progress', 'Uploading');
        }
        break;
      }
      default:
        break;
    }
  }
}

function wireBlock(block: HTMLElement): void {
  const group = block.querySelector<HTMLElement>('.btn-live-opts');
  const opts = [...block.querySelectorAll<HTMLElement>('[data-btn-live-opt]')];
  if (!opts.length) return;

  const pick = (): HTMLElement =>
    block.querySelector<HTMLElement>('[data-btn-live-opt][selected]') ??
    opts[0]!;

  /* Group owns selection — only react after it commits (k3-change). */
  group?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const chip =
      selected && opts.includes(selected)
        ? selected
        : pick();
    if (chip) applyOpt(block, chip);
  });

  applyOpt(block, pick());
}

/** Wire all Overview live playgrounds on the buttons page. */
export function wireButtonsOverviewLive(): void {
  const root = page();
  if (!root || root.dataset.overviewLiveWired === '1') return;
  root.dataset.overviewLiveWired = '1';
  root.querySelectorAll<HTMLElement>('[data-btn-live]').forEach(wireBlock);
}
