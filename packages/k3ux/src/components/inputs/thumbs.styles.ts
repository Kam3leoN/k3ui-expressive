import { css } from 'lit';

/**
 * Thumbs — M3 connected button-group shell.
 * Chrome (joins, radii, tonal) comes from `k3-button-group` / `k3-button`.
 */
export const thumbsStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    box-sizing: border-box;
    max-width: 100%;
  }

  :host([disabled]) {
    pointer-events: none;
  }

  k3-button-group {
    max-width: 100%;
  }

  .count {
    margin: 0;
    min-width: 1ch;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.01em;
  }

  .glyph {
    display: inline-grid;
    place-items: center;
    font-family: var(
      --k3-sys-icon-font,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-size: 1.25em;
    font-weight: normal;
    font-style: normal;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    white-space: nowrap;
    font-feature-settings: 'liga';
    font-variation-settings:
      'FILL' 0,
      'wght' var(--k3-sys-icon-wght, 400),
      'GRAD' var(--k3-sys-icon-grad, 0),
      'opsz' var(--k3-sys-icon-opsz, 24);
  }

  k3-button[selected] .glyph {
    font-variation-settings:
      'FILL' 1,
      'wght' var(--k3-sys-icon-wght, 400),
      'GRAD' var(--k3-sys-icon-grad, 0),
      'opsz' var(--k3-sys-icon-opsz, 24);
  }

  .glyph[data-k3-icon]::before {
    content: attr(data-k3-icon);
    font-family: inherit;
    font-size: inherit;
    font-variation-settings: inherit;
    font-feature-settings: 'liga';
    line-height: 1;
    speak: never;
  }
`;
