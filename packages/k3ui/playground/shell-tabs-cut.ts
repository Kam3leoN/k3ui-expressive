/**
 * Stuck doc tabs — cut the scrollport instead of covering it.
 *
 * Once the pill tabs of the visible doc page are stuck under the app bar,
 * whatever scrolls above the pill's middle disappears: `.shell-scroll` gets a
 * CSS mask (playground.css § Stuck tabs cut). Nothing is painted over the
 * page, so the backdrop behind the scrollport — flat surface, mesh, pattern,
 * image — stays whole instead of being cut by an extended bar.
 *
 * The mask keeps:
 *  - everything below the cut line (the pill's middle),
 *  - a pill-shaped hole for the stuck tabs (they live inside the scrollport),
 *  - the scrollbar gutters.
 *
 * With a transparent shell app bar (`#shell-appbar[transparent]`) the cut also
 * applies before the tabs stick, and on pages without tabs: content never
 * scrolls visibly under the bar.
 *
 * Geometry is measured in CSS px, physical (left / top), relative to the
 * scrollport border box, and published as custom properties on it.
 */

/** Physical rectangle in CSS px (the `DOMRect` fields this module reads). */
export interface CutRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** Hole kept for the stuck pill, relative to the scrollport border box. */
export interface CutPill {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

/** Mask geometry. Content above `cut` is masked, except the pill and gutters. */
export interface TabsCut {
  /** Cut line, from the scrollport top. */
  readonly cut: number;
  /** Stuck pill hole, or `null` when only the app bar band is cut. */
  readonly pill: CutPill | null;
  /** Physical scrollbar gutter widths — never masked. */
  readonly gutterLeft: number;
  readonly gutterRight: number;
}

/** Inputs for {@link computeTabsCut}; rects in viewport px. */
export interface TabsCutInput {
  readonly scroll: CutRect;
  /** Visible stuck pill, or `null`. */
  readonly pill: CutRect | null;
  /** Pill corner radius (px); clamped to half its height and width. */
  readonly pillRadius: number;
  /** Transparent shell app bar, or `null` (opaque bars hide content already). */
  readonly appBar: CutRect | null;
  readonly gutterLeft: number;
  readonly gutterRight: number;
}

/** `data-tabs-cut` value: band only, or band + pill hole. */
export type TabsCutMode = 'band' | 'pill';

/** Live wiring returned by {@link wireShellTabsCut}. */
export interface TabsCutHandle {
  /** Re-measure now, then on the next frames while the geometry still moves. */
  readonly sync: () => void;
  /** Stop observing and remove the mask. */
  readonly disconnect: () => void;
}

/** Attribute on `.shell-scroll` that turns the mask on (see playground.css). */
export const TABS_CUT_ATTR = 'data-tabs-cut';

/** Custom properties written on `.shell-scroll` (px). */
export const TABS_CUT_VARS = [
  '--doc-cut-y',
  '--doc-cut-pill-x',
  '--doc-cut-pill-y',
  '--doc-cut-pill-w',
  '--doc-cut-pill-h',
  '--doc-cut-pill-r',
  '--doc-cut-gutter-l',
  '--doc-cut-gutter-r',
] as const;

/** Frames with unchanged geometry before the measure loop stops. */
const SETTLED_FRAMES = 3;
/** Hard stop for one measure loop (~1.5 s at 60 Hz; the stuck spring is 500 ms). */
const MAX_FRAMES = 90;

/** Rounds to 1/100 px so equal layouts give equal strings. */
function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Pure geometry: where the scrollport is cut and which pill hole it keeps.
 *
 * @param input - Scrollport, stuck pill and transparent app bar rects.
 * @returns The mask geometry, or `null` when nothing must be masked.
 */
export function computeTabsCut(input: TabsCutInput): TabsCut | null {
  const { scroll, pill, appBar } = input;
  const barCut = appBar ? appBar.top + appBar.height - scroll.top : 0;
  const pillCut = pill ? pill.top + pill.height / 2 - scroll.top : 0;
  const cut = Math.max(barCut, pillCut);
  if (!(cut > 0)) return null;
  const radius = pill
    ? Math.max(0, Math.min(input.pillRadius, pill.height / 2, pill.width / 2))
    : 0;
  return {
    cut: round(cut),
    pill: pill
      ? {
          x: round(pill.left - scroll.left),
          y: round(pill.top - scroll.top),
          width: round(pill.width),
          height: round(pill.height),
          radius: round(radius),
        }
      : null,
    gutterLeft: round(Math.max(0, input.gutterLeft)),
    gutterRight: round(Math.max(0, input.gutterRight)),
  };
}

/**
 * Physical scrollbar gutters of a scroll container (0 for overlay scrollbars).
 * A start-side gutter (RTL in Chromium / Firefox) shows up in `clientLeft`.
 *
 * @param el - The scroll container.
 * @returns Gutter widths in px.
 */
export function scrollbarGutters(el: HTMLElement): { left: number; right: number } {
  const cs = getComputedStyle(el);
  const borderLeft = parseFloat(cs.borderLeftWidth) || 0;
  const borderRight = parseFloat(cs.borderRightWidth) || 0;
  const total = Math.max(0, el.offsetWidth - el.clientWidth - borderLeft - borderRight);
  if (total === 0) return { left: 0, right: 0 };
  const left = Math.max(0, Math.min(total, el.clientLeft - borderLeft));
  return { left, right: total - left };
}

/** True when the element has a laid-out box (hidden pages give 0 × 0). */
function isRendered(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

/**
 * The pill tabs of the shown page while they are stuck.
 *
 * @param scroll - The docs scrollport.
 * @returns `k3-tabs.doc-page-tabs` of a visible `[data-stuck]` sticky host, or `null`.
 */
export function findStuckPill(scroll: ParentNode): HTMLElement | null {
  for (const host of scroll.querySelectorAll<HTMLElement>('.doc-page-tabs-sticky[data-stuck]')) {
    if (host.closest('[hidden]')) continue;
    const pill = host.querySelector<HTMLElement>('k3-tabs.doc-page-tabs');
    if (pill && isRendered(pill)) return pill;
  }
  return null;
}

/**
 * Writes the geometry on the scrollport (or clears it).
 *
 * @param scroll - The docs scrollport.
 * @param cut - Geometry from {@link computeTabsCut}, or `null` to remove the mask.
 */
export function applyTabsCut(scroll: HTMLElement, cut: TabsCut | null): void {
  if (!cut) {
    scroll.removeAttribute(TABS_CUT_ATTR);
    for (const name of TABS_CUT_VARS) scroll.style.removeProperty(name);
    return;
  }
  const mode: TabsCutMode = cut.pill ? 'pill' : 'band';
  const values: Record<(typeof TABS_CUT_VARS)[number], number | null> = {
    '--doc-cut-y': cut.cut,
    '--doc-cut-pill-x': cut.pill?.x ?? null,
    '--doc-cut-pill-y': cut.pill?.y ?? null,
    '--doc-cut-pill-w': cut.pill?.width ?? null,
    '--doc-cut-pill-h': cut.pill?.height ?? null,
    '--doc-cut-pill-r': cut.pill?.radius ?? null,
    '--doc-cut-gutter-l': cut.gutterLeft,
    '--doc-cut-gutter-r': cut.gutterRight,
  };
  for (const name of TABS_CUT_VARS) {
    const v = values[name];
    if (v === null) scroll.style.removeProperty(name);
    else scroll.style.setProperty(name, `${v}px`);
  }
  scroll.setAttribute(TABS_CUT_ATTR, mode);
}

/** Corner radius in px from computed style (`40px`, `2.5rem` resolved, …). */
function cornerRadius(el: Element): number {
  return parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
}

const wired = new WeakMap<HTMLElement, TabsCutHandle>();

/**
 * Masks the docs scrollport above the stuck pill tabs (and under a transparent
 * shell app bar). Idempotent per scrollport.
 *
 * @param scroll - Docs scrollport; defaults to `.shell-scroll`.
 * @param appBar - Shell app bar; defaults to `#shell-appbar`.
 * @returns A handle, or `null` when there is no scrollport.
 */
export function wireShellTabsCut(
  scroll: HTMLElement | null = document.querySelector<HTMLElement>('.shell-scroll'),
  appBar: HTMLElement | null = document.getElementById('shell-appbar'),
): TabsCutHandle | null {
  if (!scroll) return null;
  const existing = wired.get(scroll);
  if (existing) return existing;

  const raf: (cb: FrameRequestCallback) => number =
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame
      : (cb) => window.setTimeout(() => cb(performance.now()), 16);
  const cancelRaf: (id: number) => void =
    typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : window.clearTimeout;

  let lastKey = '';
  let rafId = 0;
  let frames = 0;
  let settled = 0;
  let observedPill: HTMLElement | null = null;

  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => sync()) : null;
  resize?.observe(scroll);

  /** Measures, writes when changed, and returns the geometry key. */
  const measure = (): string => {
    const pill = findStuckPill(scroll);
    if (pill !== observedPill) {
      if (observedPill) resize?.unobserve(observedPill);
      if (pill) resize?.observe(pill);
      observedPill = pill;
    }
    const bar = appBar?.hasAttribute('transparent') ? appBar : null;
    const gutters = scrollbarGutters(scroll);
    const cut = computeTabsCut({
      scroll: scroll.getBoundingClientRect(),
      pill: pill ? pill.getBoundingClientRect() : null,
      pillRadius: pill ? cornerRadius(pill) : 0,
      appBar: bar && isRendered(bar) ? bar.getBoundingClientRect() : null,
      gutterLeft: gutters.left,
      gutterRight: gutters.right,
    });
    const key = cut ? JSON.stringify(cut) : '';
    if (key !== lastKey) {
      lastKey = key;
      applyTabsCut(scroll, cut);
    }
    return key;
  };

  /* Follow the stuck spring (padding + width) frame by frame until it settles. */
  const loop = (): void => {
    rafId = 0;
    const before = lastKey;
    const key = measure();
    settled = key === before ? settled + 1 : 0;
    frames += 1;
    if (settled < SETTLED_FRAMES && frames < MAX_FRAMES) rafId = raf(loop);
  };

  function sync(): void {
    measure();
    frames = 0;
    settled = 0;
    if (!rafId) rafId = raf(loop);
  }

  const mutations = new MutationObserver(() => sync());
  mutations.observe(scroll, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-stuck', 'hidden'],
  });
  mutations.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
  if (appBar) mutations.observe(appBar, { attributes: true, attributeFilter: ['transparent'] });

  /* Tabs width / padding springs, container width — not every demo hover. */
  const onTransition = (ev: Event): void => {
    const target = ev.target;
    if (
      target instanceof Element &&
      (target.closest('.doc-page-tabs-sticky') || target.classList.contains('main'))
    ) {
      sync();
    }
  };
  /* Stuck tabs are still; re-measure only in case the page end pushes them up. */
  const onScroll = (): void => {
    if (scroll.hasAttribute(TABS_CUT_ATTR)) measure();
  };
  scroll.addEventListener('transitionrun', onTransition);
  scroll.addEventListener('scroll', onScroll, { passive: true });

  sync();

  const handle: TabsCutHandle = {
    sync,
    disconnect: () => {
      mutations.disconnect();
      resize?.disconnect();
      scroll.removeEventListener('transitionrun', onTransition);
      scroll.removeEventListener('scroll', onScroll);
      if (rafId) cancelRaf(rafId);
      rafId = 0;
      lastKey = '';
      applyTabsCut(scroll, null);
      wired.delete(scroll);
    },
  };
  wired.set(scroll, handle);
  return handle;
}
