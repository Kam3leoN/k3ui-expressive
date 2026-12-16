import { describe, expect, it } from 'vitest';
import {
  createNavRailState,
  navRailIsExpanded,
  reduceNavRail,
} from '../../src/components/navigation/nav-rail.state.js';

describe('nav-rail state (Compose WideNavigationRailValue)', () => {
  it('expands and collapses when collapsible', () => {
    let s = createNavRailState({ collapsible: true, width: 'collapsed' });
    s = reduceNavRail(s, { type: 'expand' });
    expect(navRailIsExpanded(s)).toBe(true);
    expect(s.animating).toBe(true);
    s = reduceNavRail(s, { type: 'animation-complete' });
    expect(s.animating).toBe(false);
    s = reduceNavRail(s, { type: 'collapse' });
    expect(s.width).toBe('collapsed');
  });

  it('toggle flips width; ignores when not collapsible', () => {
    const locked = createNavRailState({ collapsible: false });
    expect(reduceNavRail(locked, { type: 'toggle' })).toBe(locked);
    const s = createNavRailState({ collapsible: true, width: 'collapsed' });
    expect(reduceNavRail(s, { type: 'toggle' }).width).toBe('expanded');
  });

  it('selects destination', () => {
    const s = createNavRailState({ count: 5, active: 0 });
    expect(reduceNavRail(s, { type: 'select', index: 3 }).active).toBe(3);
  });
});
