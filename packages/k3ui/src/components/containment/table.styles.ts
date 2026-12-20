import { css, type CSSResultGroup } from 'lit';
import { edgeScrollbarStyles } from '../../core/index.js';

/**
 * Styles for 'k3-table' — presentation + data-table opt-ins
 * (sticky header/cols, selection, sort affordances, virtual window).
 */
export const tableStyles: CSSResultGroup = [
  edgeScrollbarStyles,
  css`
    :host {
      display: block;
      width: 100%;
      --k3-table-row-h: 3.25rem; /* 52 */
      --k3-table-pad-inline: 1rem; /* 16 */
      --k3-table-pad-block: 0.75rem; /* 12 */
      --k3-table-sticky-bg: var(--k3-sys-color-surface);
      --k3-table-sticky-header-bg: var(--k3-sys-color-surface);
    }
    :host([density='compact']) {
      --k3-table-row-h: 2.5rem; /* 40 */
      --k3-table-pad-inline: 0.75rem;
      --k3-table-pad-block: 0.5rem;
    }
    .frame {
      width: 100%;
      overflow: auto;
      border-radius: var(--k3-sys-shape-corner-large, 1rem);
      background: var(--k3-sys-color-surface);
      box-sizing: border-box;
      --k3-scroll-track-inset: var(--k3-sys-shape-corner-large, 1rem);
    }
    :host([variant='outlined']) .frame {
      border: 1px solid var(--k3-sys-color-outline-variant);
      background: var(--k3-sys-color-surface);
    }
    :host([variant='filled']) .frame {
      background: var(--k3-sys-color-surface-container-low);
    }
    :host([variant='plain']) .frame {
      background: transparent;
      border-radius: 0;
      --k3-scroll-track-inset: 0;
    }
    ::slotted(table),
    table.gen {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-family: var(--k3-ref-typeface-plain);
      font-size: var(--k3-sys-typescale-body-medium-size);
      color: var(--k3-sys-color-on-surface);
    }
    ::slotted(table) th,
    ::slotted(table) td,
    table.gen th,
    table.gen td {
      min-height: var(--k3-table-row-h);
      height: var(--k3-table-row-h);
      padding: var(--k3-table-pad-block) var(--k3-table-pad-inline);
      text-align: start;
      vertical-align: middle;
      white-space: nowrap;
      border-block-end: 1px solid color-mix(in srgb, var(--k3-sys-color-outline-variant) 60%, transparent);
      border-inline: 0;
      box-sizing: border-box;
    }
    ::slotted(table) thead th,
    table.gen thead th {
      font-size: var(--k3-sys-typescale-title-small-size);
      font-weight: 500;
      color: var(--k3-sys-color-on-surface-variant);
      background: inherit;
      border-block-end: 1px solid var(--k3-sys-color-outline-variant);
    }
    :host([variant='outlined']) ::slotted(table) thead th,
    :host([variant='outlined']) table.gen thead th {
      background: var(--k3-sys-color-surface);
    }
    :host([variant='filled']) ::slotted(table) thead th,
    :host([variant='filled']) table.gen thead th {
      background: var(--k3-sys-color-surface-container-low);
    }
    ::slotted(table) tbody tr:hover,
    table.gen tbody tr:hover {
      background: color-mix(in srgb, var(--k3-sys-color-on-surface) 8%, transparent);
    }
    ::slotted(table) tbody tr:last-child td,
    table.gen tbody tr:last-child td {
      border-block-end: 0;
    }
    ::slotted(table) td[rowspan],
    table.gen td[rowspan] {
      vertical-align: top;
    }
    ::slotted(table) th.end,
    ::slotted(table) td.end,
    ::slotted(table) th[align='end'],
    ::slotted(table) td[align='end'],
    table.gen th.end,
    table.gen td.end {
      text-align: end;
      font-variant-numeric: tabular-nums;
    }
    ::slotted(table) th.center,
    ::slotted(table) td.center,
    ::slotted(table) th[align='center'],
    ::slotted(table) td[align='center'],
    table.gen th.center,
    table.gen td.center {
      text-align: center;
    }
    ::slotted(table) a,
    table.gen a {
      color: var(--k3-sys-color-primary);
      text-decoration: underline;
      text-underline-offset: 0.15em;
    }
    ::slotted(table) a:hover,
    table.gen a:hover {
      text-decoration-thickness: 2px;
    }
    .resource {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }
    .ms,
    [data-k3-icon] {
      font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
      font-feature-settings: 'liga';
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    }
    ::slotted(table) .ms,
    ::slotted(table) [data-k3-icon] {
      font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
      font-feature-settings: 'liga';
    }
    .resource .ms,
    ::slotted(table) .resource .ms {
      font-family: 'Material Symbols Rounded', sans-serif;
      font-size: 1.25rem;
      color: var(--k3-sys-color-on-surface-variant);
      font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    }
    .k3-status,
    ::slotted(.k3-status) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-height: 2rem;
      padding: 0 1rem;
      border-radius: var(--k3-sys-shape-corner-small);
      font-size: var(--k3-sys-typescale-label-large-size);
      font-weight: 500;
      line-height: 1.25;
      white-space: nowrap;
    }
    .k3-status--available,
    ::slotted(.k3-status--available) {
      background: var(--k3-sys-color-tertiary-container);
      color: var(--k3-sys-color-on-tertiary-container);
    }
    .k3-status--unavailable,
    ::slotted(.k3-status--unavailable) {
      background: var(--k3-sys-color-surface-container-highest);
      color: var(--k3-sys-color-on-surface-variant);
    }
    .caption {
      padding: 0.75rem var(--k3-table-pad-inline);
      font-size: var(--k3-sys-typescale-label-large-size);
      color: var(--k3-sys-color-on-surface-variant);
    }

    /* Sticky header */
    :host([sticky-header]) ::slotted(table) thead th,
    :host([sticky-header]) table.gen thead th {
      position: sticky;
      top: 0;
      z-index: 2;
    }

    /* Frozen leading columns — offsets via --k3-table-sticky-left-* on cells */
    :host([sticky-cols]) th.sticky-col,
    :host([sticky-cols]) td.sticky-col {
      position: sticky;
      left: var(--k3-table-sticky-left, 0);
      z-index: 1;
      background: var(--k3-table-sticky-bg);
    }
    :host([sticky-cols]) thead th.sticky-col {
      z-index: 3;
      background: var(--k3-table-sticky-header-bg);
    }
    :host([sticky-cols][scrolled-x]) th.sticky-col,
    :host([sticky-cols][scrolled-x]) td.sticky-col {
      box-shadow: 1px 0 0 var(--k3-sys-color-outline-variant);
    }

    /* Selection */
    table.gen tbody tr[aria-selected='true'] {
      background: var(--k3-sys-color-secondary-container);
      color: var(--k3-sys-color-on-secondary-container);
    }
    table.gen tbody tr[aria-selected='true']:hover {
      background: var(--k3-sys-color-secondary-container);
    }
    .sel-cell {
      width: 3rem;
      min-width: 3rem;
      max-width: 3rem;
      text-align: center;
      padding-inline: 0.5rem;
    }
    .sel-cell k3-checkbox {
      vertical-align: middle;
    }

    /* Sortable headers */
    .sort-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      margin: 0;
      min-height: 2rem;
      padding: 0 0.5rem;
      border: 0;
      border-radius: var(--k3-sys-shape-corner-full, 999px);
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
      text-align: inherit;
      max-width: 100%;
    }
    th.end .sort-btn {
      flex-direction: row-reverse;
    }
    .sort-btn:focus-visible {
      outline: 2px solid var(--k3-sys-color-secondary);
      outline-offset: 2px;
    }
    .sort-icon {
      display: inline-grid;
      place-items: center;
      width: 1.125rem;
      height: 1.125rem;
      overflow: hidden;
      font-family: 'Material Symbols Rounded', sans-serif;
      font-size: 1.125rem;
      line-height: 1;
      opacity: 0;
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20;
      transition:
        opacity var(--k3-sys-motion-duration-effects-short, 200ms)
          var(--k3-sys-motion-easing-effects, ease),
        transform var(--k3-sys-motion-duration-effects-short, 200ms)
          var(--k3-sys-motion-easing-effects, ease);
    }
    .sort-btn:hover .sort-icon,
    .sort-btn:focus-visible .sort-icon {
      opacity: 0.6;
    }
    .sort-btn[data-active] {
      color: var(--k3-sys-color-on-surface);
    }
    .sort-btn[data-active] .sort-icon {
      opacity: 1;
    }
    .sort-icon.desc {
      transform: rotate(180deg);
    }

    /* Virtualization spacers */
    .virt-spacer td {
      padding: 0 !important;
      border: 0 !important;
      height: var(--k3-table-virt-pad, 0);
      line-height: 0;
      font-size: 0;
    }

    .footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: var(--k3-sys-spacing-space200, 1rem);
      padding: 0.75rem var(--k3-table-pad-inline);
      border-block-start: 1px solid var(--k3-sys-color-outline-variant);
      background: var(--k3-sys-color-surface);
    }
    .footer:not(.has) {
      display: none;
    }
    .page-meta {
      margin-inline-end: auto;
      font-size: var(--k3-sys-typescale-label-large-size);
      color: var(--k3-sys-color-on-surface-variant);
    }

    .pager {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--k3-sys-spacing-space50, 0.25rem);
    }
    .pager-nav,
    .pager-page {
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 2.5rem;
      height: 2.5rem;
      margin: 0;
      padding: 0 var(--k3-sys-spacing-space100, 0.5rem);
      border: 0;
      border-radius: var(--k3-sys-shape-corner-full, 999px);
      background: transparent;
      color: var(--k3-sys-color-on-surface);
      font: inherit;
      font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
      font-weight: var(--k3-sys-typescale-label-large-weight, 500);
      cursor: pointer;
    }
    .pager-nav:disabled,
    .pager-page:disabled {
      opacity: 0.38;
      cursor: default;
    }
    .pager-page.current {
      background: var(--k3-sys-color-secondary-container);
      color: var(--k3-sys-color-on-secondary-container);
    }
    .pager-ellipsis {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.5rem;
      color: var(--k3-sys-color-on-surface-variant);
    }
    .pager-nav .ms,
    .pager-nav [data-k3-icon] {
      display: inline-grid;
      place-items: center;
      width: 1.25rem;
      height: 1.25rem;
      overflow: hidden;
      font-family: 'Material Symbols Rounded', sans-serif;
      font-size: 1.25rem;
      line-height: 1;
      font-feature-settings: 'liga';
    }
  `,
];
