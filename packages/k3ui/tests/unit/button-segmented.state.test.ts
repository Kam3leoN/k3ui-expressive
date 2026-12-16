import { describe, expect, it } from 'vitest';
import {
  createButtonSegmentedState,
  reduceButtonSegmented,
} from '../../src/components/actions/button-segmented.state.js';

describe('button-segmented state (Compose SegmentedButton)', () => {
  it('single select replaces', () => {
    let s = createButtonSegmentedState(3, { selected: [0] });
    s = reduceButtonSegmented(s, { type: 'toggle', index: 2 });
    expect(s.selected).toEqual([2]);
  });

  it('multi toggles membership', () => {
    let s = createButtonSegmentedState(3, {
      multiSelect: true,
      selected: [0],
    });
    s = reduceButtonSegmented(s, { type: 'toggle', index: 2 });
    expect(s.selected).toEqual([0, 2]);
    s = reduceButtonSegmented(s, { type: 'toggle', index: 0 });
    expect(s.selected).toEqual([2]);
  });

  it('set clamps and respects multiSelect', () => {
    const s = createButtonSegmentedState(3, { multiSelect: false });
    expect(
      reduceButtonSegmented(s, { type: 'set', indices: [1, 2] }).selected,
    ).toEqual([1]);
  });

  it('reconfigure shrinks selection to segment count', () => {
    const s = createButtonSegmentedState(3, { selected: [0, 2] });
    const next = reduceButtonSegmented(s, {
      type: 'reconfigure',
      segmentCount: 2,
      multiSelect: false,
    });
    expect(next.selected).toEqual([0]);
  });
});
