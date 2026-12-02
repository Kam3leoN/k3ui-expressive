/**
 * Interactive accessibility showcase — live toggles on a scoped preview host.
 * Contrast / strong-focus via theme.apply({ target }); reduce-motion on <html>
 * (component lifecycle reads documentElement) with restore on leave.
 */

export type A11yTextScale = 100 | 125 | 150 | 200;
export type A11yContrast = 'default' | 'medium' | 'high';
export type A11yDirection = 'ltr' | 'rtl';

export const A11Y_TEXT_SCALES: readonly A11yTextScale[] = [100, 125, 150, 200];

export interface A11yShowcaseState {
  direction: A11yDirection;
  textScale: A11yTextScale;
  contrast: A11yContrast;
  reduceMotion: boolean;
  strongFocus: boolean;
  forcedColors: boolean;
}

const DEFAULT_STATE: A11yShowcaseState = {
  direction: 'ltr',
  textScale: 100,
  contrast: 'default',
  reduceMotion: false,
  strongFocus: false,
  forcedColors: false,
};

let active = false;
let state: A11yShowcaseState = { ...DEFAULT_STATE };
/** Snapshot of document reduce-motion before showcase override. */
let savedReduceMotionAttr: string | null = null;
let hadReduceMotion = false;

export function getA11yShowcaseState(): Readonly<A11yShowcaseState> {
  return state;
}

/** Scoped text scale on the preview root (does not affect the playground chrome). */
export function applyA11yTextScale(host: HTMLElement, scale: A11yTextScale): void {
  const factor = scale / 100;
  host.style.setProperty('--k3-a11y-text-scale', String(factor));
  host.style.fontSize = `${factor * 100}%`;
  host.dataset.a11yTextScale = String(scale);
}

/** LTR/RTL on the preview host only. */
export function applyA11yDirection(host: HTMLElement, dir: A11yDirection): void {
  host.dir = dir;
  host.dataset.a11yDir = dir;
}

/** Simulated forced-colors (OS media query cannot be forced in-browser). */
export function applyA11yForcedColors(host: HTMLElement, on: boolean): void {
  host.classList.toggle('a11y-forced-colors-preview', on);
  host.toggleAttribute('data-a11y-forced-colors', on);
}

/**
 * Apply contrast + strong-focus tokens on a local target via theme.apply.
 * CSS custom properties inherit into shadow roots of child components.
 */
export function applyA11yThemePreview(
  host: HTMLElement,
  opts: { contrast: A11yContrast; strongFocus: boolean },
): void {
  const theme = window.K3UI?.theme;
  if (!theme?.apply) return;
  theme.apply({
    target: host,
    contrast: opts.contrast,
    strongFocus: opts.strongFocus,
  });
  host.dataset.a11yContrast = opts.contrast;
  host.toggleAttribute('data-a11y-strong-focus', opts.strongFocus);
}

/** Document-level reduce-motion (matches K3UI.init motion.reduce). */
export function applyA11yReduceMotion(on: boolean): void {
  const root = document.documentElement;
  if (on) root.setAttribute('data-k3-reduce-motion', '');
  else root.removeAttribute('data-k3-reduce-motion');
}

/** While showcase is active: on → force; off → restore the enter-time baseline. */
function syncDocumentReduceMotion(): void {
  if (!active) return;
  if (state.reduceMotion) {
    applyA11yReduceMotion(true);
    return;
  }
  const root = document.documentElement;
  if (hadReduceMotion) {
    if (savedReduceMotionAttr != null) {
      root.setAttribute('data-k3-reduce-motion', savedReduceMotionAttr);
    } else {
      root.setAttribute('data-k3-reduce-motion', '');
    }
  } else {
    root.removeAttribute('data-k3-reduce-motion');
  }
}

function previewHost(): HTMLElement | null {
  return document.getElementById('a11y-preview');
}

function syncToggleButton(el: HTMLElement, on: boolean): void {
  el.toggleAttribute('selected', on);
  const btn = el as HTMLElement & { selected?: boolean; variant?: string };
  if ('selected' in btn) btn.selected = on;
  if ('variant' in btn) btn.variant = on ? 'filled' : 'tonal';
}

