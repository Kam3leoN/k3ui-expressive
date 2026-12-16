import { describe, expect, it } from 'vitest';
import {
  createBottomAppBarState,
  reduceBottomAppBar,
} from '../../src/components/navigation/bottom-app-bar.state.js';

describe('bottom-app-bar state (Compose BottomAppBar)', () => {
  it('sets scrolled-under', () => {
    const s = createBottomAppBarState();
    expect(
      reduceBottomAppBar(s, { type: 'set-scrolled-under', scrolledUnder: true })
        .scrolledUnder,
    ).toBe(true);
  });

  it('ignores when disabled', () => {
    const s = createBottomAppBarState({ disabled: true });
    expect(
      reduceBottomAppBar(s, { type: 'set-scrolled-under', scrolledUnder: true }),
    ).toBe(s);
  });
});
