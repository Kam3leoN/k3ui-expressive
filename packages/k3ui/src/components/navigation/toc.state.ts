/**
 * Pure TOC state — reading progress, scroll-spy, stop motion, rail geometry.
 * No DOM.
 */

import type { MaterialShapeName } from '../../shapes/material-shapes-svg.js';
import { pickTocActiveShape, TocSpecs, type TocRailPoint } from './toc.specs.js';

/** Visual role of one rail stop. */
export interface TocStopVisual {
  readonly active: boolean;
  readonly leaving: boolean;
  readonly enter: boolean;
  readonly shape: MaterialShapeName | null;
}

/** Result of activating a new TOC entry. */
export interface TocStopTransition {
  readonly activeShape: MaterialShapeName;
  readonly leavingHref: string | null;
  readonly leavingShape: MaterialShapeName | null;
  readonly enter: boolean;
}

/**
 * Reading progress of a scrollport, 0–100.
 * @param top - Current scroll offset.
 * @param max - `scrollHeight - clientHeight` (or document equivalent).
 */
export function tocReadingProgress(top: number, max: number): number {
  if (max <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, (top / max) * 100)));
}

/**
 * Stroke dash for the circular progress ring.
 * @param progress - Percent 0–100.
 * @param radius - Ring radius in SVG units.
 */
export function tocProgressDash(
  progress: number,
  radius: number = TocSpecs.progressRadius,
): { readonly ring: number; readonly dash: number } {
  const ring = 2 * Math.PI * radius;
  return { ring, dash: (progress / 100) * ring };
}

/**
 * Last TOC href whose section top has crossed `marker`, else the first href.
 * Missing targets (`null` tops) are skipped.
 * @param hrefs - Item hrefs in document order.
 * @param tops - Section tops aligned with `hrefs`; `null` when the target is absent.
 * @param marker - Spy line (scrollport top + sticky offset).
 */
export function spyActiveHref(
  hrefs: readonly string[],
  tops: readonly (number | null)[],
  marker: number,
): string | null {
  if (hrefs.length === 0) return null;
  let current: string | null = null;
  const n = Math.min(hrefs.length, tops.length);
  for (let i = 0; i < n; i++) {
    const top = tops[i];
    const href = hrefs[i];
    if (top == null || href == null) continue;
    if (top <= marker) current = href;
  }
  return current ?? hrefs[0] ?? null;
}

/**
 * Shape + leave flags when the active href changes.
 * A first assignment (`previousHref` null) re-rolls the shape and does not leave.
 * @param previousHref - Href before the change, or null on first paint.
 * @param nextHref - Newly active href.
 * @param currentShape - Shape currently shown on the active stop.
 * @param random - Unit random source for the next shape.
 */
export function nextTocStopTransition(
  previousHref: string | null,
  nextHref: string,
  currentShape: MaterialShapeName,
  random: () => number = Math.random,
): TocStopTransition {
  const leaving = previousHref != null && previousHref !== nextHref;
  return {
    activeShape: pickTocActiveShape(currentShape, random),
    leavingHref: leaving ? previousHref : null,
    leavingShape: leaving ? currentShape : null,
    enter: leaving,
  };
}

/**
 * Role of one stop given the current active / leaving hrefs.
 * @param href - Item href.
 * @param activeHref - Currently selected href.
 * @param leavingHref - Outgoing href still animating, if any.
 * @param leavingShape - Shape kept on the outgoing stop.
 * @param activeShape - Shape on the incoming stop.
 * @param enter - True while the incoming half-turn should play.
 */
export function tocStopVisual(
  href: string,
  activeHref: string | null,
  leavingHref: string | null,
  leavingShape: MaterialShapeName | null,
  activeShape: MaterialShapeName,
  enter: boolean,
): TocStopVisual {
  const active = activeHref === href;
  const leaving = !active && leavingHref === href && leavingShape != null;
  const shape = active ? activeShape : leaving ? leavingShape : null;
  return { active, leaving, enter: active && enter, shape };
}

/**
 * How long to keep the outgoing stop, in ms.
 * @param reduced - True when the user asked for reduced motion.
 */
export function tocStopMotionMs(reduced: boolean): number {
  return reduced ? 0 : TocSpecs.motion.stopMs;
}

/**
 * Stop centers relative to the rail box.
 * @param rail - Rail bounding box (`left` / `top`).
 * @param stops - Stop boxes in the same coordinate space as `rail`.
 */
export function tocRailPoints(
  rail: { readonly left: number; readonly top: number },
  stops: readonly {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
  }[],
): TocRailPoint[] {
  return stops.map((stop) => ({
    x: stop.left - rail.left + stop.width / 2,
    y: stop.top - rail.top + stop.height / 2,
  }));
}

/**
 * SVG size for the rail path.
 * @param box - Current rail box.
 * @param pts - Stop centers.
 */
export function tocRailSize(
  box: { readonly width: number; readonly height: number },
  pts: readonly TocRailPoint[],
): { readonly width: number; readonly height: number } {
  const lastY = pts[pts.length - 1]?.y ?? 0;
  return {
    height: Math.max(box.height, lastY + TocSpecs.rail.endPad),
    width: Math.max(box.width, TocSpecs.rail.minWidth),
  };
}

/**
 * Scroll offset that brings a TOC target under the sticky chrome.
 * Hero / `data-toc-top` targets go to the page top (`0`).
 * @param isPageTop - True for real page-top heroes.
 * @param rootScrollTop - Current scrollport offset.
 * @param targetTop - Target `getBoundingClientRect().top`.
 * @param rootTop - Scrollport `getBoundingClientRect().top`.
 * @param offset - Sticky chrome clearance in px.
 */
export function tocScrollTop(
  isPageTop: boolean,
  rootScrollTop: number,
  targetTop: number,
  rootTop: number,
  offset: number,
): number {
  if (isPageTop) return 0;
  const rawTop = rootScrollTop + (targetTop - rootTop);
  return Math.max(0, rawTop - offset);
}

/**
 * True when the target is a real page-top hero, not the first mid-page entry.
 * @param target - Section element.
 */
export function isTocPageTopTarget(target: Element): boolean {
  return target.classList.contains('doc-hero') || target.hasAttribute('data-toc-top');
}
