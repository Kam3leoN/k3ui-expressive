import { describe, expect, it } from 'vitest';
import {
  createDatePickerState,
  datePickerCanOpen,
  reduceDatePicker,
} from '../../src/components/pickers/date-picker.state.js';
import {
  createDatePickerToggleState,
  datePickerToggleCanActivate,
  reduceDatePickerToggle,
} from '../../src/components/pickers/date-picker-toggle.state.js';

describe('date-picker state (Compose DatePicker / DisplayMode)', () => {
  it('open / close / display mode', () => {
    let s = createDatePickerState();
    expect(datePickerCanOpen(s)).toBe(true);
    s = reduceDatePicker(s, { type: 'open' });
    expect(s.phase).toBe('open');
    s = reduceDatePicker(s, { type: 'set-display-mode', mode: 'input' });
    expect(s.displayMode).toBe('input');
    s = reduceDatePicker(s, { type: 'close' });
    expect(s.phase).toBe('closed');
  });

  it('disabled blocks open', () => {
    const s = createDatePickerState({ disabled: true });
    expect(reduceDatePicker(s, { type: 'open' }).phase).toBe('closed');
  });
});

describe('date-picker-toggle state', () => {
  it('activate requires forId', () => {
    expect(datePickerToggleCanActivate({ forId: '', disabled: false })).toBe(
      false,
    );
    expect(
      datePickerToggleCanActivate({ forId: 'dp', disabled: false }),
    ).toBe(true);
    const s = createDatePickerToggleState({ forId: 'dp' });
    expect(reduceDatePickerToggle(s, { type: 'activate' })).toBe(s);
  });
});
