import { css } from 'lit';

/** Styles for 'k3-step' — M3E step indicator + label + connectors. */
export const stepStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    outline: none;
    min-width: 0;
    position: relative;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    -webkit-user-select: none;
  }
  :host([hidden]) {
    display: none !important;
  }

  .base {
    contain: layout style;
    min-width: inherit;
    position: relative;
    border-radius: var(--k3-step-shape, var(--k3-sys-shape-corner-medium, 0.75rem));
    padding: var(--k3-step-padding, var(--k3-sys-spacing-space300, 1.5rem));
  }

  :host([data-vertical]) {
    flex-direction: column;
    flex: none;
  }

  :host(:not([data-vertical])) {
    pointer-events: none;
    flex-direction: row;
    flex: 1 1 auto;
    align-self: stretch;
  }
  :host(:not([data-vertical])) .base {
    pointer-events: auto;
  }

  :host([data-vertical]) .divider,
  :host([data-first]) .divider.start,
  :host([data-last]) .divider.end {
    display: none;
  }

  :host(:not([data-vertical])) .divider {
    flex: 1 1 auto;
    min-width: 2rem;
    position: relative;
    align-self: stretch;
  }
  :host(:not([data-vertical])) .base {
    align-self: stretch;
  }
  :host(:not([data-vertical])) .divider::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    border-bottom-width: var(--k3-step-divider-thickness, 1px);
    border-bottom-style: solid;
    border-bottom-color: var(--k3-step-divider-color, var(--k3-sys-color-outline));
  }
  :host(:not([data-vertical]):not([data-label-below])) .divider::before {
    top: 50%;
  }
  :host(:not([data-vertical])[data-label-below]) .divider::before {
    top: calc(
      var(--k3-step-padding, var(--k3-sys-spacing-space300, 1.5rem)) +
        (var(--k3-step-icon-size, 1.5rem) / 2)
    );
  }

  /* Inset connector stubs on .base (between icon and flex dividers) */
  :host(:not([data-vertical]):not([data-first])) .base::before,
  :host(:not([data-vertical]):not([data-last])) .base::after {
    content: '';
    position: absolute;
    top: 50%;
    border-bottom-width: var(--k3-step-divider-thickness, 1px);
    border-bottom-style: solid;
    border-bottom-color: var(--k3-step-divider-color, var(--k3-sys-color-outline));
  }
  :host(:not([data-vertical]):not([data-first])[data-label-below]) .base::before,
  :host(:not([data-vertical]):not([data-last])[data-label-below]) .base::after {
    top: 0;
    margin-block-start: calc(
      var(--k3-step-padding, 1.5rem) + (var(--k3-step-icon-size, 1.5rem) / 2)
    );
  }

  :host(:not([data-vertical]):not([data-label-below]):not([data-first])) .base::before {
    inset-inline-start: 0;
    inset-inline-end: calc(
      100% - var(--k3-step-padding, 1.5rem) + var(--k3-step-divider-inset, 0.5rem)
    );
  }
  :host(:not([data-vertical]):not([data-label-below]):not([data-last])) .base::after {
    inset-inline-start: calc(
      100% - var(--k3-step-padding, 1.5rem) + var(--k3-step-divider-inset, 0.5rem)
    );
    inset-inline-end: 0;
  }
  :host(:not([data-vertical])[data-label-below]:not([data-first])) .base::before {
    inset-inline-start: 0;
    inset-inline-end: calc(
      50% + (var(--k3-step-icon-size, 1.5rem) / 2) + var(--k3-step-divider-inset, 0.5rem)
    );
  }
  :host(:not([data-vertical])[data-label-below]:not([data-last])) .base::after {
    inset-inline-start: calc(
      50% + (var(--k3-step-icon-size, 1.5rem) / 2) + var(--k3-step-divider-inset, 0.5rem)
    );
    inset-inline-end: 0;
  }

  /* Vertical track segments on the host */
  :host([data-vertical]:not([data-first]))::before,
  :host([data-vertical]:not([data-last]))::after {
    content: '';
    display: block;
    position: absolute;
    inset-inline-start: calc(
      var(--k3-step-padding, 1.5rem) + (var(--k3-step-icon-size, 1.5rem) / 2)
    );
    border-inline-start-width: var(--k3-step-divider-thickness, 1px);
    border-inline-start-style: solid;
    border-inline-start-color: var(--k3-step-divider-color, var(--k3-sys-color-outline));
    width: 0;
  }
  :host([data-vertical]:not([data-first]))::before {
    top: 0;
    bottom: calc(
      100% - var(--k3-step-padding, 1.5rem) + var(--k3-step-divider-inset, 0.5rem)
    );
  }
  :host([data-vertical]:not([data-last]))::after {
    top: calc(
      100% - var(--k3-step-padding, 1.5rem) + var(--k3-step-divider-inset, 0.5rem)
    );
    bottom: 0;
  }

  :host(:not([aria-disabled='true'])) {
    cursor: pointer;
  }

  .icon {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--k3-step-icon-shape, 50%);
    width: var(--k3-step-icon-size, 1.5rem);
    height: var(--k3-step-icon-size, 1.5rem);
    font-family: var(
      --k3-sys-icon-font-family,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-size: var(--k3-step-icon-size, 1.5rem);
    font-weight: var(--k3-sys-icon-weight, 400);
    font-variation-settings:
      'FILL' var(--k3-sys-icon-fill, 0),
      'wght' var(--k3-sys-icon-weight, 400),
      'GRAD' var(--k3-sys-icon-grade, 0),
      'opsz' var(--k3-sys-icon-optical-size, 24);
    line-height: 1;
  }
  .icon .ms,
  .icon [data-k3-icon],
  ::slotted([slot='icon']),
  ::slotted([slot='edit-icon']),
  ::slotted([slot='done-icon']),
  ::slotted([slot='error-icon']) {
    width: 1em;
    font-size: var(--k3-step-icon-size, 1.5rem) !important;
    font-family: inherit;
    line-height: 1;
  }
  .icon .num {
    font-family: var(--k3-ref-typeface-plain, inherit);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    line-height: 1;
  }

  :host(:not([aria-disabled='true'])[selected]) .icon {
    background-color: var(--k3-step-selected-icon-container-color, var(--k3-sys-color-primary));
    color: var(--k3-step-selected-icon-color, var(--k3-sys-color-on-primary));
  }
  :host(:not([aria-disabled='true'])[completed]:not([invalid])) .icon {
    background-color: var(--k3-step-completed-icon-container-color, var(--k3-sys-color-primary));
    color: var(--k3-step-completed-icon-color, var(--k3-sys-color-on-primary));
  }
  :host(:not([aria-disabled='true']):not([selected]):not([completed]):not([invalid])) .icon {
    background-color: var(
      --k3-step-unselected-icon-container-color,
      var(--k3-sys-color-inverse-surface)
    );
    color: var(--k3-step-unselected-icon-color, var(--k3-sys-color-inverse-on-surface));
  }
  :host(:not([aria-disabled='true']):not([selected])[invalid]) .icon {
    color: var(--k3-step-icon-error-color, var(--k3-sys-color-error));
    background-color: transparent;
  }
  :host([aria-disabled='true']) .icon {
    background-color: color-mix(
      in srgb,
      var(--k3-step-disabled-icon-container-color, var(--k3-sys-color-on-surface)) 10%,
      transparent
    );
    color: color-mix(
      in srgb,
      var(--k3-step-disabled-icon-color, var(--k3-sys-color-on-surface)) 38%,
      transparent
    );
  }

  :host(:not([aria-disabled='true'])) .label {
    color: var(--k3-step-label-color, var(--k3-sys-color-on-surface));
  }
  :host(:not([aria-disabled='true']):not([selected])[invalid]) .label {
    color: var(--k3-step-label-error-color, var(--k3-sys-color-error));
  }
  :host([aria-disabled='true']) .label {
    color: color-mix(
      in srgb,
      var(--k3-step-disabled-label-color, var(--k3-sys-color-on-surface)) 38%,
      transparent
    );
  }

  .wrapper {
    display: flex;
    align-items: center;
    height: 100%;
    border-radius: inherit;
    font-size: var(--k3-step-font-size, var(--k3-sys-typescale-title-small-size, 0.875rem));
    font-weight: var(--k3-step-font-weight, var(--k3-sys-typescale-title-small-weight, 500));
    line-height: var(
      --k3-step-line-height,
      var(--k3-sys-typescale-title-small-line-height, 1.25rem)
    );
    letter-spacing: var(
      --k3-step-tracking,
      var(--k3-sys-typescale-title-small-tracking, 0.00625rem)
    );
    gap: var(--k3-step-icon-label-space, var(--k3-sys-spacing-space100, 0.5rem));
    justify-content: flex-start;
  }
  :host(:not([data-vertical])[data-label-below]) .wrapper {
    flex-direction: column;
  }

  .label {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
  }
  :host(:not([data-vertical])[data-label-below]) .label {
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  ::slotted([slot='hint']),
  .hint,
  ::slotted([slot='error']) {
    font-size: var(--k3-step-hint-font-size, var(--k3-sys-typescale-body-small-size, 0.75rem));
    font-weight: var(
      --k3-step-hint-font-weight,
      var(--k3-sys-typescale-body-small-weight, 400)
    );
    line-height: var(
      --k3-step-hint-line-height,
      var(--k3-sys-typescale-body-small-line-height, 1rem)
    );
    letter-spacing: var(
      --k3-step-hint-tracking,
      var(--k3-sys-typescale-body-small-tracking, 0.025rem)
    );
  }
  :host(:not([aria-disabled='true']):not([invalid])) ::slotted([slot='hint']),
  :host(:not([aria-disabled='true']):not([invalid])) .hint {
    color: var(--k3-step-hint-color, var(--k3-sys-color-on-surface-variant));
  }
  :host([aria-disabled='true']) ::slotted([slot='hint']),
  :host([aria-disabled='true']) .hint {
    color: color-mix(
      in srgb,
      var(--k3-step-disabled-hint-color, var(--k3-sys-color-on-surface)) 38%,
      transparent
    );
  }

  .base.k3-state-layer:focus-visible {
    outline: 2px solid var(--k3-sys-color-secondary, Highlight);
    outline-offset: 2px;
  }
`;
