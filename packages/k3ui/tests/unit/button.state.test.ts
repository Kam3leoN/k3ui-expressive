import { describe, expect, it } from 'vitest';
import {
  buttonCanActivate,
  buttonOwnsToggle,
  createButtonState,
  reduceButton,
} from '../../src/components/actions/button.state.js';

describe('button state (Compose Button / toggleable)', () => {
  it('owns toggle only when standalone', () => {
    expect(buttonOwnsToggle({ toggle: true, inGroup: false })).toBe(true);
    expect(buttonOwnsToggle({ toggle: true, inGroup: true })).toBe(false);
    expect(buttonOwnsToggle({ toggle: false, inGroup: false })).toBe(false);
  });

  it('blocks activate when disabled or busy', () => {
    expect(buttonCanActivate({ disabled: false, busy: false })).toBe(true);
    expect(buttonCanActivate({ disabled: true, busy: false })).toBe(false);
    expect(buttonCanActivate({ disabled: false, busy: true })).toBe(false);
  });

  it.each([
    [{ type: 'press-start' } as const, 'pressed'],
    [{ type: 'press-end' } as const, 'idle'],
  ])('%o → phase %s', (event, phase) => {
    let s = createButtonState();
    if (event.type === 'press-end') {
      s = reduceButton(s, { type: 'press-start' });
    }
    expect(reduceButton(s, event).phase).toBe(phase);
  });

  it('flips selected on activate when owns toggle', () => {
    const s = createButtonState({ toggle: true, selected: false });
    expect(reduceButton(s, { type: 'activate' }).selected).toBe(true);
  });

  it('does not toggle when in a group or not toggle mode', () => {
    expect(
      reduceButton(createButtonState({ toggle: true, inGroup: true }), {
        type: 'activate',
      }).selected,
    ).toBe(false);
    expect(
      reduceButton(createButtonState({ toggle: false }), { type: 'activate' })
        .selected,
    ).toBe(false);
  });

  it('ignores press when busy', () => {
    const s = createButtonState({ busy: true });
    expect(reduceButton(s, { type: 'press-start' }).phase).toBe('idle');
  });
});
