import { describe, expect, it } from 'vitest';
import {
  createNavItemState,
  reduceNavItem,
} from '../../src/components/navigation/nav-item.state.js';

describe('nav-item state (Compose NavigationItem)', () => {
  it('press and set-active / menu-open', () => {
    let s = createNavItemState();
    s = reduceNavItem(s, { type: 'press-start' });
    expect(s.phase).toBe('pressed');
    s = reduceNavItem(s, { type: 'set-active', active: true });
    expect(s.active).toBe(true);
    s = reduceNavItem(s, { type: 'set-menu-open', menuOpen: true });
    expect(s.menuOpen).toBe(true);
  });

  it('ignores press when disabled', () => {
    const s = createNavItemState({ disabled: true });
    expect(reduceNavItem(s, { type: 'press-start' })).toBe(s);
  });
});
