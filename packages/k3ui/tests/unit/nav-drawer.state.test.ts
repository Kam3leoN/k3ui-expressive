import { describe, expect, it } from 'vitest';
import {
  createNavDrawerState,
  navDrawerIsOpen,
  reduceNavDrawer,
} from '../../src/components/navigation/nav-drawer.state.js';

describe('nav-drawer state (legacy alias of DrawerState)', () => {
  it('opens and closes via request + complete', () => {
    let s = createNavDrawerState({ variant: 'modal' });
    s = reduceNavDrawer(s, { type: 'request-open' });
    s = reduceNavDrawer(s, { type: 'open-complete' });
    expect(navDrawerIsOpen(s)).toBe(true);
    s = reduceNavDrawer(s, { type: 'request-close' });
    s = reduceNavDrawer(s, { type: 'close-complete' });
    expect(navDrawerIsOpen(s)).toBe(false);
  });
});
