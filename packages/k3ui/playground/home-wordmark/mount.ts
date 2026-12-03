/**
 * Home hero wordmark — per-letter Flex hover (sujaysn-style), ROND locked at 0.
 * Pointer proximity sets --hover on each .home-hero-letter (smoothstep falloff).
 */

export const HOME_WORDMARK_ID = 'home-hero-title';
export const HOME_WORDMARK_HOVER_RADIUS_PX = 280;

const LINE_SEL = '.home-hero-wordmark__brand, .home-hero-wordmark__accent';

/** Hermite smoothstep — same curve as sujaysn.dev hero letters. */
export function smoothHover(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/** Split a line into grapheme-ish chars (spaces kept as their own tokens). */
export function splitWordmarkChars(text: string): string[] {
  return [...text];
}

function canHoverMorph(): boolean {
  if (typeof window === 'undefined' || typeof matchMedia !== 'function') return false;
  if (document.documentElement.hasAttribute('data-k3-reduce-motion')) return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function fillLine(line: HTMLElement, text: string): void {
  line.replaceChildren();
  const frag = document.createDocumentFragment();
  for (const ch of splitWordmarkChars(text)) {
    if (ch === ' ') {
      frag.appendChild(document.createTextNode(' '));
      continue;
    }
    const span = document.createElement('span');
    span.className = 'home-hero-letter';
    span.style.setProperty('--hover', '0');
    span.setAttribute('aria-hidden', 'true');
    span.textContent = ch;
    frag.appendChild(span);
  }
  line.appendChild(frag);
}

function resetLetterHovers(root: HTMLElement): void {
  root.style.setProperty('--px', '0');
  root.style.setProperty('--py', '0');
  root.querySelectorAll<HTMLElement>('.home-hero-letter').forEach((el) => {
    el.style.setProperty('--hover', '0');
  });
}

let wired = false;
let raf = 0;
let translate: ((key: string) => string) | null = null;

/** Rebuild letter spans from i18n keys (or current text). */
export function syncHomeWordmarkI18n(t?: (key: string) => string): void {
  if (t) translate = t;
  const root = document.getElementById(HOME_WORDMARK_ID);
  if (!root) return;

  root.querySelectorAll<HTMLElement>(LINE_SEL).forEach((line) => {
    const key = line.getAttribute('data-i18n');
    const next =
      key && translate ? translate(key) : (line.getAttribute('data-wordmark-text') ?? line.textContent ?? '');
    const prev = line.getAttribute('data-wordmark-text');
    if (prev === next && line.querySelector('.home-hero-letter')) return;
    line.setAttribute('data-wordmark-text', next);
    fillLine(line, next);
  });

  const brand =
    root.querySelector<HTMLElement>('.home-hero-wordmark__brand')?.getAttribute('data-wordmark-text') ??
    '';
  const accent =
    root.querySelector<HTMLElement>('.home-hero-wordmark__accent')?.getAttribute('data-wordmark-text') ??
    '';
  if (brand || accent) {
    root.setAttribute('aria-label', [brand, accent].filter(Boolean).join(' — '));
  }
}

function onPointerMove(e: PointerEvent): void {
  if (!canHoverMorph()) return;
  const root = document.getElementById(HOME_WORDMARK_ID);
  if (!root) return;
  const { clientX, clientY } = e;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    const box = root.getBoundingClientRect();
    if (box.width > 0) {
      root.style.setProperty('--px', ((clientX - box.left) / box.width * 2 - 1).toFixed(3));
    }
    if (box.height > 0) {
      root.style.setProperty('--py', ((clientY - box.top) / box.height * 2 - 1).toFixed(3));
    }
    root.querySelectorAll<HTMLElement>('.home-hero-letter').forEach((letter) => {
      const r = letter.getBoundingClientRect();
      const dist = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
      const raw = Math.max(0, 1 - dist / HOME_WORDMARK_HOVER_RADIUS_PX);
      letter.style.setProperty('--hover', smoothHover(raw).toFixed(3));
    });
  });
}

function onPointerLeave(): void {
  cancelAnimationFrame(raf);
  const root = document.getElementById(HOME_WORDMARK_ID);
  if (root) resetLetterHovers(root);
}

/** Mount letter split + proximity hover (idempotent). */
export function mountHomeWordmark(t?: (key: string) => string): void {
  if (t) translate = t;
  const root = document.getElementById(HOME_WORDMARK_ID);
  if (!root) return;

  syncHomeWordmarkI18n(translate ?? undefined);

  if (wired) return;
  wired = true;

  const banner =
    root.closest<HTMLElement>('.home-hero-banner') ?? root;
  banner.addEventListener('pointermove', onPointerMove, { passive: true });
  banner.addEventListener('pointerleave', onPointerLeave);
}
