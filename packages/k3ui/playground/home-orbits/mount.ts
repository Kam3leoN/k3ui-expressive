/**
 * Home hero solar orbits — 4 evenly spaced rings (720 · 960 · 1200 · 1440) +
 * 30 chips + quote bubbles. Stage lives in a 100vw×100vh layer outside
 * `.shell-scroll` (no overflow-x clip). Center + mid→bottom fade are CSS;
 * the layer tracks content scroll via translateY(-scrollTop).
 */
import { DOC_COMPONENTS } from '../catalog.js';
import { COMPONENT_MENU_GROUPS } from '../nav-destinations.js';
import { registry } from '../../src/registry/register.js';

/** Same local GIF as home-about — avoid cross-importing mount modules. */
const AVATAR_SRC = '/avatars/kam3leon.gif';

type RingId = 'a' | 'b' | 'c' | 'd';
type BubbleTone = 'primary' | 'secondary' | 'tertiary';

type OrbitChipItem = { kind: 'chip'; name: string; ring: RingId; angle: number };
type OrbitBubbleItem = {
  kind: 'bubble';
  ring: RingId;
  angle: number;
  quote: string;
  name: string;
  initials: string;
  /** Optional photo URL — falls back to initials. */
  src?: string;
  tone: BubbleTone;
};
type OrbitItem = OrbitChipItem | OrbitBubbleItem;

type LiveDot = {
  el: HTMLElement;
  ring: RingId;
  angle: number;
};

/** Chip radii = half of ring diameters (720 · 960 · 1200 · 1440), step 240. */
const RINGS: Record<
  RingId,
  { /** Orbit radius in CSS px */ radius: number; /** Deg per second */ speed: number }
> = {
  a: { radius: 360, speed: 8 },
  b: { radius: 480, speed: 6 },
  c: { radius: 600, speed: 4.5 },
  d: { radius: 720, speed: 3 },
};

/** 30 chips — denser on outer rings (more circumference). */
const CHIP_SLOTS: readonly RingId[] = [
  /* a · 720px — 6 */
  'a', 'a', 'a', 'a', 'a', 'a',
  /* b · 960px — 8 */
  'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b',
  /* c · 1200px — 8 */
  'c', 'c', 'c', 'c', 'c', 'c', 'c', 'c',
  /* d · 1440px — 8 (shares orbit with quote bubbles) */
  'd', 'd', 'd', 'd', 'd', 'd', 'd', 'd',
];

/** Quote bubbles — Kam3leoN only (local avatar). */
const BUBBLES: readonly Omit<OrbitBubbleItem, 'kind' | 'ring' | 'angle'>[] = [
  {
    quote: 'K3ui, I think I\'m in love.',
    name: 'Kam3leoN',
    initials: 'K3',
    src: AVATAR_SRC,
    tone: 'tertiary',
  },
  {
    quote: "We're very happy that Kam3leoN created the K3ui framework.",
    name: 'Kam3leoN',
    initials: 'K3',
    src: AVATAR_SRC,
    tone: 'secondary',
  },
  {
    quote: "After 5 minutes I have #k3ui working. It's a miracle!!!!",
    name: 'Kam3leoN',
    initials: 'K3',
    src: AVATAR_SRC,
    tone: 'primary',
  },
  {
    quote: "The most beautifully written framework I've ever had the pleasure of working with.",
    name: 'Kam3leoN',
    initials: 'K3',
    src: AVATAR_SRC,
    tone: 'tertiary',
  },
  {
    quote: 'K3ui by Kam3leoN is just perfect.',
    name: 'Kam3leoN',
    initials: 'K3',
    src: AVATAR_SRC,
    tone: 'primary',
  },
];

