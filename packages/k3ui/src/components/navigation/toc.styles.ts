import { css } from 'lit';

export const tocStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-width: 0;
    --k3-toc-sticky-offset: 1rem;
    --k3-toc-max-height: min(70dvh, 32rem);
    --k3-toc-rail: 1.25rem;
  }

  :host([sticky]) {
    position: sticky;
    inset-block-start: var(--k3-toc-sticky-offset);
    align-self: start;
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space150, 0.75rem);
    box-sizing: border-box;
    padding: var(--k3-sys-spacing-space200, 1rem) var(--k3-sys-spacing-space150, 0.75rem);
    border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    background: var(--k3-sys-color-surface-container-highest);
    color: var(--k3-sys-color-on-surface);
    overflow: visible;
  }

  .head {
    display: flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    min-width: 0;
  }

  .progress {
    flex: none;
    width: 1.25rem;
    height: 1.25rem;
  }

  .progress-track {
    fill: none;
    stroke: var(--k3-sys-color-outline-variant);
    stroke-width: 2.5;
  }

  .progress-value {
    fill: none;
    stroke: var(--k3-sys-color-primary);
    stroke-width: 2.5;
    stroke-linecap: round;
    transform: rotate(-90deg);
    transform-origin: 50% 50%;
  }

  .kicker {
    margin: 0;
    flex: 1;
    min-width: 0;
    font: var(--k3-sys-typescale-title-small, 500 0.875rem/1.25rem sans-serif);
    color: var(--k3-sys-color-on-surface);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .percent {
    margin: 0;
    flex: none;
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-label-medium-size, 0.75rem);
    line-height: var(--k3-sys-typescale-label-medium-line-height, 1rem);
    font-weight: var(--k3-sys-typescale-label-medium-emphasized-weight, 700);
    letter-spacing: var(--k3-sys-typescale-label-medium-emphasized-tracking, 0.03125rem);
    color: var(--k3-sys-color-on-surface);
    font-variant-numeric: tabular-nums;
  }

  .body {
    position: relative;
    min-width: 0;
  }

  .rail {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    width: var(--k3-toc-rail);
    height: 100%;
    pointer-events: none;
    overflow: visible;
  }

  .rail path {
    fill: none;
    stroke: var(--k3-sys-color-outline-variant);
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    list-style: none;
    max-block-size: var(--k3-toc-max-height);
    overflow-y: auto;
    --k3-scroll-track-inset: 0;
    margin: 0;
    padding: 0;
  }

  .list li {
    display: grid;
    grid-template-columns: var(--k3-toc-rail) minmax(0, 1fr);
    align-items: center;
    gap: 0.35rem;
  }

  .stop {
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    width: 0.625rem;
    height: 0.625rem;
    margin-inline: auto;
    border-radius: var(--k3-sys-shape-corner-full, 999px);
    border: 2px solid var(--k3-sys-color-outline);
    background: var(--k3-sys-color-surface-container-highest);
    transform-origin: center;
    transition:
      width var(--k3-sys-motion-duration-spatial-fast, 350ms)
        var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9)),
      height var(--k3-sys-motion-duration-spatial-fast, 350ms)
        var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9)),
      border-color var(--k3-sys-motion-duration-effects-fast, 150ms)
        var(--k3-sys-motion-easing-effects-fast, ease),
      background-color var(--k3-sys-motion-duration-effects-fast, 150ms)
        var(--k3-sys-motion-easing-effects-fast, ease);
  }

  .stop[data-active],
  .stop[data-leaving] {
    width: 1.125rem;
    height: 1.125rem;
    border-color: transparent;
    border-radius: 0;
    background: transparent;
  }

  .stop svg {
    display: block;
    width: 100%;
    height: 100%;
    transform-origin: center;
  }

  .stop[data-enter] svg {
    animation: k3-toc-stop-in var(--k3-sys-motion-duration-spatial-fast, 350ms)
      var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9)) both;
  }

  .stop[data-leaving] svg {
    animation: k3-toc-stop-out var(--k3-sys-motion-duration-spatial-fast, 350ms)
      var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9)) both;
  }

  @keyframes k3-toc-stop-in {
    from {
      transform: rotate(-180deg) scale(0.45);
      opacity: 0.35;
    }
    to {
      transform: rotate(0deg) scale(1);
      opacity: 1;
    }
  }

  @keyframes k3-toc-stop-out {
    from {
      transform: rotate(0deg) scale(1);
      opacity: 1;
    }
    to {
      transform: rotate(180deg) scale(0.45);
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .stop,
    .stop svg {
      transition: none;
      animation: none;
    }
  }

  .link {
    display: block;
    box-sizing: border-box;
    width: 100%;
    margin: 0;
    padding: 0.4rem 0.5rem;
    border: 0;
    border-radius: var(--k3-sys-shape-corner-medium, 0.75rem);
    background: transparent;
    color: var(--k3-sys-color-on-surface-variant);
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    position: relative;
    z-index: 0;
    transition:
      background-color var(--k3-sys-motion-duration-effects-short, 200ms)
        var(--k3-sys-motion-easing-effects, ease),
      color var(--k3-sys-motion-duration-effects-short, 200ms)
        var(--k3-sys-motion-easing-effects, ease);
  }

  .link:hover {
    color: var(--k3-sys-color-on-surface);
    background: color-mix(in srgb, var(--k3-sys-color-on-surface) 6%, transparent);
  }

  .link.k3-focus-ring {
    --k3-focus-ring-color: var(--k3-sys-color-secondary);
  }

  .link:focus-visible {
    z-index: 2;
  }

  .link[aria-current='location'] {
    color: var(--k3-sys-color-primary);
    background: transparent;
    font-weight: 600;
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

  .link--level-2 {
    padding-inline-start: 0.85rem;
    font-weight: 400;
  }

  .link--level-3 {
    padding-inline-start: 1.25rem;
    font-size: 0.8125rem;
    font-weight: 400;
  }

  .empty {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--k3-sys-color-on-surface-variant);
  }

  .back {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    align-self: start;
    min-height: 2rem;
    margin: 0;
    padding: 0.25rem 0.65rem 0.25rem 0.4rem;
    border: 0;
    border-radius: var(--k3-sys-shape-corner-full, 999px);
    background: var(--k3-sys-color-surface-container-high);
    color: var(--k3-sys-color-on-surface);
    font: var(--k3-sys-typescale-label-large, 500 0.875rem/1.25rem sans-serif);
    cursor: pointer;
  }

  .back .ms {
    display: inline-grid;
    place-items: center;
    width: 1.125rem;
    height: 1.125rem;
    overflow: hidden;
    font-family: 'Material Symbols Rounded', sans-serif;
    font-size: 1.125rem;
    line-height: 1;
    font-feature-settings: 'liga';
  }
`;
