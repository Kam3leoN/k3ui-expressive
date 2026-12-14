/**
 * Pure timetable layout — hour range, day columns, event geometry.
 * No DOM / Lit. Guarantees events never overflow the resolved window.
 */

import { contrastRatioHex, onColorFor } from '../../theme/semantic.js';
import {
  TIMETABLE_DAYS,
  TimetableSpecs,
  isTimetableDay,
  type TimetableCategory,
  type TimetableDay,
  type TimetableEvent,
  type TimetableEventLayout,
  type TimetableHourStep,
  type TimetableRange,
  type TimetableDayCount,
  type TimetableTimeFormat,
  type TimetableWeekStart,
} from './timetable.specs.js';

const WEEK_ORDER_SUNDAY: readonly TimetableDay[] = TIMETABLE_DAYS;
const WEEK_ORDER_MONDAY: readonly TimetableDay[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

/** WCAG AAA for normal text. */
export const TIMETABLE_AAA_RATIO = 7;

/** Expand '#rgb' → '#rrggbb'. */
export function expandEventHex(raw: string): string | null {
  const v = raw.trim();
  const short = /^#([0-9a-f]{3})$/i.exec(v);
  if (short?.[1]) {
    const [r, g, b] = short[1];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  if (/^#([0-9a-f]{6})$/i.test(v)) return v;
  return null;
}

/**
 * Ink for event fill — AAA (7:1) when 'bg' is a hex color.
 * CSS variables fall back to on-secondary-container (paired role).
 */
export function resolveEventInk(bg: string): string {
  const hex = expandEventHex(bg);
  if (!hex) return 'var(--k3-sys-color-on-secondary-container)';
  return onColorFor(hex, TIMETABLE_AAA_RATIO);
}

/** True when hex fill + ink meet AAA (≥ 7:1). */
export function eventMeetsAaa(bgHex: string, inkHex: string): boolean {
  const bg = expandEventHex(bgHex);
  const ink = expandEventHex(inkHex);
  if (!bg || !ink) return false;
  return contrastRatioHex(bg, ink) >= TIMETABLE_AAA_RATIO;
}

/** Parse "5:00 am", "05:00", "17:30" → minutes from midnight, or null. */
export function parseTimeToMinutes(raw: string | null | undefined): number | null {
  if (!raw?.trim()) return null;
  const s = raw.trim();
  const m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM|am|pm)?$/);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || minute > 59) return null;
  const period = m[4]?.toLowerCase();
  if (period) {
    if (hour < 1 || hour > 12) return null;
    if (period === 'am') hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  } else if (hour > 23) {
    return null;
  }
  return hour * 60 + minute;
}

/** Clamp minutes into a day (0…24*60). */
export function clampDayMinutes(min: number): number {
  return Math.min(24 * 60, Math.max(0, Math.round(min)));
}

/** Hour number (0–24) → minutes. */
export function hourToMinutes(hour: number): number {
  if (!Number.isFinite(hour)) return 0;
  return clampDayMinutes(hour * 60);
}

/** Normalize day attribute / JSON value → day key or null. */
export function normalizeDay(raw: TimetableEvent['day']): TimetableDay | null {
  if (typeof raw === 'number') {
    if (!Number.isInteger(raw) || raw < 0 || raw > 6) return null;
    return TIMETABLE_DAYS[raw]!;
  }
  const s = String(raw).trim().toLowerCase();
  if (isTimetableDay(s)) return s;
  const asNum = Number(s);
  if (Number.isInteger(asNum) && asNum >= 0 && asNum <= 6) {
    return TIMETABLE_DAYS[asNum]!;
  }
  return null;
}

