import { describe, expect, it } from 'vitest';
import {
  createTopAppBarState,
  reduceTopAppBar,
  topAppBarCollapsedFraction,
  topAppBarIsScrolledUnder,
} from '../../src/components/navigation/top-app-bar.state.js';

describe('top-app-bar state (Compose TopAppBarState)', () => {
  it('exit-until-collapsed tracks scroll delta', () => {
    let s = createTopAppBarState(64, { behavior: 'exit-until-collapsed' });
    s = reduceTopAppBar(s, { type: 'scroll', scrollTop: 40, delta: -40 });
    expect(s.scroll.heightOffset).toBeLessThan(0);
    expect(topAppBarCollapsedFraction(s)).toBeGreaterThan(0);
  });

  it('pinned keeps heightOffset at 0 unless pinnedCollapse', () => {
    let s = createTopAppBarState(64, { behavior: 'pinned' });
    s = reduceTopAppBar(s, { type: 'scroll', scrollTop: 80, delta: -80 });
    expect(s.scroll.heightOffset).toBe(0);
    expect(topAppBarIsScrolledUnder(s)).toBe(true);
  });

  it('settle snaps half-collapsed bar', () => {
    let s = createTopAppBarState(100, { behavior: 'exit-until-collapsed' });
    s = reduceTopAppBar(s, {
      type: 'reconfigure',
      scroll: {
        heightOffsetLimit: -100,
        heightOffset: -60,
        contentOffset: -60,
        atStart: false,
      },
    });
    s = reduceTopAppBar(s, { type: 'settle' });
    expect(s.scroll.heightOffset).toBe(-100);
  });

  it('resize-height updates limit', () => {
    const s = createTopAppBarState(64);
    const next = reduceTopAppBar(s, { type: 'resize-height', heightPx: 128 });
    expect(next.scroll.heightOffsetLimit).toBe(-128);
  });
});