function prefersReducedMotion(): boolean {
  return (
    document.documentElement.hasAttribute('data-k3-reduce-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = out[i]!;
    out[i] = out[j]!;
    out[j] = a;
  }
  return out;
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

/** Component catalog titles only (Composants menu) — name alone. */
function pickComponentNames(count: number): string[] {
  const cats = new Set(COMPONENT_MENU_GROUPS.map((g) => g.category));
  const names = DOC_COMPONENTS.filter((c) => cats.has(c.category)).map((c) => c.title);
  return shuffle(names).slice(0, Math.min(count, names.length));
}

function buildOrbitItems(): OrbitItem[] {
  const chips: OrbitItem[] = pickComponentNames(CHIP_SLOTS.length).map((name, i) => {
    const ring = CHIP_SLOTS[i] ?? 'b';
    const siblings = CHIP_SLOTS.filter((r) => r === ring).length || 1;
    const indexOnRing = CHIP_SLOTS.slice(0, i + 1).filter((r) => r === ring).length - 1;
    /* Slight jitter; outermost offset so chips don’t sit on bubble slots */
    const phase = ring === 'd' ? 22 : 0;
    const angle = (360 / siblings) * indexOnRing + phase + Math.random() * 10;
    return { kind: 'chip', name, ring, angle };
  });

  const bubblePick = shuffle([...BUBBLES]).slice(0, 5);
  const bubbles: OrbitItem[] = bubblePick.map((b, i) => {
    const siblings = bubblePick.length || 1;
    const angle = (360 / siblings) * i + Math.random() * 12;
    return { kind: 'bubble', ring: 'd' as const, angle, ...b };
  });

  return [...chips, ...bubbles];
}

function chipHtml(name: string): string {
  return `<k3-chip class="home-hero-orbit-chip notranslate" translate="no" lang="zxx">${escapeHtml(name)}</k3-chip>`;
}

/** Bubble anatomy — content · arrow · author(avatar + name). */
function bubbleHtml(item: OrbitBubbleItem): string {
  const srcAttr = item.src ? ` src="${escapeAttr(item.src)}"` : '';
  return `<div class="home-hero-orbit-bubble home-hero-orbit-bubble--${item.tone}">
  <div class="home-hero-orbit-bubble__content notranslate" translate="no" lang="zxx">${escapeHtml(item.quote)}</div>
  <div class="home-hero-orbit-bubble__arrow" aria-hidden="true"></div>
  <footer class="home-hero-orbit-bubble__author">
    <k3-avatar size="sm" class="home-hero-orbit-bubble__avatar"${srcAttr}>${escapeHtml(item.initials)}</k3-avatar>
    <strong class="notranslate" translate="no" lang="zxx">${escapeHtml(item.name)}</strong>
  </footer>
</div>`;
}

function placeDot(el: HTMLElement, ring: RingId, angleDeg: number): void {
  const { radius } = RINGS[ring];
  const rad = (angleDeg * Math.PI) / 180;
  const x = Math.cos(rad) * radius;
  const y = Math.sin(rad) * radius;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
}

let raf = 0;
let stopScroll: (() => void) | null = null;
let liveDots: LiveDot[] = [];

function stopOrbitLoop(): void {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  stopScroll?.();
  stopScroll = null;
}

/** Keep the 100vh solar glued to content scroll (escapes overflow-x clip). */
function syncLayerToScroll(layer: HTMLElement): void {
  const scroll = document.querySelector('.shell-scroll');
  const y = scroll instanceof HTMLElement ? scroll.scrollTop : window.scrollY;
  layer.style.transform = `translate3d(0, ${-y}px, 0)`;
}

function bindScrollSync(layer: HTMLElement): void {
  const scroll = document.querySelector('.shell-scroll');
  const onScroll = () => syncLayerToScroll(layer);
  syncLayerToScroll(layer);
  scroll?.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  stopScroll = () => {
    scroll?.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    layer.style.removeProperty('transform');
  };
}

function startOrbitLoop(layer: HTMLElement, dots: LiveDot[]): void {
  stopOrbitLoop();

  for (const d of dots) placeDot(d.el, d.ring, d.angle);
  bindScrollSync(layer);

  if (!prefersReducedMotion()) {
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const d of dots) {
        d.angle = (d.angle + RINGS[d.ring].speed * dt) % 360;
        placeDot(d.el, d.ring, d.angle);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
}

/** Show/hide the fixed orbits layer (home only). */
export function setHomeOrbitsLayerVisible(visible: boolean): void {
  const layer = document.getElementById('home-orbits-layer');
  if (!layer) return;
  layer.hidden = !visible;
  if (!visible) {
    stopOrbitLoop();
    return;
  }
  if (liveDots.length) startOrbitLoop(layer, liveDots);
}

/**
 * Pause / resume solar spin when Animations is toggled
 * (`data-k3-reduce-motion` / prefers-reduced-motion). Scroll sync stays on.
 */
export function syncHomeOrbitsMotion(): void {
  const layer = document.getElementById('home-orbits-layer');
  if (!layer || layer.hidden || !liveDots.length) {
    if (prefersReducedMotion() && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    return;
  }
  startOrbitLoop(layer, liveDots);
}

/** Mount 4 solid tonal rings + chips + quote bubbles into `#home-orbits-layer`. */
export async function mountHomeOrbits(): Promise<void> {
  const layer = document.getElementById('home-orbits-layer');
  const anchor = document.getElementById('home-hero-orbits');
  if (!layer) return;

  stopOrbitLoop();
  await registry.registerAll(['k3-chip', 'k3-avatar']);

  /* Anchor stays empty — stage is CSS-centered in the 100vw×100vh layer */
  anchor?.replaceChildren();

  const items = buildOrbitItems();
  const stage = document.createElement('div');
  stage.className = 'home-hero-orbits__stage';
  stage.innerHTML = `
    <div class="home-hero-orbit-ring home-hero-orbit-ring--a"></div>
    <div class="home-hero-orbit-ring home-hero-orbit-ring--b"></div>
    <div class="home-hero-orbit-ring home-hero-orbit-ring--c"></div>
    <div class="home-hero-orbit-ring home-hero-orbit-ring--d"></div>
  `;

  const dots: LiveDot[] = [];
  for (const entry of items) {
    const el = document.createElement('div');
    el.className = 'home-hero-orbit-dot';
    el.dataset.ring = entry.ring;
    el.dataset.kind = entry.kind;
    el.innerHTML = entry.kind === 'bubble' ? bubbleHtml(entry) : chipHtml(entry.name);
    stage.append(el);
    dots.push({ el, ring: entry.ring, angle: entry.angle });
  }

  const banner = document.querySelector('.home-hero-banner') as HTMLElement | null;
  banner?.style.removeProperty('--home-orbit-center-y');
  const visual = banner?.querySelector<HTMLElement>('.home-hero-banner__visual');
  if (visual) visual.style.transform = '';

  layer.replaceChildren(stage);
  liveDots = dots;
  const home = document.getElementById('page-home');
  layer.hidden = !!(home?.hidden);
  if (!layer.hidden) startOrbitLoop(layer, dots);
}
