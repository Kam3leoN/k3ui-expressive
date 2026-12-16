import { describe, expect, it } from 'vitest';
import {
  createFabState,
  reduceFab,
} from '../../src/components/actions/fab.state.js';
import {
  createExtendedFabState,
  reduceExtendedFab,
} from '../../src/components/actions/extended-fab.state.js';

describe('fab state (Compose FloatingActionButton)', () => {
  it('press and visibility', () => {
    let s = createFabState();
    s = reduceFab(s, { type: 'press-start' });
    expect(s.phase).toBe('pressed');
    s = reduceFab(s, { type: 'hide' });
    expect(s.visibility).toBe('hidden');
    expect(s.phase).toBe('idle');
    expect(reduceFab(s, { type: 'press-start' }).phase).toBe('idle');
    s = reduceFab(s, { type: 'show' });
    expect(s.visibility).toBe('shown');
  });
});

describe('extended-fab state (Compose ExtendedFloatingActionButton)', () => {
  it('rail collapsed + press', () => {
    let s = createExtendedFabState();
    s = reduceExtendedFab(s, { type: 'set-rail-collapsed', collapsed: true });
    expect(s.railCollapsed).toBe(true);
    s = reduceExtendedFab(s, { type: 'press-start' });
    expect(s.phase).toBe('pressed');
    s = reduceExtendedFab(s, { type: 'hide' });
    expect(s.visibility).toBe('hidden');
    expect(reduceExtendedFab(s, { type: 'press-start' }).phase).toBe('idle');
  });
});
