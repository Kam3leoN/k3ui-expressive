import { css } from 'lit';

/** Styles for `k3-stepper` — M3E header / panel layout. */
export const stepperStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    position: relative;
    color: var(--k3-sys-color-on-surface);
  }
  :host([hidden]) {
    display: none !important;
  }

  .header {
    contain: layout style;
  }

  :host(:not([data-vertical])) .header {
    display: flex;
    align-items: flex-start;
    flex-wrap: nowrap;
  }

  :host([data-vertical]) .header {
    display: contents;
  }

  :host([data-vertical]) ::slotted([slot='step']) {
    flex: none;
  }

  .panels {
    min-width: 0;
    position: relative;
  }

  :host([data-vertical]) .panels {
    display: contents;
  }

  :host(:not([data-vertical])) .panels {
    display: block;
  }
`;
