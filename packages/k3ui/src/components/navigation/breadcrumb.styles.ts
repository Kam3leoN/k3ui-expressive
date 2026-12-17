import { css } from 'lit';

export const breadcrumbStyles = css`
  :host {
    display: block;
    position: relative;
    z-index: 1;
  }

  nav {
    display: block;
  }

  .breadcrumb__list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    list-style: none;
    margin: 0;
    padding: 0;
    gap: 0;
  }

  .breadcrumb__item {
    display: inline-flex;
    align-items: center;
  }

  .breadcrumb__item--sep {
    pointer-events: none;
  }

  .breadcrumb__link {
    display: inline-flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space75, 0.375rem);
    font-family: var(--k3-ref-typeface-plain);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
    transition:
      color var(--k3-sys-motion-duration-effects-short, 200ms)
        var(--k3-sys-motion-easing-effects, ease),
      background-color var(--k3-sys-motion-duration-effects-short, 200ms)
        var(--k3-sys-motion-easing-effects, ease);
    color: var(--k3-sys-color-on-surface);
    text-decoration: none;
    padding: var(--k3-sys-spacing-space75, 0.375rem) var(--k3-sys-spacing-space100, 0.5rem);
    border-radius: var(--k3-sys-shape-corner-extra-small, 4px);
    border: none;
    background: transparent;
    cursor: pointer;
    font: inherit;
  }

  .breadcrumb__link:hover {
    color: var(--k3-sys-color-primary);
  }

  .breadcrumb__link:focus-visible {
    outline: 2px solid var(--k3-sys-color-outline);
    outline-offset: 2px;
  }

  .breadcrumb__link--current {
    color: var(--k3-sys-color-on-primary-container);
    background-color: var(--k3-sys-color-primary-container);
    font-weight: 600;
  }

  a.breadcrumb__link--current {
    cursor: pointer;
  }

  span.breadcrumb__link--current {
    cursor: default;
    pointer-events: none;
  }

  :host([variant='tonal']) .breadcrumb__link--current {
    color: var(--k3-sys-color-on-secondary-container);
    background-color: var(--k3-sys-color-secondary-container);
  }

  :host([variant='filled']) .breadcrumb__link--current {
    color: var(--k3-sys-color-on-primary);
    background-color: var(--k3-sys-color-primary);
  }

  /* Clean — text trail, no current pill, emphasized chevron */
  :host([variant='clean']) .breadcrumb__link {
    padding-inline: var(--k3-sys-spacing-space50, 0.25rem);
    background: transparent;
  }

  :host([variant='clean']) .breadcrumb__link--current {
    color: var(--k3-sys-color-on-surface);
    background: transparent;
    font-weight: var(--k3-sys-typescale-label-large-weight-emphasized, 700);
  }

  :host([variant='clean']) .breadcrumb__separator--emphasized,
  :host([variant='clean']) .breadcrumb__icon--emphasized {
    color: var(--k3-sys-color-on-surface-variant);
    font-size: 1.25rem;
    width: 1.25rem;
    height: 1.25rem;
    font-variation-settings:
      'FILL' 0,
      'wght' 600,
      'GRAD' 0,
      'opsz' 24;
  }

  .breadcrumb__icon {
    flex-shrink: 0;
    display: inline-grid;
    place-items: center;
    width: 1rem;
    height: 1rem;
    font-size: 1rem;
    line-height: 1;
    font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
    font-variation-settings:
      'FILL' 0,
      'wght' 400,
      'GRAD' 0,
      'opsz' 20;
  }

  .breadcrumb__separator {
    display: inline-flex;
    align-items: center;
    color: var(--k3-sys-color-outline-variant);
    padding: 0 var(--k3-sys-spacing-space50, 0.25rem);
    font-size: 0.9em;
  }

  .breadcrumb__ellipsis {
    color: var(--k3-sys-color-on-surface-variant);
    padding: 0 var(--k3-sys-spacing-space50, 0.25rem);
    user-select: none;
  }

  :host([size='sm']) .breadcrumb__link,
  :host([size='sm']) .breadcrumb__link--current {
    padding: var(--k3-sys-spacing-space50, 0.25rem) var(--k3-sys-spacing-space75, 0.375rem);
    font-size: var(--k3-sys-typescale-label-small-size, 0.6875rem);
  }

  :host([size='sm']) .breadcrumb__icon {
    width: 0.875rem;
    height: 0.875rem;
    font-size: 0.875rem;
  }

  :host([size='lg']) .breadcrumb__link,
  :host([size='lg']) .breadcrumb__link--current {
    padding: var(--k3-sys-spacing-space100, 0.5rem) var(--k3-sys-spacing-space150, 0.75rem);
    font-size: var(--k3-sys-typescale-title-small-size, 0.875rem);
  }

  :host([size='lg']) .breadcrumb__icon {
    width: 1.125rem;
    height: 1.125rem;
    font-size: 1.125rem;
  }

  /* ── Metro — labels above a transit line ───────────────────────────────── */

  .breadcrumb__metro {
    display: flex;
    align-items: stretch;
    list-style: none;
    margin: 0;
    padding: var(--k3-sys-spacing-space100, 0.5rem) 0
      var(--k3-sys-spacing-space200, 1rem);
    gap: 0;
    width: 100%;
  }

  .breadcrumb__metro-step {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    display: flex;
  }

  .breadcrumb__metro-step-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    text-decoration: none;
    color: var(--k3-sys-color-on-surface-variant);
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
    cursor: pointer;
  }

  .breadcrumb__metro-step-btn:focus-visible {
    outline: 2px solid var(--k3-sys-color-outline);
    outline-offset: 2px;
    border-radius: var(--k3-sys-shape-corner-extra-small, 4px);
  }

  .breadcrumb__metro-label {
    text-align: center;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .breadcrumb__metro-step--current .breadcrumb__metro-label {
    color: var(--k3-sys-color-on-surface);
    font-weight: var(--k3-sys-typescale-label-large-weight-emphasized, 700);
  }

  .breadcrumb__metro-step--past .breadcrumb__metro-label {
    color: var(--k3-sys-color-on-surface-variant);
  }

  /* Track segment: line through the node row */
  .breadcrumb__metro-step::before,
  .breadcrumb__metro-step::after {
    content: '';
    position: absolute;
    top: calc(100% - 0.375rem);
    height: 0.1875rem; /* 3dp */
    background: var(--k3-sys-color-primary);
    z-index: 0;
  }

  .breadcrumb__metro-step::before {
    inset-inline-start: 0;
    inset-inline-end: 50%;
  }

  .breadcrumb__metro-step::after {
    inset-inline-start: 50%;
    inset-inline-end: 0;
  }

  .breadcrumb__metro-step:first-child::before {
    content: none;
  }

  .breadcrumb__metro-step:last-child::after {
    content: none;
  }

  /* Segment into current / future is muted */
  .breadcrumb__metro-step--current::before,
  .breadcrumb__metro-step--future::before,
  .breadcrumb__metro-step--future::after,
  .breadcrumb__metro-step--current::after {
    background: color-mix(
      in srgb,
      var(--k3-sys-color-primary) 35%,
      var(--k3-sys-color-surface-container-highest)
    );
  }

  .breadcrumb__metro-step--past::before,
  .breadcrumb__metro-step--past::after {
    background: var(--k3-sys-color-primary);
  }

  .breadcrumb__metro-node {
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: var(--k3-sys-shape-corner-full, 999px);
    background: var(--k3-sys-color-primary);
    border: 2px solid var(--k3-sys-color-primary);
    flex-shrink: 0;
  }

  .breadcrumb__metro-step--current .breadcrumb__metro-node {
    background: color-mix(
      in srgb,
      var(--k3-sys-color-primary) 28%,
      var(--k3-sys-color-surface)
    );
    border-color: var(--k3-sys-color-primary);
  }

  .breadcrumb__metro-step--future .breadcrumb__metro-node {
    background: var(--k3-sys-color-surface-container-highest);
    border-color: color-mix(
      in srgb,
      var(--k3-sys-color-primary) 40%,
      var(--k3-sys-color-outline-variant)
    );
  }
`;