/** Sort day columns so the week starts on Sunday or Monday. */
export function orderDaysByWeekStart(
  days: readonly TimetableDay[],
  weekStart: TimetableWeekStart,
): TimetableDay[] {
  const order = weekStart === 'monday' ? WEEK_ORDER_MONDAY : WEEK_ORDER_SUNDAY;
  return [...days].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

/**
 * Preset columns: 5 = Mon–Fri (no weekend), 7 = full week (+ Sat/Sun).
 * Ordered by 'weekStart' (Mon…Sun or Sun…Sat).
 */
export function daysForCount(
  count: TimetableDayCount,
  weekStart: TimetableWeekStart,
): TimetableDay[] {
  if (count === 5) {
    return orderDaysByWeekStart(
      ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      weekStart,
    );
  }
  return orderDaysByWeekStart([...TIMETABLE_DAYS], weekStart);
}

/**
 * Parse CSV days attribute.
 * Empty → Sun–Thu (week-start sunday) or Mon–Fri (week-start monday).
 * Explicit days are re-ordered by 'weekStart'.
 */
export function parseDaysAttr(
  raw: string,
  weekStart: TimetableWeekStart = TimetableSpecs.defaultWeekStart,
): TimetableDay[] {
  const parts = raw
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  if (!parts.length) {
    const defaults =
      weekStart === 'monday'
        ? TimetableSpecs.defaultDaysMonday
        : TimetableSpecs.defaultDays;
    return orderDaysByWeekStart([...defaults], weekStart);
  }
  const out: TimetableDay[] = [];
  for (const p of parts) {
    const d = normalizeDay(p);
    if (d && !out.includes(d)) out.push(d);
  }
  const list = out.length
    ? out
    : [
        ...(weekStart === 'monday'
          ? TimetableSpecs.defaultDaysMonday
          : TimetableSpecs.defaultDays),
      ];
  return orderDaysByWeekStart(list, weekStart);
}

/**
 * Resolve visible day columns.
 * 'dayCount' 5|7 wins when set; otherwise CSV 'days' / defaults.
 */
export function resolveDays(
  daysAttr: string,
  weekStart: TimetableWeekStart,
  dayCount: number,
): TimetableDay[] {
  if (dayCount === 5 || dayCount === 7) {
    return daysForCount(dayCount, weekStart);
  }
  return parseDaysAttr(daysAttr, weekStart);
}

/**
 * Resolve clock format — 'auto' → 12h (am/pm) for English, 24h for French / others.
 */
export function resolveTimeFormat(
  format: TimetableTimeFormat,
  locale: string,
): '12' | '24' {
  if (format === '12' || format === '24') return format;
  const tag = locale.toLowerCase();
  if (tag === 'en' || tag.startsWith('en-')) return '12';
  if (tag === 'fr' || tag.startsWith('fr-')) return '24';
  try {
    const hour12 = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
      .hour12;
    return hour12 ? '12' : '24';
  } catch {
    return '24';
  }
}

/** Parse events JSON — invalid entries skipped. */
export function parseEventsJson(raw: string): TimetableEvent[] {
  if (!raw?.trim()) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const out: TimetableEvent[] = [];
    for (const item of data) {
      if (!item || typeof item !== 'object') continue;
      const o = item as Record<string, unknown>;
      const title = typeof o.title === 'string' ? o.title.trim() : '';
      const start = typeof o.start === 'string' ? o.start : '';
      const end = typeof o.end === 'string' ? o.end : '';
      if (!title || !start || !end) continue;
      const day = o.day;
      if (day == null) continue;
      out.push({
        id: typeof o.id === 'string' ? o.id : undefined,
        title,
        day: day as TimetableEvent['day'],
        start,
        end,
        category: typeof o.category === 'string' ? o.category : undefined,
        instructor: typeof o.instructor === 'string' ? o.instructor : undefined,
        color: typeof o.color === 'string' ? o.color : undefined,
        href: typeof o.href === 'string' ? o.href : undefined,
      });
    }
    return out;
  } catch {
    return [];
  }
}

