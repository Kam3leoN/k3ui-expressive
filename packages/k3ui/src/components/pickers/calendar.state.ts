/**
 * Calendar selection / view state — month navigation + day pick.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — DatePicker.kt
 *   (DatePickerState, DisplayMode, selectedDateMillis),
 *   tokens/DatePickerModalTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/date-pickers/guidelines
 * Deviations: web uses ISO `YYYY-MM-DD` strings (not UTC millis);
 *   `view` month|year|multi-year maps Compose year picker + calendar grid;
 *   range selection is a K3ui / DateRangePicker extension on the same grid.
 */

/** Calendar chrome view. */
export type CalendarViewState = 'month' | 'year' | 'multi-year';

/** Range edge being edited. */
export type CalendarSelectionTargetState = 'auto' | 'start' | 'end';

/** Immutable model — no DOM. */
export interface CalendarState {
  readonly value: string;
  readonly rangeStart: string;
  readonly rangeEnd: string;
  readonly range: boolean;
  readonly view: CalendarViewState;
  readonly selectionTarget: CalendarSelectionTargetState;
  readonly displayedYear: number;
  readonly displayedMonth: number;
  readonly disabled: boolean;
}

/** Inputs from day click / header / reconfigure. */
export type CalendarEvent =
  | { readonly type: 'select-day'; readonly iso: string }
  | { readonly type: 'set-view'; readonly view: CalendarViewState }
  | { readonly type: 'shift-month'; readonly delta: -1 | 1 }
  | { readonly type: 'shift-year'; readonly delta: -1 | 1 }
  | { readonly type: 'set-displayed'; readonly year: number; readonly month: number }
  | {
      readonly type: 'reconfigure';
      readonly value?: string;
      readonly rangeStart?: string;
      readonly rangeEnd?: string;
      readonly range?: boolean;
      readonly view?: CalendarViewState;
      readonly selectionTarget?: CalendarSelectionTargetState;
      readonly displayedYear?: number;
      readonly displayedMonth?: number;
      readonly disabled?: boolean;
    };

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parse `YYYY-MM-DD` into year/month/day parts, or null.
 * @param iso - Candidate ISO date.
 */
export function parseCalendarIso(
  iso: string,
): { readonly y: number; readonly m: number; readonly d: number } | null {
  const m = ISO_DAY.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (!Number.isFinite(y) || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return { y, m: mo, d };
}

/**
 * Clamp month into 1–12, carrying years.
 * @param year - Year.
 * @param month - 1-based month.
 */
export function normalizeDisplayed(
  year: number,
  month: number,
): { readonly year: number; readonly month: number } {
  let y = year;
  let m = month;
  while (m < 1) {
    m += 12;
    y -= 1;
  }
  while (m > 12) {
    m -= 12;
    y += 1;
  }
  return { year: y, month: m };
}

/**
 * Create the initial calendar state.
 * @param partial - Overrides for defaults.
 */
export function createCalendarState(
  partial: Partial<CalendarState> = {},
): CalendarState {
  const now = new Date();
  return {
    value: '',
    rangeStart: '',
    rangeEnd: '',
    range: false,
    view: 'month',
    selectionTarget: 'auto',
    displayedYear: now.getFullYear(),
    displayedMonth: now.getMonth() + 1,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for calendar selection / navigation.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceCalendar(
  s: CalendarState,
  e: CalendarEvent,
): CalendarState {
  switch (e.type) {
    case 'reconfigure': {
      const next: CalendarState = {
        value: e.value ?? s.value,
        rangeStart: e.rangeStart ?? s.rangeStart,
        rangeEnd: e.rangeEnd ?? s.rangeEnd,
        range: e.range ?? s.range,
        view: e.view ?? s.view,
        selectionTarget: e.selectionTarget ?? s.selectionTarget,
        displayedYear: e.displayedYear ?? s.displayedYear,
        displayedMonth: e.displayedMonth ?? s.displayedMonth,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.value === s.value &&
        next.rangeStart === s.rangeStart &&
        next.rangeEnd === s.rangeEnd &&
        next.range === s.range &&
        next.view === s.view &&
        next.selectionTarget === s.selectionTarget &&
        next.displayedYear === s.displayedYear &&
        next.displayedMonth === s.displayedMonth &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'set-view': {
      if (s.disabled || e.view === s.view) return s;
      return { ...s, view: e.view };
    }
    case 'shift-month': {
      if (s.disabled) return s;
      const n = normalizeDisplayed(s.displayedYear, s.displayedMonth + e.delta);
      return { ...s, displayedYear: n.year, displayedMonth: n.month, view: 'month' };
    }
    case 'shift-year': {
      if (s.disabled) return s;
      return { ...s, displayedYear: s.displayedYear + e.delta };
    }
    case 'set-displayed': {
      if (s.disabled) return s;
      const n = normalizeDisplayed(e.year, e.month);
      return { ...s, displayedYear: n.year, displayedMonth: n.month };
    }
    case 'select-day': {
      if (s.disabled) return s;
      const parsed = parseCalendarIso(e.iso);
      if (!parsed) return s;
      if (!s.range) {
        return {
          ...s,
          value: e.iso,
          displayedYear: parsed.y,
          displayedMonth: parsed.m,
          view: 'month',
        };
      }
      /* Range: auto start→end, or forced edge. */
      if (s.selectionTarget === 'start' || (s.selectionTarget === 'auto' && !s.rangeStart)) {
        return {
          ...s,
          rangeStart: e.iso,
          rangeEnd: '',
          displayedYear: parsed.y,
          displayedMonth: parsed.m,
        };
      }
      if (s.selectionTarget === 'end' || s.selectionTarget === 'auto') {
        let start = s.rangeStart;
        let end = e.iso;
        if (start && end < start) {
          const tmp = start;
          start = end;
          end = tmp;
        }
        return {
          ...s,
          rangeStart: start,
          rangeEnd: end,
          displayedYear: parsed.y,
          displayedMonth: parsed.m,
        };
      }
      return s;
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
