import { describe, expect, it } from 'vitest';
import {
  createRadioState,
  radioCanSelect,
  reduceRadio,
} from '../../src/components/inputs/radio.state.js';

describe('radio state (Compose RadioButton)', () => {
  it('blocks select when disabled', () => {
    expect(radioCanSelect({ disabled: true })).toBe(false);
    expect(
      reduceRadio(createRadioState({ disabled: true }), { type: 'select' })
        .checked,
    ).toBe(false);
  });

  it('selects once and is idempotent when already checked', () => {
    const on = reduceRadio(createRadioState(), { type: 'select' });
    expect(on.checked).toBe(true);
    expect(reduceRadio(on, { type: 'select' })).toBe(on);
  });
});
