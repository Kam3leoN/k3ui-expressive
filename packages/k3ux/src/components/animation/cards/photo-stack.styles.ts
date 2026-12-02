import { css } from 'lit';

export const photoStackStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    width: var(--k3-photo-stack-width, 14rem);
    height: var(--k3-photo-stack-height, 18rem);
    user-select: none;
    -webkit-user-select: none;
  }

  .stack {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .card {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    border: 1px solid color-mix(in srgb, var(--k3-sys-color-outline) 16%, transparent);
    background: var(--k3-sys-color-surface);
    box-shadow: var(--k3-sys-elevation-level2);
    transform-origin: center center;
    will-change: transform;
    outline: none;
  }

  .card.is-front {
    cursor: grab;
  }

  .card.is-front:active {
    cursor: grabbing;
  }

  .card:focus-visible {
    outline: 2px solid var(--k3-sys-color-primary);
    outline-offset: 2px;
  }

  .card img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    pointer-events: none;
  }

  .caption {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: var(--k3-sys-spacing-space200, 1rem);
    color: #fff;
    background: linear-gradient(to top, rgb(0 0 0 / 0.6), transparent);
    transition: opacity 160ms ease;
  }

  .caption.is-hidden {
    opacity: 0;
  }

  .caption .name {
    font-weight: 600;
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
  }

  .caption .role {
    font-size: var(--k3-sys-typescale-label-small-size, 0.6875rem);
    opacity: 0.85;
  }

  .veil {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: var(--k3-sys-color-surface);
  }
`;
