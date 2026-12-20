/**
 * Inverse reveal for shell top app bar / bottom copyright footer — scroll direction.
 *
 * - Scroll up → top bar
 * - Scroll down → bottom copyright footer
 * - Near document top → force top (natural rest)
 * - `[data-shell-fixed]` on a bar → that bar stays visible; the other still
 *   follows direction (default is reveal on both).
 *
 * Publishes `--k3-shell-top-chrome-h` / `--k3-shell-bottom-chrome-h` so fixed
 * FAB · fab-menu · dial · rail · scroll-to-top clear the revealed bar with the
 * same spatial-fast motion as the bar transform.
 */

export type ShellChromeEdge = 'top' | 'bottom';

const ATTR = 'data-shell-chrome';
/** Ignore tiny jitter from trackpads / subpixel. */
const DELTA_MIN_PX = 6;
/** Snap to top chrome when this close to scroll origin. */
const TOP_EDGE_PX = 8;

let wired = false;
let lastEdge: ShellChromeEdge = 'top';
let lastScrollTop = 0;

function appEl(): HTMLElement | null {
  return document.querySelector('.app');
}

function scrollEl(): HTMLElement | null {
  return document.querySelector('.shell-scroll');
}

function topBar(): HTMLElement | null {
  return document.getElementById('shell-appbar');
}

function bottomBar(): HTMLElement | null {
  return document.getElementById('shell-footer');
}

function isShellFixed(el: HTMLElement | null): boolean {
  return !!el?.hasAttribute('data-shell-fixed');
}

function measureBarHeight(el: HTMLElement | null, fallback = 64): number {
  if (!el) return fallback;
  const h = el.getBoundingClientRect().height;
  return h > 1 ? Math.round(h) : fallback;
}

function applyEdge(edge: ShellChromeEdge): void {
  if (edge === lastEdge && appEl()?.getAttribute(ATTR) === edge) {
    syncChromeHeights(edge);
    return;
  }
  lastEdge = edge;
  const app = appEl();
  if (app) app.setAttribute(ATTR, edge);
  syncChromeHeights(edge);
}

/**
 * FAB / STT / snackbar clearance — top when top chrome is painted, bottom when
 * the copyright bar (or a fixed bottom bar) is painted.
 */
function syncChromeHeights(edge: ShellChromeEdge): void {
  const root = document.documentElement;
  const top = topBar();
  const bottom = bottomBar();
  const showTop = edge === 'top' || isShellFixed(top);
  const showBottom = edge === 'bottom' || isShellFixed(bottom);

  root.style.setProperty(
    '--k3-shell-top-chrome-h',
    showTop ? `${measureBarHeight(top)}px` : '0px',
  );
  root.style.setProperty(
    '--k3-shell-bottom-chrome-h',
    showBottom ? `${measureBarHeight(bottom)}px` : '0px',
  );
}

function onScroll(): void {
  const sc = scrollEl();
  if (!sc) return;
  const y = sc.scrollTop;
  const dy = y - lastScrollTop;
  lastScrollTop = y;

  /* Resting at the top of the page → always top chrome. */
  if (y <= TOP_EDGE_PX) {
    applyEdge('top');
    return;
  }

  if (Math.abs(dy) < DELTA_MIN_PX) return;
  /* Scroll up → top · scroll down → bottom */
  applyEdge(dy < 0 ? 'top' : 'bottom');
}

function sync(): void {
  const sc = scrollEl();
  if (sc) lastScrollTop = sc.scrollTop;
  applyEdge(lastEdge);
}

/** Wire once after shell DOM is ready. */
export function wireShellChromeReveal(): void {
  if (wired) {
    sync();
    return;
  }
  wired = true;
  const sc = scrollEl();
  lastScrollTop = sc?.scrollTop ?? 0;
  applyEdge('top');

  sc?.addEventListener('scroll', () => onScroll(), { passive: true });
  window.addEventListener('resize', () => sync(), { passive: true });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncChromeHeights(lastEdge));
    const top = topBar();
    const bottom = bottomBar();
    if (top) ro.observe(top);
    if (bottom) ro.observe(bottom);
  }
}

/** Test / debug helper. */
export function shellChromeEdge(): ShellChromeEdge {
  return lastEdge;
}
