import { describe, expect, it } from 'vitest';
import {
  clampTimeHour,
  clampTimeUnit,
  createTimePickerState,
  reduceTimePicker,
  timePickerCanConfirm,
} from '../../src/components/pickers/time-picker.state.js';
import {
  createTimePickerDialState,
  reduceTimePickerDial,
} from '../../src/components/pickers/time-picker-dial.state.js';
import {
  createTimePickerScrollState,
  reduceTimePickerScroll,
  snapScrollTimeUnit,
} from '../../src/components/pickers/time-picker-scroll.state.js';
import {
  createTimePickerToggleState,
  timePickerToggleCanActivate,
} from '../../src/components/pickers/time-picker-toggle.state.js';

describe('time-picker state (Compose TimePickerState)', () => {
  it('clamps hour / unit', () => {
    expect(clampTimeHour(25)).toBe(1);
    expect(clampTimeUnit(70)).toBe(59);
  });

  it('open / selection / confirm gate', () => {
    let s = createTimePickerState();
    expect(timePickerCanConfirm(s)).toBe(false);
    s = reduceTimePicker(s, { type: 'open' });
    expect(s.phase).toBe('open');
    s = reduceTimePicker(s, { type: 'set-hour', hour: 14 });
    s = reduceTimePicker(s, { type: 'set-minute', minute: 30 });
    expect(timePickerCanConfirm(s)).toBe(true);
    s = reduceTimePicker(s, { type: 'set-selection', selection: 'minute' });
    expect(s.selection).toBe('minute');
  });

  it('toggle-period in 12h only', () => {
    let s = createTimePickerState({ period: 'am', is24Hour: false });
    s = reduceTimePicker(s, { type: 'toggle-period' });
    expect(s.period).toBe('pm');
    s = reduceTimePicker(s, {
      type: 'reconfigure',
      is24Hour: true,
    });
    expect(reduceTimePicker(s, { type: 'toggle-period' }).period).toBe('pm');
  });
});

describe('time-picker-dial state', () => {
  it('drag phases and set values', () => {
    let s = createTimePickerDialState();
    s = reduceTimePickerDial(s, { type: 'drag-start' });
    expect(s.phase).toBe('dragging');
    s = reduceTimePickerDial(s, { type: 'set-hour', hour: 9 });
    expect(s.hour).toBe(9);
    s = reduceTimePickerDial(s, { type: 'drag-end' });
    expect(s.phase).toBe('idle');
  });
});

describe('time-picker-scroll state', () => {
  it('snaps minute to step', () => {
    expect(snapScrollTimeUnit(7, 5)).toBe(5);
    const s = createTimePickerScrollState({ minuteStep: 5 });
    expect(
      reduceTimePickerScroll(s, { type: 'set-minute', minute: 8 }).minute,
    ).toBe(10);
  });
});

describe('time-picker-toggle state', () => {
  it('requires forId', () => {
    expect(timePickerToggleCanActivate(createTimePickerToggleState())).toBe(
      false,
    );
    expect(
      timePickerToggleCanActivate(
        createTimePickerToggleState({ forId: 'tp' }),
      ),
    ).toBe(true);
  });
});
