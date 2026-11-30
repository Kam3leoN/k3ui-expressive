import { html, css } from 'lit';
import { state } from 'lit/decorators.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';

/**
 * Content panel for a `k3-step` — API aligned with M3E `m3e-step-panel`
 * (@see https://matraic.github.io/m3e/#/components/stepper.html).
 *
 * Slots: default content · `actions`.
 */
export class K3StepPanel extends K3Element {
  static override styles = [
    hostReset,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none !important;
      }
      :host([data-vertical]) {
        margin-inline-start: calc(
          var(--k3-step-padding, 1.5rem) + (var(--k3-step-icon-size, 1.5rem) / 2)
        );
        padding-inline-start: var(--k3-sys-spacing-space300, 1.5rem);
      }
      :host([data-vertical]:not([data-last])) {
        border-inline-start-width: var(--k3-step-divider-thickness, 1px);
        border-inline-start-style: solid;
        border-inline-start-color: var(--k3-step-divider-color, var(--k3-sys-color-outline));
      }
      .content {
        contain: layout style paint;
        display: flex;
        flex-direction: column;
        padding: var(--k3-step-panel-padding, 1rem 1.5rem 1.5rem 1.5rem);
        row-gap: var(--k3-step-panel-spacing, var(--k3-sys-spacing-space100, 0.5rem));
        font-size: var(--k3-sys-typescale-body-large-size, 1rem);
        line-height: var(--k3-sys-typescale-body-large-line-height, 1.5rem);
      }
      ::slotted([slot='actions']) {
        flex: none;
        display: flex;
        align-items: center;
        gap: var(--k3-sys-spacing-space100, 0.5rem);
        min-height: var(--k3-step-panel-actions-height, 3rem);
      }
      ::slotted([slot='actions'][end]) {
        justify-content: flex-end;
      }
    `,
  ];

  /** @internal — driven by owning stepper. */
  @state() active = false;

  /** @internal */
  setLayoutFlags(flags: { vertical: boolean; last: boolean }): void {
    this.toggleAttribute('data-vertical', flags.vertical);
    this.toggleAttribute('data-last', flags.last);
  }

  override connectedCallback(): void {
    this.slot = 'panel';
    super.connectedCallback();
    this.setAttribute('role', 'tabpanel');
    this.hidden = !this.active;
  }

  override updated(): void {
    this.hidden = !this.active;
    this.toggleAttribute('data-active', this.active);
  }

  override render() {
    return html`
      <div class="content" part="content">
        <div part="body"><slot></slot></div>
        <slot name="actions"></slot>
      </div>
    `;
  }
}

export default K3StepPanel;

if (!customElements.get('k3-step-panel')) {
  customElements.define('k3-step-panel', K3StepPanel);
}
