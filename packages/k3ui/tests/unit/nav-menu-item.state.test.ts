import { describe, expect, it } from 'vitest';
import {
  createNavMenuItemState,
  navMenuItemIsInteractive,
  reduceNavMenuItem,
} from '../../src/components/navigation/nav-menu-item.state.js';

describe('nav-menu-item state (Compose NavigationDrawerItem)', () => {
  it('press start/end', () => {
    let s = createNavMenuItemState();
    s = reduceNavMenuItem(s, { type: 'press-start' });
    expect(s.phase).toBe('pressed');
    s = reduceNavMenuItem(s, { type: 'press-end' });
    expect(s.phase).toBe('idle');
  });

  it('select marks selected; expand toggles branch', () => {
    expect(
      reduceNavMenuItem(createNavMenuItemState(), { type: 'select' }).selected,
    ).toBe(true);
    const branch = createNavMenuItemState({ expandable: true });
    expect(
      reduceNavMenuItem(branch, { type: 'toggle-expand' }).opened,
    ).toBe(true);
  });

  it('disabled is not interactive', () => {
    const s = createNavMenuItemState({ disabled: true, expandable: true });
    expect(navMenuItemIsInteractive(s)).toBe(false);
    expect(reduceNavMenuItem(s, { type: 'press-start' })).toBe(s);
    expect(reduceNavMenuItem(s, { type: 'expand' })).toBe(s);
  });
});
