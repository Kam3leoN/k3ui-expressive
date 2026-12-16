import { describe, expect, it } from 'vitest';
import {
  createChipSetState,
  reduceChipSet,
} from '../../src/components/inputs/chip-set.state.js';

describe('chip-set state (Compose FilterChip group)', () => {
  it('toggles multi selection', () => {
    let s = createChipSetState({ chipCount: 3 });
    s = reduceChipSet(s, { type: 'toggle', index: 1 });
    expect(s.selectedIndices).toEqual([1]);
    s = reduceChipSet(s, { type: 'toggle', index: 0 });
    expect(s.selectedIndices).toEqual([0, 1]);
    s = reduceChipSet(s, { type: 'toggle', index: 1 });
    expect(s.selectedIndices).toEqual([0]);
  });

  it('forces a single selected index', () => {
    let s = createChipSetState({
      selection: 'single',
      chipCount: 3,
      selectedIndices: [0],
    });
    s = reduceChipSet(s, { type: 'toggle', index: 2 });
    expect(s.selectedIndices).toEqual([2]);
  });

  it('ignores toggle when selection is none', () => {
    const s = createChipSetState({ selection: 'none', chipCount: 2 });
    expect(reduceChipSet(s, { type: 'toggle', index: 0 })).toBe(s);
  });
});
