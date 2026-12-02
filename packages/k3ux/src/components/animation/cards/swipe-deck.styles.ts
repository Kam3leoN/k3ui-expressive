import { css } from 'lit';

export const swipeDeckStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    width: 100%;
    max-width: var(--k3-swipe-deck-max-width, 22rem);
    outline: none;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }

  :host(:focus-visible) .deck {
    outline: 2px solid var(--k3-sys-color-primary);
    outline-offset: 4px;
    border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
  }

  :host([disabled]) {
    pointer-events: none;
    opacity: 0.56;
  }

  slot[name='card'] {
    display: none;
  }

  .deck {
    position: relative;
    width: 100%;
    height: var(--k3-swipe-deck-height, 28rem);
  }

  .card {
    position: absolute;
    inset-inline: 0;
    top: 0;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    border: 1px solid color-mix(in srgb, var(--k3-sys-color-outline) 16%, transparent);
    background: var(--k3-sys-color-surface-container-high);
    box-shadow: var(--k3-sys-elevation-level2);
    transform-origin: 50% 165%;
    will-change: transform;
    color: var(--k3-sys-color-on-surface);
  }

  .card.is-front {
    cursor: grab;
    box-shadow: var(--k3-sys-elevation-level3);
  }

  .card.is-front.is-dragging {
    cursor: grabbing;
    transition: none !important;
  }

  .card.is-flying {
    pointer-events: none;
  }

  .media {
    flex: 1 1 auto;
    min-height: 0;
    background: var(--k3-sys-color-surface-container);
  }

  .media img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
  }

  .media-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    font-size: var(--k3-sys-typescale-headline-medium-size, 1.75rem);
    font-weight: 600;
    color: var(--k3-sys-color-on-surface-variant);
    background: var(--k3-sys-color-surface-container);
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    padding: var(--k3-sys-spacing-space200, 1rem);
    background: var(--k3-sys-color-surface-container-high);
  }

  .title {
    margin: 0;
    font-size: var(--k3-sys-typescale-title-large-size, 1.375rem);
    font-weight: 600;
    line-height: var(--k3-sys-typescale-title-large-line-height, 1.75rem);
    letter-spacing: var(--k3-sys-typescale-title-large-tracking, 0);
  }

  .text {
    margin: 0;
    font-size: var(--k3-sys-typescale-body-medium-size, 0.875rem);
    line-height: var(--k3-sys-typescale-body-medium-line-height, 1.25rem);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .slot-anchor,
  .slot-host {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
  }

  .slot-host > * {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
    height: 100%;
  }

  .wash {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 80ms linear;
  }

  .wash--right {
    background: color-mix(in srgb, var(--k3-sys-color-tertiary) 28%, transparent);
  }

  .wash--left {
    background: color-mix(in srgb, var(--k3-sys-color-error) 28%, transparent);
  }

  .stamp {
    position: absolute;
    top: var(--k3-sys-spacing-space300, 1.5rem);
    padding: var(--k3-sys-spacing-space100, 0.5rem) var(--k3-sys-spacing-space200, 1rem);
    border: 3px solid currentColor;
    border-radius: var(--k3-sys-shape-corner-small, 0.5rem);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0;
    pointer-events: none;
    transform: rotate(-12deg);
  }

  .stamp--right {
    left: var(--k3-sys-spacing-space200, 1rem);
    color: var(--k3-sys-color-tertiary);
    transform: rotate(-12deg);
  }

  .stamp--left {
    right: var(--k3-sys-spacing-space200, 1rem);
    color: var(--k3-sys-color-error);
    transform: rotate(12deg);
  }

  .empty {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    border: 1px dashed color-mix(in srgb, var(--k3-sys-color-outline) 40%, transparent);
    color: var(--k3-sys-color-on-surface-variant);
    font-size: var(--k3-sys-typescale-body-large-size, 1rem);
    background: var(--k3-sys-color-surface-container-low);
  }
`;
