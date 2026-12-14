import { describe, expect, it } from 'vitest';
import {
  daysForCount,
  eventMeetsAaa,
  formatMinutes,
  hourMarks,
  layoutEvents,
  parseDaysAttr,
  parseTimeToMinutes,
  resolveDays,
  resolveEventInk,
  resolveTimeFormat,
  resolveTimeRange,
} from '../../src/components/containment/timetable.state.js';
import type { TimetableEvent } from '../../src/components/containment/timetable.specs.js';

const fitnessEvents: TimetableEvent[] = [
  {
    title: 'Fitness',
    day: 'sunday',
    start: '11:00 am',
    end: '2:00 pm',
    category: 'fitness',
  },
  {
    title: 'Pilates',
    day: 'monday',
    start: '1:00 pm',
    end: '2:00 pm',
    category: 'pilates',
  },
];

describe('timetable.state', () => {
  it('parses 12h and 24h clock strings', () => {
    expect(parseTimeToMinutes('5:00 am')).toBe(5 * 60);
    expect(parseTimeToMinutes('2:00 pm')).toBe(14 * 60);
    expect(parseTimeToMinutes('14:00')).toBe(14 * 60);
    expect(parseTimeToMinutes('12:00 am')).toBe(0);
    expect(parseTimeToMinutes('12:30 pm')).toBe(12 * 60 + 30);
  });

  it('parses day CSV and defaults by week-start', () => {
    expect(parseDaysAttr('', 'sunday')).toEqual([
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
    ]);
    expect(parseDaysAttr('', 'monday')).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
    ]);
    expect(parseDaysAttr('sunday,wednesday,monday', 'monday')).toEqual([
      'monday',
      'wednesday',
      'sunday',
    ]);
  });

  it('resolves day-count 5 (Mon–Fri) and 7 (+ weekend) by week-start', () => {
    expect(daysForCount(5, 'monday')).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
    ]);
    expect(daysForCount(5, 'sunday')).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
    ]);
    expect(daysForCount(7, 'monday')).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ]);
    expect(daysForCount(7, 'sunday')).toEqual([
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ]);
    expect(resolveDays('friday', 'monday', 7)).toEqual(daysForCount(7, 'monday'));
    expect(resolveDays('friday,monday', 'monday', 0)).toEqual(['monday', 'friday']);
  });

  it('resolves clock format from locale when auto', () => {
    expect(resolveTimeFormat('auto', 'en')).toBe('12');
    expect(resolveTimeFormat('auto', 'en-US')).toBe('12');
    expect(resolveTimeFormat('auto', 'fr')).toBe('24');
    expect(resolveTimeFormat('auto', 'fr-FR')).toBe('24');
    expect(resolveTimeFormat('12', 'fr')).toBe('12');
    expect(formatMinutes(5 * 60, '24', 'fr-FR', 'am', 'pm')).toBe('05:00');
    expect(formatMinutes(14 * 60, '12', 'en-US', 'am', 'pm').toLowerCase()).toMatch(/2:00/);
  });

  it('expands the hour axis so a 2:00 pm end is included', () => {
    const days = parseDaysAttr('sunday,monday');
    const range = resolveTimeRange(fitnessEvents, days, 5, 13, null);
    expect(range.startMin).toBe(5 * 60);
    expect(range.endMin).toBe(14 * 60);
    const marks = hourMarks(range, 1);
    expect(marks[0]).toBe(5 * 60);
    expect(marks[marks.length - 1]).toBe(14 * 60);
  });

  it('keeps event blocks inside the resolved range (no overflow)', () => {
    const days = parseDaysAttr('sunday,monday');
    const range = resolveTimeRange(fitnessEvents, days, 5, 13, null);
    const layouts = layoutEvents(fitnessEvents, days, range, [], null);
    expect(layouts).toHaveLength(2);
    for (const layout of layouts) {
      expect(layout.top).toBeGreaterThanOrEqual(0);
      expect(layout.top + layout.height).toBeLessThanOrEqual(1 + 1e-9);
      expect(layout.height).toBeGreaterThan(0);
    }
    const fitness = layouts.find((l) => l.event.title === 'Fitness')!;
    expect(fitness.endMin).toBe(14 * 60);
    expect(fitness.top + fitness.height).toBeCloseTo(1, 6);
  });

  it('filters events by category before ranging', () => {
    const days = parseDaysAttr('sunday,monday');
    const range = resolveTimeRange(fitnessEvents, days, 5, 13, 'pilates');
    expect(range.endMin).toBe(14 * 60);
    const layouts = layoutEvents(fitnessEvents, days, range, [], 'pilates');
    expect(layouts).toHaveLength(1);
    expect(layouts[0]!.event.category).toBe('pilates');
  });

  it('picks dark AAA ink on pastel fills (readable in dark mode)', () => {
    const pastels = ['#ffe082', '#c8e6c9', '#90caf9', '#f8bbd0'];
    for (const bg of pastels) {
      const ink = resolveEventInk(bg);
      expect(ink.toLowerCase()).toBe('#1c1b1f');
      expect(eventMeetsAaa(bg, ink)).toBe(true);
    }
  });
});
