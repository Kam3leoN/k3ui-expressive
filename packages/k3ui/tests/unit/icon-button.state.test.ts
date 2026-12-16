import { describe, expect, it } from 'vitest';
import {
  createIconButtonState,
  iconButtonOwnsToggle,
  reduceIconButton,
} from '../../src/components/actions/icon-button.state.js';

describe('icon-button state (Compose IconToggleButton)', () => {
  it('owns toggle only when standalone', () => {
    expect(iconButtonOwnsToggle({ toggle: true, inGroup: false })).toBe(true);
    expect(iconButtonOwnsToggle({ toggle: true, inGroup: true })).toBe(false);
  });

  it('press start / end', () => {
    let s = createIconButtonState();
    s = reduceIconButton(s, { type: 'press-start' });
    expect(s.phase).toBe('pressed');
    s = reduceIconButton(s, { type: 'press-end' });
    expect(s.phase).toBe('idle');
  });

  it('activate flips selected in toggle mode', () => {
    const s = createIconButtonState({ toggle: true });
    expect(reduceIconButton(s, { type: 'activate' }).selected).toBe(true);
  });

  it('activate is a no-op when disabled', () => {
    const s = createIconButtonState({ toggle: true, disabled: true });
    expect(reduceIconButton(s, { type: 'activate' }).selected).toBe(false);
  });
});
