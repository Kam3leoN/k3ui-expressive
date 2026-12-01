import { html, css, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  attachInternals,
  setFormValue,
  focusRingStyles,
  forcedColorsInteractiveStyles,
  syncInternalsAriaFromHost,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';

/**
 * Date entry with separate day / month / year fields (keyboard-first).
 * Value API: ISO `YYYY-MM-DD` when complete.
 */
export class K3DateField extends K3Element {
  static formAssociated = true;
  static override styles = [
    hostReset,
    focusRingStyles,
    forcedColorsInteractiveStyles,
    css`
      :host {
        display: block;
        width: 100%;
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: var(--k3-sys-spacing-space100);
      }
      .segments {
        display: flex;
        align-items: center;
        gap: var(--k3-sys-spacing-space100);
      }
      .seg {
        width: 3rem;
        text-align: center;
        font: inherit;
        border: 1px solid var(--k3-sys-color-outline);
        border-radius: var(--k3-sys-shape-corner-small, 0.5rem);
        padding: var(--k3-sys-spacing-space100);
        background: var(--k3-sys-color-surface);
      }
      .seg:focus-visible {
        outline: 2px solid var(--k3-sys-color-primary);
        outline-offset: 1px;
      }
      @media (forced-colors: active) {
        .seg:focus-visible {
          outline: 2px solid Highlight;
        }
      }
    `,
  ];

  internals = attachInternals(this);

  @property() label = '';
  @property({ reflect: true }) name = '';
  @property() value = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean }) required = false;
  @property({ reflect: true }) variant: 'filled' | 'outlined' | 'standard' = 'outlined';

  @state() private day = '';
  @state() private month = '';
  @state() private year = '';

  override connectedCallback(): void {
    super.connectedCallback();
    this.parseValue(this.value);
    setFormValue(this.internals, this.value || null);
  }

  private parseValue(v: string): void {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.trim());
    if (!m) return;
    this.year = m[1]!;
    this.month = m[2]!;
    this.day = m[3]!;
  }

  private commit(): void {
    if (this.day.length === 2 && this.month.length === 2 && this.year.length === 4) {
      this.value = `${this.year}-${this.month}-${this.day}`;
    } else {
      this.value = '';
    }
    setFormValue(this.internals, this.value || null);
    this.emit('k3-change', { value: this.value });
  }

  private onSegInput(which: 'day' | 'month' | 'year', e: Event): void {
    const el = e.target as HTMLInputElement;
    const digits = el.value.replace(/\D/g, '');
    const max = which === 'year' ? 4 : 2;
    const next = digits.slice(0, max);
    if (which === 'day') this.day = next;
    else if (which === 'month') this.month = next;
    else this.year = next;
    el.value = next;
    this.commit();
  }

  formResetCallback(): void {
    const v = this.getAttribute('value') ?? '';
    this.value = v;
    this.parseValue(v);
    setFormValue(this.internals, this.value || null);
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    syncInternalsAriaFromHost(this, this.internals, { role: 'group' });
  }

  override render() {
    const groupLabel =
      this.label || this.forwardedAria('aria-label') || undefined;
    const describedBy = this.forwardedAria('aria-describedby');
    const hostDisabled = this.forwardedAria('aria-disabled');
    return html`
      <div
        class=${classMap({ field: true, [this.variant]: true })}
        part="container"
        role="group"
        aria-label=${ifDefined(groupLabel)}
        aria-labelledby=${ifDefined(this.forwardedAria('aria-labelledby'))}
        aria-describedby=${ifDefined(describedBy)}
        aria-busy=${ifDefined(this.forwardedAria('aria-busy'))}
        aria-disabled=${ifDefined(
          hostDisabled ?? (this.disabled ? 'true' : undefined),
        )}
      >
          <span class="label resting" part="label">${this.label}</span>
          <div class="body segments" part="segments">
            <input
              class="control seg"
              part="day"
              inputmode="numeric"
              maxlength="2"
              placeholder="JJ"
              aria-label="Day"
              ?disabled=${this.disabled}
              .value=${this.day}
              @input=${(e: Event) => this.onSegInput('day', e)}
            />
            <span aria-hidden="true">/</span>
            <input
              class="control seg"
              part="month"
              inputmode="numeric"
              maxlength="2"
              placeholder="MM"
              aria-label="Month"
              ?disabled=${this.disabled}
              .value=${this.month}
              @input=${(e: Event) => this.onSegInput('month', e)}
            />
            <span aria-hidden="true">/</span>
            <input
              class="control seg"
              part="year"
              inputmode="numeric"
              maxlength="4"
              placeholder="AAAA"
              aria-label="Year"
              ?disabled=${this.disabled}
              .value=${this.year}
              @input=${(e: Event) => this.onSegInput('year', e)}
            />
          </div>
      </div>
    `;
  }
}

export default K3DateField;

if (!customElements.get('k3-date-field')) {
  customElements.define('k3-date-field', K3DateField);
}