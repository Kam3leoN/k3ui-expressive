/**
 * Scroll wheel pure state — index, drag offset, snap / fling.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ScrollField.kt (SnapPosition.Center)
 * @see https://m3.material.io/components/time-pickers/overview
 * Deviations: web pointer velocity in px/ms; reduced-motion jumps (no spring).
 */

import { ScrollWheelSpecs } from './scroll-wheel.specs.js';

/** Visual / interaction phase. */
export type ScrollWheelPhase = 'idle' | 'dragging' | 'settling';

/** Immutable model — no DOM. */
export interface ScrollWheelState {
  readonly index: number;
  readonly count: number;
  readonly loop: boolean;
  /** Fractional item offset during drag (selected at 0). */
  readonly dragOffset: number;
  readonly phase: ScrollWheelPhase;
}

export type ScrollWheelEvent =
  | { readonly type: 'set-index'; readonly index: number }
  | { readonly type: 'step'; readonly delta: -1 | 1 }
  | { readonly type: 'drag'; readonly offsetItems: number }
  | { readonly type: 'release'; readonly velocityItemsPerMs: number }
  | { readonly type: 'settle' }
  | { readonly type: 'reconfigure'; readonly count: number; readonly loop: boolean };

/**
 * Wraps or clamps an index into `[0, count)`.
 */
export function normalizeScrollIndex(
  index: number,
  count: number,
  loop: boolean,
): number {
  if (count <= 0) return 0;
  if (loop) {
    const m = ((index % count) + count) % count;
    return m;
  }
  return Math.min(count - 1, Math.max(0, index));
}

/**
 * Snap a fractional drag offset to an integer step delta.
 * Positive offset = finger moved down = content moves down = previous items.
 */
export function snapOffsetToDelta(offsetItems: number): number {
  return Math.round(offsetItems);
}

/**
 * Create the initial idle state.
 */
export function createScrollWheelState(
  index: number,
  count: number,
  loop: boolean = ScrollWheelSpecs.defaultLoop,
): ScrollWheelState {
  return {
    index: normalizeScrollIndex(index, count, loop),
    count: Math.max(0, count),
    loop,
    dragOffset: 0,
    phase: 'idle',
  };
}

/**
 * Pure transition for the scroll wheel.
 */
export function reduceScrollWheel(
  s: ScrollWheelState,
  e: ScrollWheelEvent,
): ScrollWheelState {
  switch (e.type) {
    case 'reconfigure': {
      const count = Math.max(0, e.count);
      return {
        ...s,
        count,
        loop: e.loop,
        index: normalizeScrollIndex(s.index, count, e.loop),
        dragOffset: 0,
        phase: 'idle',
      };
    }
    case 'set-index':
      return {
        ...s,
        index: normalizeScrollIndex(e.index, s.count, s.loop),
        dragOffset: 0,
        phase: 'idle',
      };
    case 'step':
      return {
        ...s,
        index: normalizeScrollIndex(s.index + e.delta, s.count, s.loop),
        dragOffset: 0,
        phase: 'idle',
      };
    case 'drag':
      return { ...s, dragOffset: e.offsetItems, phase: 'dragging' };
    case 'release': {
      /* One item per gesture — snap, then optional nudge-fling only when still
         centred (avoids skipping digits on a medium flick). */
      let delta = snapOffsetToDelta(s.dragOffset);
      const flingThreshold =
        ScrollWheelSpecs.flingVelocityPxPerMs / ScrollWheelSpecs.itemHeightPx;
      if (
        delta === 0 &&
        Math.abs(e.velocityItemsPerMs) >= flingThreshold
      ) {
        delta = e.velocityItemsPerMs > 0 ? 1 : -1;
      }
      if (delta > 1) delta = 1;
      if (delta < -1) delta = -1;
      // Finger down → positive dy → show earlier items → index decreases
      const next = normalizeScrollIndex(s.index - delta, s.count, s.loop);
      return {
        ...s,
        index: next,
        dragOffset: 0,
        phase: 'settling',
      };
    }
    case 'settle':
      return { ...s, phase: 'idle', dragOffset: 0 };
    default: {
      const never: never = e;
      return never;
    }
  }
}

/**
 * Relative offsets to paint (centred at 0). Includes overscan.
 */
export function visibleScrollOffsets(
  pages: number = ScrollWheelSpecs.pages,
  overscan: number = ScrollWheelSpecs.overscan,
): number[] {
  const half = Math.floor(pages / 2) + overscan;
  const out: number[] = [];
  for (let o = -half; o <= half; o++) out.push(o);
  return out;
}

/**
 * Map a visible offset + drag fraction to an item index, or null when out of
 * range and not looping.
 */
export function itemIndexAtOffset(
  selected: number,
  offset: number,
  count: number,
  loop: boolean,
): number | null {
  if (count <= 0) return null;
  const raw = selected + offset;
  if (loop) return normalizeScrollIndex(raw, count, true);
  if (raw < 0 || raw >= count) return null;
  return raw;
}

