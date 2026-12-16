import { describe, expect, it } from 'vitest';
import {
  createNavigationDrawerItemState,
  navigationDrawerItemIsInteractive,
  reduceNavigationDrawerItem,
} from '../../src/components/navigation/navigation-drawer-item.state.js';

describe('navigation-drawer-item state', () => {
  it('press start/end', () => {
    let s = createNavigationDrawerItemState();
    s = reduceNavigationDrawerItem(s, { type: 'press-start' });
    expect(s.phase).toBe('pressed');
    s = reduceNavigationDrawerItem(s, { type: 'press-end' });
    expect(s.phase).toBe('idle');
  });

  it('activate selects selectable item; toggles section expand', () => {
    const item = createNavigationDrawerItemState({ selectable: true });
    expect(reduceNavigationDrawerItem(item, { type: 'activate' }).active).toBe(
      true,
    );
    const section = createNavigationDrawerItemState({ kind: 'section' });
    expect(
      reduceNavigationDrawerItem(section, { type: 'activate' }).expanded,
    ).toBe(true);
  });

  it('divider is not interactive', () => {
    const s = createNavigationDrawerItemState({ kind: 'divider' });
    expect(navigationDrawerItemIsInteractive(s)).toBe(false);
    expect(reduceNavigationDrawerItem(s, { type: 'press-start' })).toBe(s);
  });
});
