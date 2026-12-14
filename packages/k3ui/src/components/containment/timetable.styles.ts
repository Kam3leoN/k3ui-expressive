import { css, type CSSResultGroup } from 'lit';
import { edgeScrollbarStyles } from '../../core/index.js';

/**
 * Styles for 'k3-timetable' — M3 surface chrome, elevated event cards, AAA ink via JS.
 */
export const timetableStyles: CSSResultGroup = [
  edgeScrollbarStyles,
  css`
    :host {
      display: block;
      width: 100%;
      --k3-timetable-row-h: 4.5rem; /* 72 */
      --k3-timetable-time-col: 5.75rem;
      --k3-timetable-header-h: 3rem; /* 48 */
      --k3-timetable-radius: var(--k3-sys-shape-corner-large, 1rem);
      --k3-timetable-event-radius: var(--k3-sys-shape-corner-medium, 0.75rem);
      color: var(--k3-sys-color-on-surface);
      font-family: var(--k3-ref-typeface-plain);
    }

    :host([density='compact']) {
      --k3-timetable-row-h: 3.5rem; /* 56 */
      --k3-timetable-header-h: 2.5rem;
      --k3-timetable-event-radius: var(--k3-sys-shape-corner-small, 0.5rem);
    }

    .root {
      display: flex;
      flex-direction: column;
      gap: var(--k3-sys-spacing-space300, 1.5rem);
      min-width: 0;
    }

    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: var(--k3-sys-spacing-space100, 0.5rem);
      align-items: center;
    }

    .filter-btn {
      appearance: none;
      border: none;
      margin: 0;
      cursor: pointer;
      font: inherit;
      font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
      font-weight: var(--k3-sys-typescale-label-large-weight, 500);
      letter-spacing: var(--k3-sys-typescale-label-large-tracking, 0.00625rem);
      line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
      text-transform: uppercase;
      padding: var(--k3-sys-spacing-space150, 0.75rem) var(--k3-sys-spacing-space250, 1.25rem);
      border-radius: var(--k3-sys-shape-corner-full, 999px);
      color: var(--k3-sys-color-on-surface-variant);
      background: var(--k3-sys-color-surface-container-low);
      box-shadow: inset 0 0 0 1px var(--k3-sys-color-outline-variant);
      transition:
        background-color var(--k3-sys-motion-duration-short2, 100ms)
          var(--k3-sys-motion-easing-standard, ease),
        color var(--k3-sys-motion-duration-short2, 100ms)
          var(--k3-sys-motion-easing-standard, ease),
        box-shadow var(--k3-sys-motion-duration-short2, 100ms)
          var(--k3-sys-motion-easing-standard, ease);
    }

    .filter-btn:hover {
      background: color-mix(
        in srgb,
        var(--k3-sys-color-on-surface) 8%,
        var(--k3-sys-color-surface-container-low)
      );
    }

    .filter-btn[aria-pressed='true'] {
      background: var(--k3-sys-color-secondary-container);
      color: var(--k3-sys-color-on-secondary-container);
      box-shadow: none;
    }

    .filter-btn:focus-visible {
      outline: 2px solid var(--k3-sys-color-secondary);
      outline-offset: 2px;
    }

    .scroller {
      width: 100%;
      overflow: auto;
      border-radius: var(--k3-timetable-radius);
      background: var(--k3-sys-color-surface-container-lowest);
      box-sizing: border-box;
      --k3-scroll-track-inset: var(--k3-timetable-radius);
    }

    :host([variant='outlined']) .scroller {
      box-shadow: inset 0 0 0 1px var(--k3-sys-color-outline-variant);
    }

    :host([variant='filled']) .scroller {
      background: var(--k3-sys-color-surface-container-low);
      box-shadow: inset 0 0 0 1px var(--k3-sys-color-outline-variant);
    }

    .grid {
      display: grid;
      grid-template-columns: var(--k3-timetable-time-col) repeat(
          var(--k3-timetable-cols, 5),
          minmax(7.5rem, 1fr)
        );
      grid-template-rows: var(--k3-timetable-header-h) auto;
      min-width: max-content;
      width: 100%;
    }

    .corner,
    .day-head {
      background: var(--k3-sys-color-surface-container-high);
      color: var(--k3-sys-color-on-surface);
      font-size: var(--k3-sys-typescale-title-small-size, 0.875rem);
      font-weight: var(--k3-sys-typescale-title-small-weight, 500);
      letter-spacing: var(--k3-sys-typescale-title-small-tracking, 0.00625rem);
      line-height: var(--k3-sys-typescale-title-small-line-height, 1.25rem);
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: var(--k3-sys-spacing-space100, 0.5rem) var(--k3-sys-spacing-space150, 0.75rem);
      border-block-end: 1px solid var(--k3-sys-color-outline-variant);
    }

    .day-head {
      text-transform: capitalize;
      position: sticky;
      top: 0;
      z-index: 2;
      border-inline-end: 1px solid var(--k3-sys-color-outline-variant);
    }

    .day-head:last-of-type {
      border-inline-end: none;
    }

    .corner {
      position: sticky;
      inset-inline-start: 0;
      top: 0;
      z-index: 3;
      border-inline-end: 1px solid var(--k3-sys-color-outline-variant);
    }

    .time-rail {
      position: sticky;
      inset-inline-start: 0;
      z-index: 1;
      background-color: var(--k3-sys-color-surface-container);
      /* Same hour gutters as .body — separators continue into the rail. */
      background-image: repeating-linear-gradient(
        to bottom,
        transparent 0,
        transparent calc(var(--k3-timetable-row-h) - 1px),
        var(--k3-sys-color-outline-variant) calc(var(--k3-timetable-row-h) - 1px),
        var(--k3-sys-color-outline-variant) var(--k3-timetable-row-h)
      );
      border-inline-end: 1px solid var(--k3-sys-color-outline-variant);
      min-height: calc(var(--k3-timetable-hours, 8) * var(--k3-timetable-row-h));
      height: calc(var(--k3-timetable-hours, 8) * var(--k3-timetable-row-h));
    }

    .time-label {
      position: absolute;
      inset-inline: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding-inline: var(--k3-sys-spacing-space100, 0.5rem);
      color: var(--k3-sys-color-on-surface-variant);
      font-size: var(--k3-sys-typescale-label-medium-size, 0.75rem);
      font-weight: var(--k3-sys-typescale-label-medium-weight, 500);
      /* Center on the hour-row midpoint (top set in JS). */
      transform: translateY(-50%);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
      pointer-events: none;
    }

    .body {
      position: relative;
      min-height: calc(var(--k3-timetable-hours, 8) * var(--k3-timetable-row-h));
      height: calc(var(--k3-timetable-hours, 8) * var(--k3-timetable-row-h));
      background-color: var(--k3-sys-color-surface);
      background-image: repeating-linear-gradient(
        to bottom,
        transparent 0,
        transparent calc(var(--k3-timetable-row-h) - 1px),
        var(--k3-sys-color-outline-variant) calc(var(--k3-timetable-row-h) - 1px),
        var(--k3-sys-color-outline-variant) var(--k3-timetable-row-h)
      );
      border-inline-end: 1px solid var(--k3-sys-color-outline-variant);
    }

    .body:last-child {
      border-inline-end: none;
    }

    .day-col {
      position: relative;
      height: 100%;
      box-sizing: border-box;
    }

    .event {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--k3-sys-spacing-space50, 0.25rem);
      padding: var(--k3-sys-spacing-space150, 0.75rem) var(--k3-sys-spacing-space100, 0.5rem);
      text-align: center;
      overflow: hidden;
      border-radius: var(--k3-timetable-event-radius);
      background: var(--k3-event-bg, var(--k3-sys-color-secondary-container));
      color: var(--k3-event-fg, var(--k3-sys-color-on-secondary-container));
      box-shadow: none;
      box-sizing: border-box;
      text-decoration: none;
      z-index: 1;
      min-height: 0;
    }

    .event:hover {
      filter: brightness(0.97);
    }

    .event:focus-visible {
      outline: 2px solid var(--k3-sys-color-secondary);
      outline-offset: 2px;
      z-index: 2;
    }

    .event__title {
      font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      line-height: 1.25;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: inherit;
    }

    .event__time,
    .event__meta {
      font-size: var(--k3-sys-typescale-body-small-size, 0.75rem);
      font-weight: var(--k3-sys-typescale-body-small-weight, 400);
      line-height: 1.3;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: inherit;
      opacity: 0.88;
    }

    .empty {
      padding: var(--k3-sys-spacing-space400, 2rem);
      text-align: center;
      color: var(--k3-sys-color-on-surface-variant);
      font-size: var(--k3-sys-typescale-body-medium-size, 0.875rem);
    }

    @media (prefers-reduced-motion: reduce) {
      .filter-btn,
      .event {
        transition: none;
      }
    }
  `,
];
