import { describe, expect, it } from 'vitest';
import {
  clampTabIndex,
  createTabsState,
  reduceTabs,
} from '../../src/components/navigation/tabs.state.js';

describe('tabs state (Compose TabRow / selectedTabIndex)', () => {
  it('clamps index into range', () => {
    expect(clampTabIndex(-1, 3)).toBe(0);
    expect(clampTabIndex(99, 3)).toBe(2);
    expect(clampTabIndex(1, 0)).toBe(0);
  });

  it('selects a new index', () => {
    const s = createTabsState({ count: 4, index: 0 });
    expect(reduceTabs(s, { type: 'select', index: 2 }).index).toBe(2);
  });

  it('ignores select when disabled or same index', () => {
    const s = createTabsState({ count: 3, index: 1, disabled: true });
    expect(reduceTabs(s, { type: 'select', index: 2 })).toBe(s);
    const on = createTabsState({ count: 3, index: 1 });
    expect(reduceTabs(on, { type: 'select', index: 1 })).toBe(on);
  });

  it('steps with wrap and jumps to edges', () => {
    const s = createTabsState({ count: 3, index: 0 });
    expect(reduceTabs(s, { type: 'step', delta: -1 }).index).toBe(2);
    expect(reduceTabs(s, { type: 'edge', to: 'end' }).index).toBe(2);
    expect(
      reduceTabs(createTabsState({ count: 3, index: 2 }), {
        type: 'edge',
        to: 'start',
      }).index,
    ).toBe(0);
  });

  it('reconfigure clamps index when count shrinks', () => {
    const s = createTabsState({ count: 4, index: 3 });
    expect(reduceTabs(s, { type: 'reconfigure', count: 2 }).index).toBe(1);
  });
});
