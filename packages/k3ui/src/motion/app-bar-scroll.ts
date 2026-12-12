/*
 * Copyright 2021 The Android Open Source Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Ported for k3ui from Compose Material3 AppBar.kt @ 19991f2c and
 * kyra-labs/m3exp-web m3e-motion `app-bar-scroll.ts` (COMPONENT_SPEC §11 /
 * https://m3epg.kyralabs.dev/components/top-app-bar/).
 *
 * TopAppBarState, pinned / enter-always / exit-until-collapsed scroll
 * behaviors, settleAppBar, and two-rows collapsed-fraction interpolation.
 */

import { cubicBezier } from './cubic-bezier.js';

/** How the bar reacts to its scroll container (TopAppBarDefaults.*ScrollBehavior). */
export type AppBarScrollBehavior = 'pinned' | 'enter-always' | 'exit-until-collapsed';

export interface AppBarScrollState {
  /** Most negative height offset: minus the bar's full (collapsible) height. */
  readonly heightOffsetLimit: number;
  /** Current height offset, between heightOffsetLimit and 0. */
  readonly heightOffset: number;
  /** Content scrolled under the bar (minus the scroll position). */
  readonly contentOffset: number;
  /** Whether the scrolling content is at its start (scroll position 0). */
  readonly atStart: boolean;
}

/** A fully expanded bar of `height` px over unscrolled content. */
export function appBarScrollState(height: number): AppBarScrollState {
  return { heightOffsetLimit: -height, heightOffset: 0, contentOffset: 0, atStart: true };
}

/** TopAppBarState.heightOffset setter: coerced between heightOffsetLimit and 0. */
export function withHeightOffset(
  state: AppBarScrollState,
  offset: number,
): AppBarScrollState {
  return { ...state, heightOffset: Math.min(Math.max(offset, state.heightOffsetLimit), 0) };
}

/** A new bar height (onSizeChanged → adjustHeightOffsetLimit). */
export function withHeight(state: AppBarScrollState, height: number): AppBarScrollState {
  return withHeightOffset({ ...state, heightOffsetLimit: -height }, state.heightOffset);
}

/** 0 = fully expanded, 1 = fully collapsed (TopAppBarState.collapsedFraction). */
export function collapsedFraction(state: AppBarScrollState): number {
  return state.heightOffsetLimit !== 0 ? state.heightOffset / state.heightOffsetLimit + 0 : 0;
}

/** Share of the visible bar overlapping scrolled content. */
export function overlappedFraction(state: AppBarScrollState): number {
  if (!state.atStart && state.contentOffset === 0) return 1;
  if (state.heightOffsetLimit === 0) return 0;
  const limit = state.heightOffsetLimit;
  const clamped = Math.min(Math.max(limit + Math.abs(state.contentOffset), limit), 0);
  return 1 - clamped / limit;
}

/** Single-row scrolled color once `overlappedFraction > 0.01`. */
export function isScrolledUnder(state: AppBarScrollState): boolean {
  return overlappedFraction(state) > 0.01;
}

/**
 * Applies a scroll position change. `delta` is previousTop − newTop
 * (positive when content is pulled down, like Compose `available.y`).
 *
 * `pinnedCollapse` — opt-in: treat pinned like exit-until-collapsed (the
 * component no longer uses it — Compose PinnedScrollBehavior keeps
 * heightOffset at 0, so a pinned flexible bar stays expanded).
 */
export function scrollAppBar(
  state: AppBarScrollState,
  behavior: AppBarScrollBehavior,
  scrollTop: number,
  delta: number,
  opts?: { pinnedCollapse?: boolean },
): AppBarScrollState {
  const next: AppBarScrollState = {
    ...state,
    contentOffset: -scrollTop,
    atStart: scrollTop <= 0,
  };
  if (behavior === 'pinned') {
    if (!opts?.pinnedCollapse) return next;
    /* Same height math as exit-until-collapsed — bar stays sticky via CSS. */
    behavior = 'exit-until-collapsed';
  }
  if (behavior === 'enter-always' || delta < 0) {
    return withHeightOffset(next, state.heightOffset + delta);
  }
  const below = (top: number) => Math.max(0, -state.heightOffset - top);
  return withHeightOffset(
    next,
    state.heightOffset + below(scrollTop) - below(scrollTop + delta),
  );
}

/**
 * Where a partially collapsed bar snaps when scrolling stops (settleAppBar):
 * expanded below half, collapsed from half, or null when already settled.
 */
export function settleTarget(state: AppBarScrollState): number | null {
  const fraction = collapsedFraction(state);
  if (fraction < 0.01 || fraction === 1) return null;
  if (!(state.heightOffset < 0 && state.heightOffset > state.heightOffsetLimit)) return null;
  return fraction < 0.5 ? 0 : state.heightOffsetLimit;
}

/** TopTitleAlphaEasing (AppBar.kt): CubicBezierEasing(.8f, 0f, .8f, .15f). */
export const TOP_TITLE_ALPHA_EASING = [0.8, 0, 0.8, 0.15] as const;
/** FastOutLinearInEasing: CubicBezierEasing(0.4f, 0.0f, 1.0f, 1.0f). */
export const FAST_OUT_LINEAR_IN_EASING = [0.4, 0, 1, 1] as const;

const topTitleAlpha = /* @__PURE__ */ (() => cubicBezier(...TOP_TITLE_ALPHA_EASING))();
const fastOutLinearIn = /* @__PURE__ */ (() => cubicBezier(...FAST_OUT_LINEAR_IN_EASING))();

/** What a two-rows bar draws at a collapsed fraction. */
export interface TwoRowsFrame {
  readonly collapsedTitleAlpha: number;
  readonly expandedTitleAlpha: number;
  readonly containerColorFraction: number;
  readonly collapsedTitleHidden: boolean;
}

/** TwoRowsTopAppBar: color + title alphas + semantics from collapsed fraction. */
export function twoRowsFrame(fraction: number): TwoRowsFrame {
  return {
    collapsedTitleAlpha: topTitleAlpha(fraction),
    expandedTitleAlpha: 1 - fraction,
    containerColorFraction: fastOutLinearIn(fraction),
    collapsedTitleHidden: fraction < 0.5,
  };
}
