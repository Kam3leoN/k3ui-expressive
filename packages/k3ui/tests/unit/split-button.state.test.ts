import { describe, expect, it } from 'vitest';
import {
  createSplitButtonState,
  reduceSplitButton,
} from '../../src/components/actions/split-button.state.js';

describe('split-button state (Compose SplitButton)', () => {
  it('opens and closes menu', () => {
    let s = createSplitButtonState();
    s = reduceSplitButton(s, { type: 'open-menu' });
    expect(s.menu).toBe('open');
    s = reduceSplitButton(s, { type: 'close-menu' });
    expect(s.menu).toBe('closed');
  });

  it('toggle menu', () => {
    let s = createSplitButtonState();
    s = reduceSplitButton(s, { type: 'toggle-menu' });
    expect(s.menu).toBe('open');
    s = reduceSplitButton(s, { type: 'toggle-menu' });
    expect(s.menu).toBe('closed');
  });

  it('trailing press always; leading only when actionable', () => {
    let s = createSplitButtonState();
    expect(
      reduceSplitButton(s, { type: 'press-start', target: 'leading' }).press,
    ).toBe('none');
    s = reduceSplitButton(s, {
      type: 'reconfigure',
      actionable: true,
    });
    s = reduceSplitButton(s, { type: 'press-start', target: 'leading' });
    expect(s.press).toBe('leading');
    s = reduceSplitButton(s, { type: 'press-end' });
    expect(s.press).toBe('none');
    s = reduceSplitButton(s, { type: 'press-start', target: 'trailing' });
    expect(s.press).toBe('trailing');
  });

  it('disabled blocks open and press', () => {
    const s = createSplitButtonState({ disabled: true, actionable: true });
    expect(reduceSplitButton(s, { type: 'open-menu' }).menu).toBe('closed');
    expect(
      reduceSplitButton(s, { type: 'press-start', target: 'trailing' }).press,
    ).toBe('none');
  });
});
