import { css } from 'lit';

/**
 * Number animation — figure, optional star icon, overlapping avatars.
 */
export const numberAnimationStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space200, 1rem);
    box-sizing: border-box;
    vertical-align: middle;
    color: var(--k3-sys-color-on-surface);
    --k3-number-avatar: 2rem;
  }

  .figure {
    display: inline-flex;
    align-items: baseline;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    min-width: 0;
  }

  .icon {
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    align-self: center;
    font-family: var(
      --k3-sys-icon-font,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-size: 1.25rem;
    font-weight: normal;
    font-style: normal;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    white-space: nowrap;
    font-feature-settings: 'liga';
    font-variation-settings:
      'FILL' 1,
      'wght' var(--k3-sys-icon-wght, 400),
      'GRAD' var(--k3-sys-icon-grad, 0),
      'opsz' var(--k3-sys-icon-opsz, 24);
    color: var(--k3-sys-color-primary);
  }

  .icon[data-k3-icon]::before {
    content: attr(data-k3-icon);
    font-family: inherit;
    font-size: inherit;
    font-variation-settings: inherit;
    font-feature-settings: 'liga';
    line-height: 1;
    speak: never;
  }

  .value {
    margin: 0;
    font: var(--k3-sys-typescale-headline-small);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.01em;
  }

  .label {
    margin: 0;
    font: var(--k3-sys-typescale-label-large);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .avatars {
    display: inline-flex;
    flex-direction: row-reverse;
    align-items: center;
    padding-inline-start: calc(var(--k3-number-avatar) * 0.28);
  }

  .avatar,
  .avatar-link {
    display: block;
    width: var(--k3-number-avatar);
    height: var(--k3-number-avatar);
    margin-inline-start: calc(var(--k3-number-avatar) * -0.28);
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    border: 2px solid var(--k3-sys-color-surface);
    box-shadow: var(--k3-sys-elevation-level1);
    overflow: hidden;
    background: var(--k3-sys-color-surface-container-high);
    flex-shrink: 0;
  }

  .avatar-link {
    text-decoration: none;
    color: inherit;
  }

  .avatar-link:focus-visible {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: 2px;
  }

  .avatar img,
  .avatar-link img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;
