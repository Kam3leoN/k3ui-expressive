import { describe, expect, it } from 'vitest';
import {
  checkboxCanToggle,
  checkboxCheckFrom,
  createCheckboxState,
  reduceCheckbox,
} from '../../src/components/inputs/checkbox.state.js';

describe('checkbox state (Compose TriStateCheckbox)', () => {
  it('maps attributes to tri-state', () => {
    expect(checkboxCheckFrom(false, false)).toBe('unchecked');
    expect(checkboxCheckFrom(true, false)).toBe('checked');
    expect(checkboxCheckFrom(false, true)).toBe('indeterminate');
    expect(checkboxCheckFrom(true, true)).toBe('indeterminate');
  });

  it('blocks toggle when disabled', () => {
    expect(checkboxCanToggle({ disabled: true })).toBe(false);
    expect(
      reduceCheckbox(createCheckboxState({ disabled: true }), { type: 'toggle' })
        .check,
    ).toBe('unchecked');
  });

  it('flips checked ↔ unchecked', () => {
    const on = reduceCheckbox(createCheckboxState(), { type: 'toggle' });
    expect(on.check).toBe('checked');
    expect(reduceCheckbox(on, { type: 'toggle' }).check).toBe('unchecked');
  });

  it('moves indeterminate → checked', () => {
    expect(
      reduceCheckbox(createCheckboxState({ check: 'indeterminate' }), {
        type: 'toggle',
      }).check,
    ).toBe('checked');
  });
});