function syncControlUi(): void {
  document.querySelectorAll<HTMLElement>('[data-a11y-dir]').forEach((el) => {
    syncToggleButton(el, el.getAttribute('data-a11y-dir') === state.direction);
  });
  document.querySelectorAll<HTMLElement>('[data-a11y-scale]').forEach((el) => {
    syncToggleButton(el, Number(el.getAttribute('data-a11y-scale')) === state.textScale);
  });
  document.querySelectorAll<HTMLElement>('[data-a11y-contrast]').forEach((el) => {
    syncToggleButton(el, el.getAttribute('data-a11y-contrast') === state.contrast);
  });

  const reduce = document.getElementById('a11y-reduce-motion') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (reduce) reduce.selected = state.reduceMotion;

  const focus = document.getElementById('a11y-strong-focus') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (focus) focus.selected = state.strongFocus;

  const forced = document.getElementById('a11y-forced-colors') as
    | (HTMLElement & { selected?: boolean })
    | null;
  if (forced) forced.selected = state.forcedColors;
}

function applyAll(): void {
  const host = previewHost();
  if (!host) return;
  applyA11yDirection(host, state.direction);
  applyA11yTextScale(host, state.textScale);
  applyA11yForcedColors(host, state.forcedColors);
  applyA11yThemePreview(host, {
    contrast: state.contrast,
    strongFocus: state.strongFocus,
  });
  syncDocumentReduceMotion();
  syncControlUi();
}

/** Enter showcase — snapshot document reduce-motion, apply current state. */
export function activateA11yShowcase(): void {
  const root = document.documentElement;
  if (!active) {
    hadReduceMotion = root.hasAttribute('data-k3-reduce-motion');
    savedReduceMotionAttr = root.getAttribute('data-k3-reduce-motion');
    state = {
      ...DEFAULT_STATE,
      reduceMotion: hadReduceMotion,
    };
    active = true;
  }
  applyAll();
}

/** Leave showcase — restore document reduce-motion and release local theme target. */
export function restoreA11yShowcase(): void {
  if (!active) return;
  active = false;
  const root = document.documentElement;
  if (hadReduceMotion) {
    if (savedReduceMotionAttr != null) {
      root.setAttribute('data-k3-reduce-motion', savedReduceMotionAttr);
    } else {
      root.setAttribute('data-k3-reduce-motion', '');
    }
  } else {
    root.removeAttribute('data-k3-reduce-motion');
  }
  const host = previewHost();
  if (host) {
    window.K3UI?.theme?.release?.(host);
    host.removeAttribute('style');
    host.removeAttribute('dir');
    host.classList.remove('a11y-forced-colors-preview');
    delete host.dataset.a11yTextScale;
    delete host.dataset.a11yDir;
    delete host.dataset.a11yContrast;
    host.removeAttribute('data-a11y-strong-focus');
    host.removeAttribute('data-a11y-forced-colors');
  }
  state = { ...DEFAULT_STATE };
  syncControlUi();
}

export function wireA11yShowcase(): void {
  const page = document.getElementById('page-a11y');
  if (!page || page.dataset.a11yWired === '1') return;
  page.dataset.a11yWired = '1';

  document.getElementById('a11y-dir-group')?.addEventListener('k3-change', (e) => {
    const btn = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const next = btn?.getAttribute('data-a11y-dir');
    if (next === 'ltr' || next === 'rtl') {
      state.direction = next;
      applyAll();
    }
  });

  document.getElementById('a11y-scale-group')?.addEventListener('k3-change', (e) => {
    const btn = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const n = Number(btn?.getAttribute('data-a11y-scale'));
    if (A11Y_TEXT_SCALES.includes(n as A11yTextScale)) {
      state.textScale = n as A11yTextScale;
      applyAll();
    }
  });

  document.getElementById('a11y-contrast-group')?.addEventListener('k3-change', (e) => {
    const btn = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    const next = btn?.getAttribute('data-a11y-contrast');
    if (next === 'default' || next === 'medium' || next === 'high') {
      state.contrast = next;
      applyAll();
    }
  });

  document.getElementById('a11y-reduce-motion')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    state.reduceMotion = selected;
    applyAll();
  });

  document.getElementById('a11y-strong-focus')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    state.strongFocus = selected;
    applyAll();
  });

  document.getElementById('a11y-forced-colors')?.addEventListener('k3-change', (e) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    if (typeof selected !== 'boolean') return;
    state.forcedColors = selected;
    applyAll();
  });

  syncControlUi();
}
