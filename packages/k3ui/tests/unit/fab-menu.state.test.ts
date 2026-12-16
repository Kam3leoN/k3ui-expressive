import { describe, expect, it } from 'vitest';
import {
  createFabMenuState,
  fabMenuIsOpen,
  fabMenuTriggerExpanded,
  reduceFabMenu,
} from '../../src/components/actions/fab-menu.state.js';
import {
  createFabMenuItemState,
  reduceFabMenuItem,
} from '../../src/components/actions/fab-menu-item.state.js';

describe('fab-menu state (Compose FloatingActionButtonMenu)', () => {
  it('open / close phase machine', () => {
    let s = createFabMenuState();
    s = reduceFabMenu(s, { type: 'request-open' });
    expect(s.phase).toBe('opening');
    expect(fabMenuIsOpen(s.phase)).toBe(true);
    expect(fabMenuTriggerExpanded(s.phase)).toBe(true);
    s = reduceFabMenu(s, { type: 'open-complete' });
    expect(s.phase).toBe('open');
    s = reduceFabMenu(s, { type: 'request-close' });
    expect(s.phase).toBe('closing');
    s = reduceFabMenu(s, { type: 'close-complete' });
    expect(s.phase).toBe('closed');
    expect(fabMenuIsOpen(s.phase)).toBe(false);
  });

  it('disabled blocks open', () => {
    const s = createFabMenuState({ disabled: true });
    expect(reduceFabMenu(s, { type: 'request-open' }).phase).toBe('closed');
  });

  it('ignores complete events out of order', () => {
    const s = createFabMenuState();
    expect(reduceFabMenu(s, { type: 'open-complete' }).phase).toBe('closed');
    expect(reduceFabMenu(s, { type: 'close-complete' }).phase).toBe('closed');
  });
});

describe('fab-menu-item state', () => {
  it('press start / end', () => {
    let s = createFabMenuItemState();
    s = reduceFabMenuItem(s, { type: 'press-start' });
    expect(s.phase).toBe('pressed');
    s = reduceFabMenuItem(s, { type: 'press-end' });
    expect(s.phase).toBe('idle');
  });

  it('disabled ignores press', () => {
    const s = createFabMenuItemState({ disabled: true });
    expect(reduceFabMenuItem(s, { type: 'press-start' }).phase).toBe('idle');
  });
});
