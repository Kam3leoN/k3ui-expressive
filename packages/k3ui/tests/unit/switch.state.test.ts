import { describe, expect, it } from 'vitest';
import {
  createSwitchState,
  reduceSwitch,
  switchCanToggle,
} from '../../src/components/inputs/switch.state.js';

describe('switch state (Compose Switch)', () => {
  it('blocks toggle when disabled', () => {
    expect(switchCanToggle({ disabled: true })).toBe(false);
    expect(
      reduceSwitch(createSwitchState({ disabled: true }), { type: 'toggle' })
        .selected,
    ).toBe(false);
  });

  it('flips selected on toggle', () => {
    const on = reduceSwitch(createSwitchState(), { type: 'toggle' });
    expect(on.selected).toBe(true);
    expect(reduceSwitch(on, { type: 'toggle' }).selected).toBe(false);
  });
});
