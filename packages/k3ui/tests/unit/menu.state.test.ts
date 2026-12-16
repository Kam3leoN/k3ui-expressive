import { describe, expect, it } from 'vitest';
import {
  createMenuState,
  menuCanOpen,
  reduceMenu,
} from '../../src/components/containment/menu.state.js';
import {
  createMenuItemState,
  menuItemCanActivate,
  reduceMenuItem,
} from '../../src/components/containment/menu-item.state.js';

describe('menu state (Compose DropdownMenu)', () => {
  it('opens and closes', () => {
    let s = createMenuState();
    expect(menuCanOpen(s)).toBe(true);
    s = reduceMenu(s, { type: 'open' });
    expect(s.phase).toBe('open');
    s = reduceMenu(s, { type: 'close' });
    expect(s.phase).toBe('closed');
  });

  it('blocks open when disabled', () => {
    const s = createMenuState({ disabled: true });
    expect(reduceMenu(s, { type: 'open' }).phase).toBe('closed');
  });
});


describe('menu-item state (Compose DropdownMenuItem)', () => {
  it('blocks activate for header / disabled', () => {
    expect(menuItemCanActivate({ disabled: false, header: false })).toBe(true);
    expect(menuItemCanActivate({ disabled: true, header: false })).toBe(false);
    expect(menuItemCanActivate({ disabled: false, header: true })).toBe(false);
  });

  it('opens and closes submenu', () => {
    let s = createMenuItemState({ hasSubmenu: true });
    s = reduceMenuItem(s, { type: 'open-submenu' });
    expect(s.submenuOpen).toBe(true);
    s = reduceMenuItem(s, { type: 'close-submenu' });
    expect(s.submenuOpen).toBe(false);
  });
});
