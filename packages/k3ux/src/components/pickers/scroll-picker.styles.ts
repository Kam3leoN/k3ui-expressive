import { css } from 'lit';

export const scrollPickerStyles = css`
  :host {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--k3-sys-spacing-space300, 1.5rem);
    font-family: var(--k3-ref-typeface-brand, system-ui, sans-serif);
    color: var(--k3-sys-color-on-surface);
  }

  .preview {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    padding: var(--k3-sys-spacing-space100, 0.5rem) var(--k3-sys-spacing-space200, 1rem);
    border-radius: var(--k3-sys-shape-corner-full, 999px);
    background: var(--k3-sys-color-surface-container-high);
    min-height: 2.5rem;
  }

  :host([saved]) .preview {
    background: var(--k3-sys-color-primary-container);
    color: var(--k3-sys-color-on-primary-container);
  }

  .preview-char {
    font-size: var(--k3-sys-typescale-title-large-size, 1.375rem);
    font-weight: 600;
    min-width: 1ch;
    text-align: center;
  }

  .wheels {
    display: flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space200, 1rem);
  }

  :host([size='xs']) .wheels,
  :host([size='sm']) .wheels {
    gap: var(--k3-sys-spacing-space100, 0.5rem);
  }

  .column {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  /* Field chrome comes from k3-scroll-wheel size tokens (surface-container-lowest). */
  k3-scroll-wheel {
    --k3-scroll-wheel-container: var(--k3-sys-color-surface-container-lowest);
  }

  .submit {
    appearance: none;
    border: 0;
    margin: 0;
    min-height: 2.5rem;
    padding: 0 var(--k3-sys-spacing-space300, 1.5rem);
    border-radius: var(--k3-sys-shape-corner-full, 999px);
    background: var(--k3-sys-color-primary);
    color: var(--k3-sys-color-on-primary);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .submit--saved {
    background: var(--k3-sys-color-secondary-container);
    color: var(--k3-sys-color-on-secondary-container);
  }
`;