/** Parse categories JSON. */
export function parseCategoriesJson(raw: string): TimetableCategory[] {
  if (!raw?.trim()) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const out: TimetableCategory[] = [];
    for (const item of data) {
      if (!item || typeof item !== 'object') continue;
      const o = item as Record<string, unknown>;
      const id = typeof o.id === 'string' ? o.id.trim() : '';
      const label = typeof o.label === 'string' ? o.label.trim() : id;
      if (!id) continue;
      out.push({
        id,
        label: label || id,
        labelKey: typeof o.labelKey === 'string' ? o.labelKey : undefined,
        color: typeof o.color === 'string' ? o.color : undefined,
      });
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * Resolve visible minute range.
 * Always expands to cover every event so blocks never overflow the frame.
 * Configured start/end are the minimum window when events are empty or shorter.
 */
export function resolveTimeRange(
  events: readonly TimetableEvent[],
  days: readonly TimetableDay[],
  startHour: number,
  endHour: number,
  filterCategory: string | null,
): TimetableRange {
  let startMin = hourToMinutes(startHour);
  let endMin = hourToMinutes(endHour);
  if (endMin <= startMin) {
    endMin = startMin + 60;
  }

  const daySet = new Set(days);
  for (const ev of events) {
    if (filterCategory && filterCategory !== 'all' && ev.category !== filterCategory) {
      continue;
    }
    const day = normalizeDay(ev.day);
    if (!day || !daySet.has(day)) continue;
    const s = parseTimeToMinutes(ev.start);
    const e = parseTimeToMinutes(ev.end);
    if (s == null || e == null || e <= s) continue;
    if (s < startMin) startMin = s;
    if (e > endMin) endMin = e;
  }

  /* Snap outward to hour marks so the axis labels stay clean. */
  startMin = Math.floor(startMin / 60) * 60;
  endMin = Math.ceil(endMin / 60) * 60;
  if (endMin <= startMin) endMin = startMin + 60;

  return { startMin: clampDayMinutes(startMin), endMin: clampDayMinutes(endMin) };
}

/**
 * Hour marks for the left column — inclusive of the end hour
 * (e.g. 5:00 … 14:00 when a class ends at 2:00 pm).
 */
export function hourMarks(range: TimetableRange, step: TimetableHourStep): number[] {
  const stepMin = step * 60;
  const marks: number[] = [];
  for (let t = range.startMin; t <= range.endMin; t += stepMin) {
    marks.push(t);
  }
  if (marks[marks.length - 1] !== range.endMin) {
    marks.push(range.endMin);
  }
  return marks;
}

/**
 * Format minutes → display string.
 * 12h → "5:00 am" (English am/pm); 24h → "05:00" (no period — French / locale auto).
 */
export function formatMinutes(
  minutes: number,
  format: '12' | '24',
  locale: string,
  amLabel: string,
  pmLabel: string,
): string {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const mm = String(m).padStart(2, '0');
  if (format === '24') {
    return `${String(h24).padStart(2, '0')}:${mm}`;
  }
  try {
    const d = new Date(2000, 0, 1, h24, m);
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  } catch {
    const period = h24 < 12 ? amLabel : pmLabel;
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${mm} ${period}`;
  }
}

/** Color for an event from inline color or category map. */
export function resolveEventColor(
  event: TimetableEvent,
  categories: readonly TimetableCategory[],
): string {
  if (event.color?.trim()) return event.color.trim();
  if (event.category) {
    const cat = categories.find((c) => c.id === event.category);
    if (cat?.color?.trim()) return cat.color.trim();
  }
  return TimetableSpecs.fallbackEventColor;
}

/**
 * Assign concurrent columns within each day (greedy interval graph coloring).
 */
function packDayColumns(
  items: TimetableEventLayout[],
): TimetableEventLayout[] {
  if (items.length <= 1) {
    return items.map((it) => ({ ...it, col: 0, colCount: 1 }));
  }
  const sorted = [...items].sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
  const colEnd: number[] = [];
  const withCol: TimetableEventLayout[] = [];
  for (const it of sorted) {
    let col = colEnd.findIndex((end) => end <= it.startMin);
    if (col < 0) {
      col = colEnd.length;
      colEnd.push(it.endMin);
    } else {
      colEnd[col] = it.endMin;
    }
    withCol.push({ ...it, col, colCount: 1 });
  }
  const maxCol = Math.max(0, ...withCol.map((i) => i.col)) + 1;
  return withCol.map((i) => ({ ...i, colCount: maxCol }));
}

/**
 * Layout events into absolute positions inside the resolved range.
 * Invalid / out-of-day / filtered events are omitted — never clipped mid-block.
 * Concurrent events in the same day get side-by-side columns.
 */
export function layoutEvents(
  events: readonly TimetableEvent[],
  days: readonly TimetableDay[],
  range: TimetableRange,
  categories: readonly TimetableCategory[],
  filterCategory: string | null,
): TimetableEventLayout[] {
  const span = range.endMin - range.startMin;
  if (span <= 0) return [];
  const raw: TimetableEventLayout[] = [];

  for (const event of events) {
    if (filterCategory && filterCategory !== 'all' && event.category !== filterCategory) {
      continue;
    }
    const day = normalizeDay(event.day);
    if (!day) continue;
    const dayIndex = days.indexOf(day);
    if (dayIndex < 0) continue;
    const startMin = parseTimeToMinutes(event.start);
    const endMin = parseTimeToMinutes(event.end);
    if (startMin == null || endMin == null || endMin <= startMin) continue;
    /* Skip events completely outside (should not happen after resolveTimeRange). */
    if (endMin <= range.startMin || startMin >= range.endMin) continue;

    const clampedStart = Math.max(startMin, range.startMin);
    const clampedEnd = Math.min(endMin, range.endMin);
    const top = (clampedStart - range.startMin) / span;
    const height = (clampedEnd - clampedStart) / span;
    if (height <= 0) continue;

    raw.push({
      event,
      dayIndex,
      startMin,
      endMin,
      top,
      height,
      col: 0,
      colCount: 1,
      color: resolveEventColor(event, categories),
    });
  }

  const byDay = new Map<number, TimetableEventLayout[]>();
  for (const layout of raw) {
    const list = byDay.get(layout.dayIndex) ?? [];
    list.push(layout);
    byDay.set(layout.dayIndex, list);
  }
  const out: TimetableEventLayout[] = [];
  for (const list of byDay.values()) {
    out.push(...packDayColumns(list));
  }
  return out;
}

/** Unique category ids present in events (stable order from categories list, then discovery). */
export function collectFilterIds(
  events: readonly TimetableEvent[],
  categories: readonly TimetableCategory[],
): string[] {
  const known = new Set(categories.map((c) => c.id));
  const fromEvents: string[] = [];
  for (const ev of events) {
    if (!ev.category) continue;
    if (!known.has(ev.category) && !fromEvents.includes(ev.category)) {
      fromEvents.push(ev.category);
    }
  }
  return [...categories.map((c) => c.id), ...fromEvents];
}
