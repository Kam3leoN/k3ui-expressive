import { describe, expect, it } from 'vitest';
import {
  buttonGroupSelectedIndices,
  createButtonGroupState,
  reduceButtonGroup,
} from '../../src/components/actions/button-group.state.js';

describe('button-group state (Compose ButtonGroup selection)', () => {
  it('single select replaces previous', () => {
    let s = createButtonGroupState(3, {
      selection: 'single',
      selected: [true, false, false],
    });
    s = reduceButtonGroup(s, { type: 'select', index: 2 });
    expect(s.selected).toEqual([false, false, true]);
    expect(buttonGroupSelectedIndices(s)).toEqual([2]);
  });

  it('optional single clears on re-click', () => {
    let s = createButtonGroupState(2, {
      selection: 'single',
      required: false,
      selected: [false, true],
    });
    s = reduceButtonGroup(s, { type: 'select', index: 1 });
    expect(s.selected).toEqual([false, false]);
  });

  it('required single keeps selection on re-click', () => {
    const s = createButtonGroupState(2, {
      selection: 'single',
      required: true,
      selected: [true, false],
    });
    expect(reduceButtonGroup(s, { type: 'select', index: 0 }).selected).toEqual([
      true,
      false,
    ]);
  });

  it('multi toggles independently and respects required', () => {
    let s = createButtonGroupState(3, {
      selection: 'multi',
      required: true,
      selected: [true, false, false],
    });
    expect(reduceButtonGroup(s, { type: 'select', index: 0 }).selected).toEqual([
      true,
      false,
      false,
    ]);
    s = reduceButtonGroup(s, { type: 'select', index: 1 });
    expect(s.selected).toEqual([true, true, false]);
    s = reduceButtonGroup(s, { type: 'select', index: 0 });
    expect(s.selected).toEqual([false, true, false]);
  });

  it('none / disabled ignore select', () => {
    const none = createButtonGroupState(2, { selection: 'none' });
    expect(reduceButtonGroup(none, { type: 'select', index: 0 }).selected).toEqual(
      [false, false],
    );
    const disabled = createButtonGroupState(2, { disabled: true });
    expect(
      reduceButtonGroup(disabled, { type: 'select', index: 0 }).selected,
    ).toEqual([false, false]);
  });
});
