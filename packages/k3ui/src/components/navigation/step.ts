import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element, stateLayerStyles } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { stepStyles } from './step.styles.js';
import type { K3StepPanel } from './step-panel.js';
import type { K3Stepper } from './stepper.js';

let nextStepId = 0;

/**
 * Step header in a 'k3-stepper' — API aligned with Material 3 Expressive 'Material 3'
 * (@see https://Material 3 Expressive.github.io/Material 3 Expressive/#/components/stepper.html).
 *
 * Slots: default label · 'icon' · 'done-icon' · 'edit-icon' · 'error-icon' · 'hint' · 'error'.
 */
export class K3Step extends K3Element {
  static override styles = [hostReset, stateLayerStyles, stepStyles];

  @property({ type: Boolean, reflect: true }) optional = false;
  @property({ type: Boolean, reflect: true }) editable = false;
  @property({ type: Boolean, reflect: true }) completed = false;
  @property({ type: Boolean, reflect: true }) invalid = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) selected = false;
  /** Id of the linked 'k3-step-panel' (Material 3 Expressive 'for'). */
  @property({ attribute: 'for' }) htmlFor = '';

  /** @internal — set by owning stepper. */
  @state() index = -1;

  private readonly onClick = (e: Event) => this.handleClick(e);

  /** Linked panel (via 'for'). */
  get panel(): K3StepPanel | null {
    if (!this.htmlFor) return null;
    const root = this.getRootNode() as Document | ShadowRoot;
    const el =
      (typeof root.getElementById === 'function' ? root.getElementById(this.htmlFor) : null) ??
      document.getElementById(this.htmlFor);
    return el?.localName === 'k3-step-panel' ? (el as K3StepPanel) : null;
  }

  /** Owning stepper. */
  get stepper(): K3Stepper | null {
    return this.closest('k3-stepper') as K3Stepper | null;
  }

  /** Reset completion / invalid and any form inside the panel. */
  reset(): void {
    this.invalid = false;
    this.completed = false;
    this.panel?.querySelector('form')?.reset();
  }

  /** @internal */
  setLayoutFlags(flags: {
    vertical: boolean;
    first: boolean;
    last: boolean;
    labelBelow: boolean;
  }): void {
    this.toggleAttribute('data-vertical', flags.vertical);
    this.toggleAttribute('data-first', flags.first);
    this.toggleAttribute('data-last', flags.last);
    this.toggleAttribute('data-label-below', flags.labelBelow);
  }

  private syncPanelAria(): void {
    const panel = this.panel;
    if (!panel) return;
    if (!this.id) this.id = `k3-step-${nextStepId++}`;
    if (!panel.id) panel.id = this.htmlFor || `k3-step-panel-${nextStepId++}`;
    this.setAttribute('aria-controls', panel.id);
    panel.setAttribute('aria-labelledby', this.id);
  }

  private handleClick(e: Event): void {
    if (this.disabled) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (e.defaultPrevented || this.selected) return;

    const stepper = this.stepper;
    if (
      this.dispatchEvent(new Event('beforeinput', { bubbles: true, cancelable: true })) &&
      stepper?._moveTo(this.index)
    ) {
      this.selected = true;
      this.dispatchEvent(new Event('input', { bubbles: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  private renderIcon() {
    const icon = (name: string) => html`
      <span
        class="ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon=${name}
        aria-hidden="true"
      ></span>
    `;

    if (!this.selected) {
      if (this.invalid) {
        return html`<slot name="error-icon">${icon('warning')}</slot>`;
      }
      if (this.completed) {
        if (this.editable) {
          return html`<slot name="edit-icon">${icon('edit')}</slot>`;
        }
        return html`<slot name="done-icon">${icon('check')}</slot>`;
      }
    }
    return html`<slot name="icon"><span class="num">${this.index + 1}</span></slot>`;
  }

  override connectedCallback(): void {
    this.slot = 'step';
    super.connectedCallback();
    this.setAttribute('role', 'tab');
    this.tabIndex = this.selected ? 0 : -1;
    this.addEventListener('click', this.onClick);
    this.syncPanelAria();
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.onClick);
    this.removeAttribute('data-vertical');
    this.removeAttribute('data-first');
    this.removeAttribute('data-last');
    this.removeAttribute('data-label-below');
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('disabled')) {
      this.setAttribute('aria-disabled', String(this.disabled));
    }
    if (changed.has('selected')) {
      this.setAttribute('aria-selected', String(this.selected));
      this.tabIndex = this.selected && !this.disabled ? 0 : -1;
    }
    if (changed.has('htmlFor')) {
      this.syncPanelAria();
    }
  }

  override firstUpdated(): void {
    this.syncPanelAria();
    this.setAttribute('aria-selected', String(this.selected));
    this.setAttribute('aria-disabled', String(this.disabled));
  }

  override render() {
    const hint = html`<slot name="hint"
      >${this.optional ? html`<span class="hint">(Optional)</span>` : nothing}</slot
    >`;
    const error = html`<slot name="error">${hint}</slot>`;

    return html`
      <div aria-hidden="true" class="divider start"></div>
      <div class="base k3-state-layer" part="base">
        <div class="wrapper">
          <div class="icon" part="icon" aria-hidden="true">${this.renderIcon()}</div>
          <div class="label" part="label">
            <slot></slot>
            ${this.invalid ? error : hint}
          </div>
        </div>
      </div>
      <div aria-hidden="true" class="divider end"></div>
    `;
  }
}

export default K3Step;

if (!customElements.get('k3-step')) {
  customElements.define('k3-step', K3Step);
}
