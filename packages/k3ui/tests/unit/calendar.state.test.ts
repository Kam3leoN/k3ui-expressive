import { describe, expect, it } from 'vitest';
import {
  createCalendarState,
  normalizeDisplayed,
  parseCalendarIso,
  reduceCalendar,
} from '../../src/components/pickers/calendar.state.js';

describe('calendar state (Compose DatePickerState)', () => {
  it('parses ISO and normalizes month overflow', () => {
    expect(parseCalendarIso('2026-03-15')).toEqual({ y: 2026, m: 3, d: 15 });
    expect(normalizeDisplayed(2026, 13)).toEqual({ year: 2027, month: 1 });
  });

  it('select-day sets value in single mode', () => {
    const s = createCalendarState({ range: false });
    const next = reduceCalendar(s, { type: 'select-day', iso: '2026-06-01' });
    expect(next.value).toBe('2026-06-01');
    expect(next.displayedMonth).toBe(6);
  });

  it('range auto fills start then end', () => {
    let s = createCalendarState({ range: true });
    s = reduceCalendar(s, { type: 'select-day', iso: '2026-01-10' });
    expect(s.rangeStart).toBe('2026-01-10');
    s = reduceCalendar(s, { type: 'select-day', iso: '2026-01-05' });
    expect(s.rangeStart).toBe('2026-01-05');
    expect(s.rangeEnd).toBe('2026-01-10');
  });

  it('shift-month updates displayed', () => {
    const s = createCalendarState({ displayedYear: 2026, displayedMonth: 1 });
    const next = reduceCalendar(s, { type: 'shift-month', delta: -1 });
    expect(next.displayedYear).toBe(2025);
    expect(next.displayedMonth).toBe(12);
  });
});
