import { css } from 'lit';

/**
 * Styles for `k3-chart` — plot chrome, legend pills, tooltip, sr-only table.
 */
export const chartStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow: visible;
    color: var(--k3-sys-color-on-surface);
    --k3-chart-height: 260px;
    --k3-chart-spark-height: 40px;
    --k3-chart-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    --k3-chart-donut-size: 220px;
  }

  :host([type='sparkline']) {
    display: block;
    width: 100%;
    max-width: 100%;
    min-width: 0;
  }

  .frame {
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space200, 0.75rem);
    min-width: 0;
  }

  :host([variant='outlined']) .frame,
  :host([variant='filled']) .frame {
    padding: var(--k3-sys-spacing-space300, 1rem);
    border-radius: var(--k3-chart-radius);
  }

  :host([variant='outlined']) .frame {
    border: 1px solid var(--k3-sys-color-outline-variant);
    background: var(--k3-sys-color-surface);
  }

  :host([variant='filled']) .frame {
    background: var(--k3-sys-color-surface-container-low);
  }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--k3-sys-spacing-space200, 0.75rem);
  }

  .titles {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
  }

  .title {
    margin: 0;
    font: var(--k3-sys-typescale-title-medium, 500 1rem/1.4 sans-serif);
    color: var(--k3-sys-color-on-surface);
  }

  .desc {
    margin: 0;
    font: var(--k3-sys-typescale-body-medium, 400 0.875rem/1.4 sans-serif);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .legend[data-align='center'] {
    justify-content: center;
  }
  .legend[data-align='end'] {
    justify-content: flex-end;
  }
  .legend[data-align='start'] {
    justify-content: flex-start;
  }

  .legend button {
    display: inline-flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    min-height: 2rem;
    padding-inline: var(--k3-sys-spacing-space150, 0.625rem);
    border-radius: var(--k3-sys-shape-corner-full, 999px);
    background: var(--k3-sys-color-surface-container-high);
    color: var(--k3-sys-color-on-surface);
    font: var(--k3-sys-typescale-label-large, 500 0.875rem/1.2 sans-serif);
  }

  .legend button[aria-pressed='false'] {
    opacity: 0.48;
  }

  .legend button[data-isolate] {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: 1px;
  }

  .marker {
    width: 0.75rem;
    height: 0.75rem;
    flex: none;
  }

  .marker-line {
    width: 1rem;
    height: 0.1875rem;
    border-radius: var(--k3-sys-shape-corner-full, 999px);
  }

  .marker-dot {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: var(--k3-sys-shape-corner-full, 999px);
  }

  .plot {
    position: relative;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    min-height: var(--k3-chart-height);
    outline: none;
    overflow: visible;
    border-radius: var(--k3-sys-shape-corner-large, 1rem);
  }

  :host([type='sparkline']) .plot {
    min-height: var(--k3-chart-spark-height);
    border-radius: var(--k3-sys-shape-corner-small, 0.5rem);
  }

  :host([type='donut']) .plot,
  :host([type='pie']) .plot {
    display: grid;
    place-items: center;
  }

  .plot > svg {
    display: block;
    width: 100%;
    max-width: 100%;
    height: 100%;
    overflow: visible;
  }

  :host([type='donut']) .plot > svg,
  :host([type='pie']) .plot > svg {
    width: var(--k3-chart-donut-size, 220px);
    height: var(--k3-chart-donut-size, 220px);
    max-width: 100%;
  }

  svg.marker {
    display: block;
    width: 0.75rem;
    height: 0.75rem;
    max-width: none;
    flex: none;
  }

  .donut-seg {
    stroke: none;
  }

  .halo-pad {
    fill: color-mix(in srgb, var(--k3-sys-color-on-surface) 12%, transparent);
  }

  .grid {
    stroke: var(--k3-sys-color-outline-variant);
    stroke-width: 1;
    stroke-dasharray: 3 5;
  }

  .axis {
    fill: var(--k3-sys-color-on-surface-variant);
    font: var(--k3-sys-typescale-label-small, 500 0.6875rem/1 sans-serif);
  }

  .cursor {
    stroke: var(--k3-sys-color-outline);
    stroke-width: 1;
    stroke-dasharray: 4 4;
    pointer-events: none;
  }

  .halo {
    fill: none;
    stroke: var(--k3-sys-color-surface);
    stroke-width: 3;
  }

  .plot svg g {
    transition: transform 160ms var(--k3-sys-motion-easing-standard, ease);
  }

  .series-line {
    fill: none;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .series-line[data-dashed] {
    stroke-dasharray: 6 5;
  }

  .dim {
    opacity: 0.22;
  }

  .center {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    text-align: center;
    pointer-events: none;
    gap: 0.125rem;
  }

  .center-value {
    font: var(--k3-sys-typescale-headline-small, 400 1.5rem/1.2 sans-serif);
    color: var(--k3-sys-color-on-surface);
  }

  .center-label {
    font: var(--k3-sys-typescale-label-medium, 500 0.75rem/1.2 sans-serif);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .tooltip {
    position: fixed;
    z-index: 80;
    min-width: 8rem;
    max-width: 16rem;
    padding: var(--k3-sys-spacing-space150, 0.625rem)
      var(--k3-sys-spacing-space200, 0.75rem);
    border-radius: var(--k3-sys-shape-corner-medium, 0.75rem);
    background: var(--k3-sys-color-inverse-surface);
    color: var(--k3-sys-color-inverse-on-surface);
    box-shadow: var(--k3-sys-elevation-level2);
    pointer-events: none;
    font: var(--k3-sys-typescale-label-medium, 500 0.75rem/1.3 sans-serif);
  }

  .tooltip[hidden] {
    display: none;
  }

  .tooltip-title {
    margin: 0 0 0.25rem;
    font-weight: 600;
  }

  .tooltip-row {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }

  @media (prefers-reduced-motion: reduce) {
    .series-line,
    path,
    rect {
      transition: none !important;
    }
  }

  :host([motion='none']) .series-line,
  :host([motion='none']) path {
    transition: none;
  }
`;
