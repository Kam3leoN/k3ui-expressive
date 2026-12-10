import { describe, expect, it } from 'vitest';
import {
  appBarScrollState,
  collapsedFraction,
  isScrolledUnder,
  scrollAppBar,
  settleTarget,
  twoRowsFrame,
  withHeightOffset,
} from '../../src/motion/app-bar-scroll.js';

describe('app-bar-scroll (Compose / m3epg)', () => {
  it('tracks pinned scrolled-under color', () => {
    let state = appBarScrollState(64);
    expect(isScrolledUnder(state)).toBe(false);
    state = scrollAppBar(state, 'pinned', 8, -8);
    expect(isScrolledUnder(state)).toBe(true);
    expect(state.heightOffset).toBe(0);
  });

  it('enter-always collapses and expands with delta', () => {
    let state = appBarScrollState(64);
    state = scrollAppBar(state, 'enter-always', 20, -20);
    expect(state.heightOffset).toBe(-20);
    expect(collapsedFraction(state)).toBeCloseTo(20 / 64, 5);
    state = scrollAppBar(state, 'enter-always', 10, 10);
    expect(state.heightOffset).toBe(-10);
  });

  it('exit-until-collapsed expands only near the top', () => {
    let state = appBarScrollState(64);
    state = scrollAppBar(state, 'exit-until-collapsed', 40, -40);
    expect(state.heightOffset).toBe(-40);
    /* Upward scroll expands by the share within the collapsed distance of the top */
    state = scrollAppBar(state, 'exit-until-collapsed', 30, 10);
    expect(state.heightOffset).toBe(-30);
    state = scrollAppBar(state, 'exit-until-collapsed', 0, 30);
    expect(state.heightOffset).toBe(0);
  });

  it('pinnedCollapse collapses like exit-until-collapsed while sticky', () => {
    let state = appBarScrollState(72);
    state = scrollAppBar(state, 'pinned', 40, -40);
    expect(state.heightOffset).toBe(0);
    state = scrollAppBar(state, 'pinned', 40, -40, { pinnedCollapse: true });
    expect(state.heightOffset).toBe(-40);
    state = scrollAppBar(state, 'pinned', 0, 40, { pinnedCollapse: true });
    expect(state.heightOffset).toBe(0);
  });

  it('settle snaps below / from half collapsed', () => {
    let state = withHeightOffset(appBarScrollState(100), -20);
    expect(settleTarget(state)).toBe(0);
    state = withHeightOffset(appBarScrollState(100), -60);
    expect(settleTarget(state)).toBe(-100);
    state = withHeightOffset(appBarScrollState(100), 0);
    expect(settleTarget(state)).toBeNull();
  });

  it('twoRowsFrame follows TopTitleAlpha + FastOutLinearIn', () => {
    const start = twoRowsFrame(0);
    expect(start.collapsedTitleAlpha).toBe(0);
    expect(start.expandedTitleAlpha).toBe(1);
    expect(start.collapsedTitleHidden).toBe(true);
    const mid = twoRowsFrame(0.5);
    expect(mid.collapsedTitleHidden).toBe(false);
    expect(mid.expandedTitleAlpha).toBe(0.5);
    const end = twoRowsFrame(1);
    expect(end.collapsedTitleAlpha).toBe(1);
    expect(end.expandedTitleAlpha).toBe(0);
    expect(end.containerColorFraction).toBe(1);
  });
});
