import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import {
  TimetableSpecs,
  isTimetableDayCount,
  isTimetableFilter,
  isTimetableHourStep,
  isTimetableTimeFormat,
  isTimetableWeekStart,
  type TimetableCategory,
  type TimetableDay,
  type TimetableDayCount,
  type TimetableDensity,
  type TimetableEvent,
  type TimetableEventLayout,
  type TimetableFilter,
  type TimetableHourStep,
  type TimetableTimeFormat,
  type TimetableVariant,
  type TimetableWeekStart,
} from './timetable.specs.js';
import {
  collectFilterIds,
  formatMinutes,
  hourMarks,
  layoutEvents,
  parseCategoriesJson,
  parseEventsJson,
  resolveDays,
  resolveEventInk,
  resolveTimeFormat,
  resolveTimeRange,
} from './timetable.state.js';
import { timetableStyles } from './timetable.styles.js';

export type {
  TimetableCategory,
  TimetableDay,
  TimetableDayCount,
  TimetableDensity,
  TimetableEvent,
  TimetableFilter,
  TimetableHourStep,
  TimetableTimeFormat,
  TimetableVariant,
  TimetableWeekStart,
} from './timetable.specs.js';
export { TimetableSpecs, TIMETABLE_DAYS } from './timetable.specs.js';
export {
  daysForCount,
  eventMeetsAaa,
  formatMinutes,
  hourMarks,
  layoutEvents,
  orderDaysByWeekStart,
  parseTimeToMinutes,
  resolveDays,
  resolveEventInk,
  resolveTimeFormat,
  resolveTimeRange,
} from './timetable.state.js';

/** `k3-filter-change` detail. */
export interface TimetableFilterChangeDetail {
  readonly value: string;
}

/** `k3-event-activate` detail. */
export interface TimetableEventActivateDetail {
  readonly event: TimetableEvent;
}

/**
 * Weekly class / schedule timetable — configurable days & hours.
 *
 * The hour axis **always expands** to cover every visible event so blocks
 * never overflow the frame (e.g. a class ending at 2:00 pm adds that mark).
 *
 * ```html
 * <k3-timetable
 *   days="sunday,monday,tuesday"
 *   start-hour="5"
 *   end-hour="13"
 *   events='[{"title":"Yoga","day":"monday","start":"5:00 am","end":"9:00 am","category":"yoga"}]'
 *   categories='[{"id":"yoga","label":"Yoga","color":"#c8e6c9"}]'
 * ></k3-timetable>
 * ```
 *
 * @fires k3-filter-change — '{ value }' when a filter tab is selected
 * @fires k3-event-activate — '{ event }' when an event with href is activated
 * @csspart root — Outer stack (filters + grid)
 * @csspart filters — Filter tab row
 * @csspart scroller — Horizontal/vertical scrollport
 * @csspart grid — Day/hour grid
 * @csspart event — Event block
 * @cssprop --k3-timetable-row-h — Height of one hour row
 * @cssprop --k3-timetable-time-col — Width of the hour rail
 * @see https://jannah.tielabs.com/fitness/
 */
export class K3Timetable extends K3Element {
  static override styles = [hostReset, timetableStyles];

  /**
   * Comma-separated weekday keys (sunday…saturday).
   * Ignored when 'day-count' is 5 or 7. Empty → week-start defaults.
   */
  @property() days = '';

  /**
   * Preset columns: 5 = Mon–Fri, 7 = full week (+ Sat/Sun).
   * 0 = use 'days' CSV (or week-start defaults). Ordered by 'week-start'.
   */
  @property({ type: Number, attribute: 'day-count', reflect: true })
  dayCount = 0;

  /**
   * Earliest hour in the configured window (0–23).
   * Expanded automatically when events start earlier.
   */
  @property({ type: Number, attribute: 'start-hour' })
  startHour = TimetableSpecs.defaultStartHour;

  /**
   * Latest hour mark in the configured window (0–24).
   * Expanded automatically when events end later (never clips a course).
   */
  @property({ type: Number, attribute: 'end-hour' })
  endHour = TimetableSpecs.defaultEndHour;

  /** Hour step for axis marks: 1 · 0.5 · 0.25. */
  @property({ type: Number, attribute: 'hour-step' })
  hourStep: TimetableHourStep = TimetableSpecs.defaultHourStep;

  /**
   * Clock display — '12' (am/pm), '24', or 'auto' (en → 12h · fr → 24h).
   */
  @property({ reflect: true, attribute: 'time-format' })
  timeFormat: TimetableTimeFormat = TimetableSpecs.defaultTimeFormat;

  /**
   * First day of the week for column order (and default day set when 'days' is empty).
   */
  @property({ reflect: true, attribute: 'week-start' })
  weekStart: TimetableWeekStart = TimetableSpecs.defaultWeekStart;

  /** Filter chrome — tabs or none. */
  @property({ reflect: true })
  filter: TimetableFilter = TimetableSpecs.defaultFilter;

