import { html, css, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';

/**
 * Compatibility wrapper — `k3-form-field` stacks an external label, a slotted
 * control, and supporting / error text.
 *
 * Prefer `k3-text-field` (`label`, `supporting-text`, `error`) when the control
 * already owns its label. Checkbox and switch expose a slotted label.
 *
 * @example
 * ```html
 * <k3-text-field label="Email" supporting-text="Work address"></k3-text-field>
 * ```
 */
export class K3FormField extends K3Element {
  static override styles = [
    hostReset,
    css`
      :host {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: var(--k3-sys-spacing-space100, 0.5rem);
        width: 100%;
        max-width: 28rem;
      }

      :host([disabled]) {
        opacity: 0.38;
        pointer-events: none;
      }

      .label {
        color: var(--k3-sys-color-on-surface);
        font-size: var(--k3-sys-typescale-body-medium-size);
        line-height: var(--k3-sys-typescale-body-medium-line-height);
        font-weight: var(--k3-sys-typescale-body-medium-emphasized-weight, 500);
        letter-spacing: var(--k3-sys-typescale-body-medium-tracking, 0.015625rem);
      }

      .control {
        min-width: 0;
      }

      ::slotted(k3-text-field),
      ::slotted(k3-textarea),
      ::slotted(k3-select),
      ::slotted(k3-pin-field),
      ::slotted(k3-date-field),
      ::slotted(k3-checkbox),
      ::slotted(k3-switch) {
        display: block;
        width: 100%;
        max-width: none;
      }

      .supporting {
        padding-inline: var(--k3-sys-spacing-space100, 0.5rem);
        color: var(--k3-sys-color-on-surface-variant);
        font-size: var(--k3-sys-typescale-body-small-size);
        line-height: var(--k3-sys-typescale-body-small-line-height);
      }

      .supporting.error {
        color: var(--k3-sys-color-error);
      }

      :host([data-error]) .label {
        color: var(--k3-sys-color-error);
      }
    `,
  ];

  /** Visible label above the control. */
  @property() label = '';
  @property({ attribute: 'supporting-text' }) supportingText = '';
  @property() error = '';
  @property({ type: Boolean, reflect: true }) disabled = false;

  private get supporting(): string {
    return this.error || this.supportingText;
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.toggleAttribute('data-error', !!this.error);
  }

  override render() {
    return html`
      ${this.label
        ? html`<label class="label" part="label" id="ff-label">${this.label}</label>`
        : nothing}
      <div
        class="control"
        part="control"
        aria-labelledby=${ifDefined(this.label ? 'ff-label' : undefined)}
        aria-describedby=${ifDefined(this.supporting ? 'ff-supporting' : undefined)}
      >
        <slot></slot>
      </div>
      ${this.supporting
        ? html`<div
            class="supporting ${this.error ? 'error' : ''}"
            part="supporting"
            id="ff-supporting"
            role=${ifDefined(this.error ? 'alert' : undefined)}
          >
            ${this.supporting}
          </div>`
        : nothing}
    `;
  }
}

export default K3FormField;

if (!customElements.get('k3-form-field')) {
  customElements.define('k3-form-field', K3FormField);
}
