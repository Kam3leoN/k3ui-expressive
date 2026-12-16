import { describe, expect, it } from 'vitest';
import {
  createNavMenuState,
  navMenuCanSelect,
  reduceNavMenu,
} from '../../src/components/navigation/nav-menu.state.js';

describe('nav-menu state (Compose NavigationDrawer destinations)', () => {
  it('blocks select when disabled', () => {
    expect(navMenuCanSelect({ disabled: true })).toBe(false);
    expect(
      reduceNavMenu(createNavMenuState({ disabled: true }), {
        type: 'select',
        value: 'home',
      }).selectedValue,
    ).toBe('');
  });

  it('select updates selected and active', () => {
    let s = createNavMenuState();
    s = reduceNavMenu(s, { type: 'select', value: 'mail' });
    expect(s.selectedValue).toBe('mail');
    expect(s.activeValue).toBe('mail');
  });

  it('activate moves focus without selecting', () => {
    let s = createNavMenuState({ selectedValue: 'home' });
    s = reduceNavMenu(s, { type: 'activate', value: 'inbox' });
    expect(s.selectedValue).toBe('home');
    expect(s.activeValue).toBe('inbox');
  });
});