  /** Active filter id (`all` or a category id). */
  @property({ attribute: 'filter-value', reflect: true })
  filterValue = 'all';

  /** JSON array of {@link TimetableEvent}. */
  @property() events = '';

  /** JSON array of {@link TimetableCategory} (labels + colors for filters). */
  @property() categories = '';

  /** Optional accessible name override (maps to region aria-label). */
  @property({ attribute: 'label' })
  label = '';

  @property({ reflect: true })
  density: TimetableDensity = TimetableSpecs.defaultDensity;

  @property({ reflect: true })
  variant: TimetableVariant = TimetableSpecs.defaultVariant;

  /**
   * Override row height in px for one hour (0 = use density token).
   */
  @property({ type: Number, attribute: 'row-height' })
  rowHeight = 0;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('hourStep') && !isTimetableHourStep(this.hourStep)) {
      this.hourStep = TimetableSpecs.defaultHourStep;
    }
    if (changed.has('timeFormat') && !isTimetableTimeFormat(this.timeFormat)) {
      this.timeFormat = TimetableSpecs.defaultTimeFormat;
    }
    if (changed.has('weekStart') && !isTimetableWeekStart(this.weekStart)) {
      this.weekStart = TimetableSpecs.defaultWeekStart;
    }
    if (changed.has('dayCount') && this.dayCount !== 0 && !isTimetableDayCount(this.dayCount)) {
      this.dayCount = 0;
    }
    if (changed.has('filter') && !isTimetableFilter(this.filter)) {
      this.filter = TimetableSpecs.defaultFilter;
    }
    if (changed.has('startHour') && !Number.isFinite(this.startHour)) {
      this.startHour = TimetableSpecs.defaultStartHour;
    }
    if (changed.has('endHour') && !Number.isFinite(this.endHour)) {
      this.endHour = TimetableSpecs.defaultEndHour;
    }
  }

  /** Parsed day columns (day-count preset or CSV, ordered by week-start). */
  get resolvedDays(): TimetableDay[] {
    return resolveDays(this.days, this.weekStart, this.dayCount);
  }

  /** Effective 12h / 24h clock from time-format + locale. */
  get resolvedTimeFormat(): '12' | '24' {
    return resolveTimeFormat(this.timeFormat, i18n.locale);
  }

  /** Parsed events. */
  get resolvedEvents(): TimetableEvent[] {
    return parseEventsJson(this.events);
  }

  /** Parsed categories. */
  get resolvedCategories(): TimetableCategory[] {
    return parseCategoriesJson(this.categories);
  }

  private amPmLabels(): { am: string; pm: string } {
    return {
      am: i18n.t('timetable.am', 'am'),
      pm: i18n.t('timetable.pm', 'pm'),
    };
  }

  private dayLabel(day: TimetableDay): string {
    const key = `timetable.day.${day}`;
    const translated = i18n.t(key);
    if (translated !== key) return translated;
    try {
      const idx = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(
        day,
      );
      return new Intl.DateTimeFormat(i18n.locale, { weekday: 'long' }).format(
        new Date(2023, 0, 1 + idx),
      );
    } catch {
      return day;
    }
  }

  private categoryLabel(cat: TimetableCategory): string {
    if (cat.labelKey) {
      const t = i18n.t(cat.labelKey);
      if (t !== cat.labelKey) return t;
    }
    const key = `timetable.category.${cat.id}`;
    const t = i18n.t(key);
    if (t !== key) return t;
    return cat.label;
  }

  private formatTime(minutes: number): string {
    const { am, pm } = this.amPmLabels();
    return formatMinutes(minutes, this.resolvedTimeFormat, i18n.locale, am, pm);
  }

  private setFilter(value: string): void {
    if (this.filterValue === value) return;
    this.filterValue = value;
    this.dispatchEvent(
      new CustomEvent<TimetableFilterChangeDetail>('k3-filter-change', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onEventActivate(ev: TimetableEvent, e: Event): void {
    this.dispatchEvent(
      new CustomEvent<TimetableEventActivateDetail>('k3-event-activate', {
        detail: { event: ev },
        bubbles: true,
        composed: true,
      }),
    );
    if (!ev.href) {
      e.preventDefault();
    }
  }

  private renderFilters(
    categoryIds: readonly string[],
    cats: readonly TimetableCategory[],
  ): TemplateResult | typeof nothing {
    if (this.filter === 'none') return nothing;
    const allLabel = i18n.t('timetable.filter.all', 'All classes');
    return html`
      <div
        class="filters"
        part="filters"
        role="toolbar"
        aria-label=${i18n.t('timetable.filterLabel', 'Filter classes')}
      >
        <button
          type="button"
          class="filter-btn"
          aria-pressed=${this.filterValue === 'all' ? 'true' : 'false'}
          @click=${() => this.setFilter('all')}
        >
          ${allLabel}
        </button>
        ${categoryIds.map((id) => {
          const cat = cats.find((c) => c.id === id) ?? { id, label: id };
          const label = this.categoryLabel(cat);
          return html`
            <button
              type="button"
              class="filter-btn"
              aria-pressed=${this.filterValue === id ? 'true' : 'false'}
              @click=${() => this.setFilter(id)}
            >
              ${label}
            </button>
          `;
        })}
      </div>
    `;
  }

  private renderEvent(layout: TimetableEventLayout): TemplateResult {
    const { event, top, height, color, col, colCount } = layout;
    const timeText = `${this.formatTime(layout.startMin)} – ${this.formatTime(layout.endMin)}`;
    const ink = resolveEventInk(color);
    const widthPct = 100 / colCount;
    const style = styleMap({
      top: `${top * 100}%`,
      height: `${height * 100}%`,
      insetInlineStart: `calc(${col * widthPct}% + var(--k3-sys-spacing-space50, 0.25rem))`,
      insetInlineEnd: 'auto',
      width: `calc(${widthPct}% - var(--k3-sys-spacing-space100, 0.5rem))`,
      '--k3-event-bg': color,
      '--k3-event-fg': ink,
    });
    const body = html`
      <span class="event__title">${event.title}</span>
      <span class="event__time">${timeText}</span>
      ${event.instructor
        ? html`<span class="event__meta">${event.instructor}</span>`
        : nothing}
    `;
    if (event.href) {
      return html`
        <a
          class="event"
          part="event"
          href=${event.href}
          style=${style}
          @click=${(e: Event) => this.onEventActivate(event, e)}
        >
          ${body}
        </a>
      `;
    }
    return html`
      <div class="event" part="event" style=${style} role="listitem">
        ${body}
      </div>
    `;
  }

  override render(): TemplateResult {
    const days = this.resolvedDays;
    const events = this.resolvedEvents;
    const cats = this.resolvedCategories;
    const filterCat = this.filterValue === 'all' ? null : this.filterValue;
    const range = resolveTimeRange(events, days, this.startHour, this.endHour, filterCat);
    const step = isTimetableHourStep(this.hourStep) ? this.hourStep : 1;
    const marks = hourMarks(range, step);
    const layouts = layoutEvents(events, days, range, cats, filterCat);
    const filterIds = collectFilterIds(events, cats);
    const hours = (range.endMin - range.startMin) / 60;
    const rowH =
      this.rowHeight > 0
        ? `${this.rowHeight}px`
        : this.density === 'compact'
          ? `${TimetableSpecs.rowHeightCompactPx}px`
          : `${TimetableSpecs.rowHeightDefaultPx}px`;

    const byDay = new Map<number, TimetableEventLayout[]>();
    for (const layout of layouts) {
      const list = byDay.get(layout.dayIndex) ?? [];
      list.push(layout);
      byDay.set(layout.dayIndex, list);
    }

    const label = this.label.trim() || i18n.t('timetable.ariaLabel', 'Weekly timetable');

    return html`
      <div class="root" part="root" role="region" aria-label=${label}>
        ${this.renderFilters(filterIds, cats)}
        <div
          class="scroller k3-scroll k3-scroll--x"
          part="scroller"
          style=${styleMap({
            '--k3-timetable-cols': String(days.length),
            '--k3-timetable-hours': String(hours),
            '--k3-timetable-row-h': rowH,
          })}
        >
          <div class="grid" part="grid" role="grid" aria-colcount=${days.length + 1}>
            <div class="corner" role="columnheader" aria-hidden="true"></div>
            ${days.map(
              (d) => html`<div class="day-head" role="columnheader">${this.dayLabel(d)}</div>`,
            )}
            <div class="time-rail" role="rowheader">
              ${(() => {
                const span = range.endMin - range.startMin || 1;
                const stepMin = step * 60;
                /* One label per hour row, centered in the cell (not on the grid line). */
                const slotStarts =
                  marks.length > 1 && marks[marks.length - 1] === range.endMin
                    ? marks.slice(0, -1)
                    : marks;
                return slotStarts.map((m) => {
                  const top = ((m - range.startMin + stepMin / 2) / span) * 100;
                  return html`
                    <div class="time-label" style=${styleMap({ top: `${top}%` })}>
                      ${this.formatTime(m)}
                    </div>
                  `;
                });
              })()}
            </div>
            ${days.map((_d, dayIndex) => {
              const dayLayouts = byDay.get(dayIndex) ?? [];
              return html`
                <div class="body" role="gridcell">
                  <div class="day-col" role="list">
                    ${dayLayouts.map((l) => this.renderEvent(l))}
                  </div>
                </div>
              `;
            })}
          </div>
          ${layouts.length === 0
            ? html`<p class="empty">${i18n.t('timetable.empty', 'No classes in this view.')}</p>`
            : nothing}
        </div>
      </div>
    `;
  }
}

export default K3Timetable;

if (!customElements.get('k3-timetable')) {
  customElements.define('k3-timetable', K3Timetable);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-timetable': K3Timetable;
  }
}
