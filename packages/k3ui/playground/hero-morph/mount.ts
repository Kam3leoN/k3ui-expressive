/**
 * Home hero morph art — Material shape cluster (Sujay / M3 Expressive style).
 * Four positioned silhouettes morph along fixed sequences and spin slowly.
 * Path morph: Material Morph via RAF. Spin: CSS on a DIV wrapper.
 */
import {
  MATERIAL_SHAPE_SVG,
  animateMaterialShapeMorph,
  type MaterialShapeName,
} from '../../src/shapes/index.js';

export type HeroShapeLayer = {
  id: string;
  /** Morph cycle (loops). */
  sequence: readonly MaterialShapeName[];
  /** Theme role → CSS color via class. */
  tone: 'primary-container' | 'tertiary-container' | 'secondary-container' | 'primary';
  left: string;
  top: string;
  size: string;
  /** CSS spin duration. */
  spin: string;
  reverse?: boolean;
  /** Morph step length (ms). */
  morphMs: number;
};

/** Layout + sequences aligned with sujaysn.dev hero-cluster. */
export const HERO_SHAPE_LAYERS: readonly HeroShapeLayer[] = [
  {
    id: 'a',
    sequence: ['Cookie9Sided', 'Flower', 'Sunny'],
    tone: 'primary-container',
    left: '28%',
    top: '8%',
    size: '64%',
    spin: '120s',
    morphMs: 21000,
  },
  {
    id: 'b',
    sequence: ['Sunny', 'Clover4Leaf', 'Cookie6Sided'],
    tone: 'tertiary-container',
    left: '2%',
    top: '50%',
    size: '42%',
    spin: '90s',
    reverse: true,
    morphMs: 17000,
  },
  {
    id: 'c',
    sequence: ['Flower', 'SoftBurst', 'Cookie12Sided'],
    tone: 'secondary-container',
    left: '62%',
    top: '64%',
    size: '30%',
    spin: '70s',
    morphMs: 15000,
  },
  {
    id: 'd',
    sequence: ['Circle', 'Bun', 'Cookie4Sided'],
    tone: 'primary',
    left: '12%',
    top: '16%',
    size: '14%',
    spin: '60s',
    reverse: true,
    morphMs: 13000,
  },
] as const;

const HOLD_MS = 400;

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function prefersReducedMotion(): boolean {
  return (
    document.documentElement.hasAttribute('data-k3-reduce-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function morphSvgMarkup(name: MaterialShapeName): string {
  const d = escapeAttr(MATERIAL_SHAPE_SVG[name]);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="home-hero-morph__svg" viewBox="0 0 1 1" aria-hidden="true">
  <path class="home-hero-morph__animated" fill="currentColor" d="${d}" />
  <path class="home-hero-morph__still" fill="currentColor" d="${d}" />
</svg>`;
}

function layerEl(layer: HeroShapeLayer): HTMLDivElement {
  const start = layer.sequence[0]!;
  const el = document.createElement('div');
  el.className = `home-hero-morph__shape home-hero-morph__shape--${layer.tone}`;
  el.dataset.shape = start;
  el.dataset.layer = layer.id;
  el.style.setProperty('--home-hero-morph-left', layer.left);
  el.style.setProperty('--home-hero-morph-top', layer.top);
  el.style.setProperty('--home-hero-morph-size', layer.size);
  el.style.setProperty('--home-hero-morph-turn', layer.spin);
  if (layer.reverse) el.style.setProperty('--home-hero-morph-direction', 'reverse');
  el.innerHTML = morphSvgMarkup(start);
  return el;
}

let stopMorph: (() => void) | null = null;

/*
 * Home is hidden (display: none) while a doc page is open: the morph loop
 * must not keep animating SVG paths there. Each morph lasts 13–21 s, so
 * `setHomeHeroMorphActive(false)` aborts the in-flight morphs and parks every
 * layer; `true` resumes them (the interrupted morph restarts).
 */
let morphActive = true;
const morphWaiters = new Set<() => void>();
/** In-flight morph controllers — aborted when home gets hidden. */
const inFlight = new Set<AbortController>();

function whenMorphActive(): Promise<void> {
  if (morphActive) return Promise.resolve();
  return new Promise((resolve) => morphWaiters.add(resolve));
}

/** Called on every route change (app.ts) — only the home page animates. */
export function setHomeHeroMorphActive(active: boolean): void {
  morphActive = active;
  if (!active) {
    for (const c of [...inFlight]) c.abort();
    return;
  }
  for (const resume of [...morphWaiters]) resume();
  morphWaiters.clear();
}

function wireMorph(host: HTMLElement): () => void {
  if (prefersReducedMotion()) return () => undefined;

  const controllers: AbortController[] = [];
  const timers: number[] = [];
  let cancelled = false;

  const wait = (ms: number): Promise<void> =>
    new Promise((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timers.push(id);
    });

  const runLayer = async (el: HTMLElement, layer: HeroShapeLayer, staggerMs: number): Promise<void> => {
    await wait(staggerMs);
    const seq = layer.sequence;
    let idx = 0;
    while (!cancelled && !prefersReducedMotion()) {
      await whenMorphActive();
      if (cancelled) return;
      const path = el.querySelector<SVGPathElement>('.home-hero-morph__animated');
      if (!path) return;
      const from = seq[idx]!;
      const to = seq[(idx + 1) % seq.length]!;
      const go = new AbortController();
      controllers.push(go);
      inFlight.add(go);
      await animateMaterialShapeMorph({
        from,
        to,
        duration: layer.morphMs,
        signal: go.signal,
        onFrame: (d) => path.setAttribute('d', d),
      });
      inFlight.delete(go);
      controllers.splice(controllers.indexOf(go), 1);
      if (cancelled) return;
      /* Parked (home hidden): wait, then redo this morph — not the next one. */
      if (go.signal.aborted) continue;
      idx = (idx + 1) % seq.length;
      el.dataset.shape = to;
      await wait(HOLD_MS);
    }
  };

  HERO_SHAPE_LAYERS.forEach((layer, i) => {
    const el = host.querySelector<HTMLElement>(`[data-layer="${layer.id}"]`);
    if (el) void runLayer(el, layer, 80 + i * 180);
  });

  return () => {
    cancelled = true;
    for (const id of timers) window.clearTimeout(id);
    for (const c of controllers) c.abort();
  };
}

/** Mount morphing shape cluster into `#home-hero-morph` (idempotent). */
export function mountHomeHeroMorph(): void {
  const host = document.getElementById('home-hero-morph');
  if (!host) return;

  stopMorph?.();
  host.replaceChildren(...HERO_SHAPE_LAYERS.map(layerEl));
  stopMorph = wireMorph(host);
}
