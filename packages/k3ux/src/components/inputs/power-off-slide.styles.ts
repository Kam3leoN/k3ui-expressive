import { css } from 'lit';

export const powerOffSlideStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    width: 14rem;
    max-width: 100%;
    --k3-power-off-track: var(--k3-sys-color-secondary-container);
    --k3-power-off-on-track: var(--k3-sys-color-on-secondary-container);
    --k3-power-off-thumb: var(--k3-sys-color-surface);
    --k3-power-off-icon: var(--k3-sys-color-error);
    --k3-power-off-radius: var(--k3-sys-shape-corner-full, 9999px);
  }

  .wrap {
    width: 100%;
  }

  .status {
    text-align: center;
    font-weight: 300;
    font-size: var(--k3-sys-typescale-title-medium-size, 1rem);
    color: var(--k3-sys-color-on-surface);
    padding: var(--k3-sys-spacing-space200, 1rem) 0;
  }

  .track {
    position: relative;
    height: 3.5rem;
    overflow: hidden;
    border-radius: var(--k3-power-off-radius);
    border: 1px solid color-mix(in srgb, var(--k3-sys-color-outline) 24%, transparent);
    background: var(--k3-power-off-track);
  }

  .label-clip {
    position: absolute;
    inset: 0;
    left: 2.5rem;
    z-index: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    pointer-events: none;
  }

  .label {
    position: relative;
    width: 100%;
    text-align: center;
    user-select: none;
    -webkit-user-select: none;
    font-size: var(--k3-sys-typescale-body-large-size, 1rem);
    color: var(--k3-power-off-on-track);
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--k3-power-off-on-track) 35%, transparent) 0%,
      var(--k3-power-off-on-track) 45%,
      var(--k3-power-off-on-track) 55%,
      color-mix(in srgb, var(--k3-power-off-on-track) 35%, transparent) 100%
    );
    background-size: 200% 100%;
    background-position: var(--x, 100%) 0;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .thumb {
    position: absolute;
    top: 0.25rem;
    left: 0.25rem;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 3rem;
    height: 3rem;
    border-radius: var(--k3-power-off-radius);
    background: var(--k3-power-off-thumb);
    box-shadow: var(--k3-sys-elevation-level1);
    cursor: grab;
    touch-action: none;
    color: var(--k3-power-off-icon);
    outline: none;
    will-change: transform;
  }

  .thumb:active {
    cursor: grabbing;
  }

  .thumb:focus-visible {
    outline: 2px solid var(--k3-sys-color-primary);
    outline-offset: 2px;
  }

  .thumb[aria-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .thumb .ms,
  .thumb [data-k3-icon] {
    font-size: 2rem;
    width: 2rem;
    height: 2rem;
    line-height: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .label {
      color: var(--k3-power-off-on-track);
      background: none;
      -webkit-background-clip: unset;
      background-clip: unset;
    }
  }
`;
