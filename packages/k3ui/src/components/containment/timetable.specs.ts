/**
 * Specs for 'k3-timetable' — weekly schedule grid (maison).
 *
 * Inspired by fitness / class timetables (e.g. MotoPress / Jannah Fitness demo).
 * Not a Compose Material 3 port — custom containment surface.
 */

/** Weekday keys (Sunday-first, ISO-independent). */
export const TIMETABLE_DAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

/** One weekday key. */
export type TimetableDay = (typeof TIMETABLE_DAYS)[number];

/** Hour step in hours (1 · 0.5 · 0.25). */
export type TimetableHourStep = 1 | 0.5 | 0.25;

/** Clock display — 'auto' follows locale (en → 12h am/pm · fr → 24h). */
export type TimetableTimeFormat = '12' | '24' | 'auto';

/** First column of the week. */
export type TimetableWeekStart = 'sunday' | 'monday';

/**
 * Preset column count — 5 = weekdays (Mon–Fri), 7 = full week (+ Sat/Sun).
 * Order follows 'week-start'.
 */
export type TimetableDayCount = 5 | 7;

/** Category filter chrome. */
export type TimetableFilter = 'tabs' | 'none';

/** Density / row sizing. */
export type TimetableDensity = 'default' | 'compact';

/** Frame chrome. */
export type TimetableVariant = 'outlined' | 'filled';

/**
 * One scheduled block.
 * Times accept "5:00 am", "05:00", "17:30".
 */
export interface TimetableEvent {
  readonly id?: string;
  readonly title: string;
  /** Weekday key or 0–6 (Sunday = 0). */
  readonly day: TimetableDay | number | string;
  readonly start: string;
  readonly end: string;
  /** Filter / color group id. */
  readonly category?: string;
  readonly instructor?: string;
  /** CSS color override (else category color). */
  readonly color?: string;
  readonly href?: string;
}

/** Filter chip / color map entry. */
export interface TimetableCategory {
  readonly id: string;
  readonly label: string;
  /** Optional i18n key — overrides 'label' when resolved. */
  readonly labelKey?: string;
  readonly color?: string;
}

/** Immutable layout model for one event in the grid. */
export interface TimetableEventLayout {
  readonly event: TimetableEvent;
  readonly dayIndex: number;
  /** Minutes from midnight. */
  readonly startMin: number;
  readonly endMin: number;
  /** Fraction of the visible range [0, 1]. */
  readonly top: number;
  readonly height: number;
  /** Concurrent column within the day (0-based). */
  readonly col: number;
  /** Concurrent columns in this overlap group. */
  readonly colCount: number;
  readonly color: string;
}

/** Resolved visible window. */
export interface TimetableRange {
  /** Inclusive start minutes from midnight. */
  readonly startMin: number;
  /** Inclusive end minutes from midnight (event ends flush here). */
  readonly endMin: number;
}

/** Default demo-friendly window (5:00 → 13:00) before auto-expand. */
export const TimetableSpecs = {
  defaultDays: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'] as const satisfies readonly TimetableDay[],
  defaultStartHour: 5,
  defaultEndHour: 13,
  defaultHourStep: 1 as TimetableHourStep,
  defaultTimeFormat: 'auto' as TimetableTimeFormat,
  defaultWeekStart: 'sunday' as TimetableWeekStart,
  defaultFilter: 'tabs' as TimetableFilter,
  /** Default Mon–Fri when week-start is monday. */
  defaultDaysMonday: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] as const satisfies readonly TimetableDay[],
  defaultDensity: 'default' as TimetableDensity,
  defaultVariant: 'outlined' as TimetableVariant,
  /** Row height for one full hour (px). */
  rowHeightDefaultPx: 72,
  rowHeightCompactPx: 56,
  /** Fallback event fill when no category color. */
  fallbackEventColor: 'var(--k3-sys-color-secondary-container)',
  fallbackEventOnColor: 'var(--k3-sys-color-on-secondary-container)',
} as const;

/** Type guard for day keys. */
export function isTimetableDay(v: string): v is TimetableDay {
  return (TIMETABLE_DAYS as readonly string[]).includes(v);
}

/** Type guard for hour step. */
export function isTimetableHourStep(v: number): v is TimetableHourStep {
  return v === 1 || v === 0.5 || v === 0.25;
}

/** Type guard for time format. */
export function isTimetableTimeFormat(v: string): v is TimetableTimeFormat {
  return v === '12' || v === '24' || v === 'auto';
}

/** Type guard for week start. */
export function isTimetableWeekStart(v: string): v is TimetableWeekStart {
  return v === 'sunday' || v === 'monday';
}

/** Type guard for day-count preset. */
export function isTimetableDayCount(v: number): v is TimetableDayCount {
  return v === 5 || v === 7;
}

/** Type guard for filter mode. */
export function isTimetableFilter(v: string): v is TimetableFilter {
  return v === 'tabs' || v === 'none';
}
