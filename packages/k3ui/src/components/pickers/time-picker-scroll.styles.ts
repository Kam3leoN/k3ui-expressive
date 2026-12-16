import { css } from 'lit';

/**
 * TimeScroll layout — hour / minute [/ second] wheels + period.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt (TimeScroll layout)
 */
export const timePickerScrollStyles = css`
  :host {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: var(--k3-sys-spacing-space200, 0.75rem);
    box-sizing: border-box;
  }

  .fields {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0;
  }

  .sep {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--k3-sys-spacing-space300, 1.5rem);
    margin-inline: var(--k3-sys-spacing-space50, 0.25rem);
    color: var(--k3-sys-color-on-surface);
    font-family: var(--k3-sys-typescale-display-large-emphasized-font, inherit);
    font-size: var(--k3-sys-typescale-display-large-emphasized-size, 3.5625rem);
    font-weight: var(--k3-sys-typescale-display-large-emphasized-weight, 500);
    line-height: 1;
    user-select: none;
  }

  /* Wheels use default size=xl (100×152, Material 3 Expressive type emphasis). */

  .period {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    padding: var(--k3-sys-spacing-space50, 0.25rem);
    border-radius: var(--k3-sys-shape-corner-small, 0.5rem);
    background: var(--k3-sys-color-surface-container-lowest);
    min-inline-size: 3.25rem;
  }

  .period button {
    appearance: none;
    border: 0;
    margin: 0;
    padding: var(--k3-sys-spacing-space100, 0.5rem);
    border-radius: var(--k3-sys-shape-corner-extra-small, 0.25rem);
    background: transparent;
    color: var(--k3-sys-color-on-surface-variant);
    font: inherit;
    font-size: var(--k3-sys-typescale-title-medium-size, 1rem);
    font-weight: var(--k3-sys-typescale-title-medium-weight, 500);
    cursor: pointer;
  }

  .period button[aria-checked='true'] {
    background: var(--k3-sys-color-tertiary-container);
    color: var(--k3-sys-color-on-tertiary-container);
    font-weight: 700;
  }

  .period button:disabled {
    opacity: var(--k3-sys-state-disabled-opacity, 0.38);
    cursor: default;
  }
`;

