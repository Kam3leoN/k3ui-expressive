import { describe, expect, it } from 'vitest';
import {
  createNavigationDrawerState,
  navigationDrawerCanDismiss,
  navigationDrawerIsOpen,
  reduceNavigationDrawer,
} from '../../src/components/navigation/navigation-drawer.state.js';

describe('navigation-drawer state (Compose DrawerState)', () => {
  it('request-open / open-complete', () => {
    let s = createNavigationDrawerState();
    s = reduceNavigationDrawer(s, { type: 'request-open' });
    expect(s.target).toBe('open');
    expect(navigationDrawerIsOpen(s)).toBe(false);
    s = reduceNavigationDrawer(s, { type: 'open-complete' });
    expect(navigationDrawerIsOpen(s)).toBe(true);
  });

  it('blocks dismiss when modal and not dismissible; API close still works', () => {
    const s = createNavigationDrawerState({
      value: 'open',
      target: 'open',
      variant: 'modal',
      dismissible: false,
    });
    expect(reduceNavigationDrawer(s, { type: 'dismiss' })).toBe(s);
    expect(navigationDrawerCanDismiss(s)).toBe(false);
    expect(reduceNavigationDrawer(s, { type: 'request-close' }).target).toBe(
      'closed',
    );
  });

  it('selects active destination value', () => {
    const s = createNavigationDrawerState({ activeValue: 'home' });
    expect(
      reduceNavigationDrawer(s, { type: 'select', value: 'library' }).activeValue,
    ).toBe('library');
  });
});
