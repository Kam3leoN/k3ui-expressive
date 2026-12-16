import { describe, expect, it } from 'vitest';
import {
  createNavBarState,
  reduceNavBar,
} from '../../src/components/navigation/nav-bar.state.js';

describe('nav-bar state (Compose NavigationBar)', () => {
  it('selects destination index', () => {
    const s = createNavBarState({ count: 4, active: 0 });
    expect(reduceNavBar(s, { type: 'select', index: 2 }).active).toBe(2);
  });

  it('ignores select when disabled or out of range (clamped same)', () => {
    const disabled = createNavBarState({ count: 3, active: 0, disabled: true });
    expect(reduceNavBar(disabled, { type: 'select', index: 1 })).toBe(disabled);
    const s = createNavBarState({ count: 2, active: 1 });
    expect(reduceNavBar(s, { type: 'select', index: 1 })).toBe(s);
  });

  it('reconfigure updates layout / appearance', () => {
    const s = createNavBarState({ count: 3 });
    const next = reduceNavBar(s, {
      type: 'reconfigure',
      layout: 'horizontal',
      appearance: 'xr',
    });
    expect(next.layout).toBe('horizontal');
    expect(next.appearance).toBe('xr');
  });
});
