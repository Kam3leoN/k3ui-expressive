import { html, css, type PropertyValues } from 'lit';
import { property, queryAll, state } from 'lit/decorators.js';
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

type Seg = 'day' | 'month' | 'year';

const SEG_ORDER: Seg[] = ['day', 'month', 'year'];
const SEG_MAX: Record<Seg, number> = { day: 2, month: 2, year: 4 };

/**
 * Date entry with separate day / month / year fields (keyboard-first).
 * Value API: ISO `YYYY-MM-DD` when complete.
 *
 * Segments auto-advance when filled; Backspace on an empty segment moves focus
 * to the previous one. Separators are locale-agnostic `/`.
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
      .sep {
        color: var(--k3-sys-color-on-surface-variant);
        font-size: var(--k3-sys-typescale-body-large-size, 1rem);
        line-height: 1;
        user-select: none;
        pointer-events: none;
      }
      .seg {
        width: 3rem;
        text-align: center;
        font: inherit;
        border: 1px solid var(--k3-sys-color-outline);
        border-radius: var(--k3-sys-shape-corner-small, 0.5rem);
        padding: var(--k3-sys-spacing-space100);
        background: var(--k3-sys-color-surface);
        color: var(--k3-sys-color-on-surface);
      }
      .seg.year {
        width: 4.5rem;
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

  @queryAll('.seg') private segEls!: NodeListOf<HTMLInputElement>;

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

  private segValue(which: Seg): string {
    if (which === 'day') return this.day;
    if (which === 'month') return this.month;
    return this.year;
  }

  private setSegValue(which: Seg, next: string): void {
    if (which === 'day') this.day = next;
    else if (which === 'month') this.month = next;
    else this.year = next;
  }

  private focusSeg(which: Seg): void {
    const idx = SEG_ORDER.indexOf(which);
    const el = this.segEls?.[idx];
    el?.focus();
    el?.select();
  }

  private nextSeg(which: Seg): Seg | null {
    const i = SEG_ORDER.indexOf(which);
    return i >= 0 && i < SEG_ORDER.length - 1 ? SEG_ORDER[i + 1]! : null;
  }

  private prevSeg(which: Seg): Seg | null {
    const i = SEG_ORDER.indexOf(which);
    return i > 0 ? SEG_ORDER[i - 1]! : null;
  }

  private onSegInput(which: Seg, e: Event): void {
    const el = e.target as HTMLInputElement;
    const digits = el.value.replace(/\D/g, '');
    const max = SEG_MAX[which];
    const next = digits.slice(0, max);
    this.setSegValue(which, next);
    el.value = next;
    this.commit();
    /* Auto-advance when the segment reaches its max length */
    if (next.length === max) {
      const n = this.nextSeg(which);
      if (n) this.focusSeg(n);
    }
  }

  private onSegKeydown(which: Seg, e: KeyboardEvent): void {
    if (this.disabled) return;
    if (e.key !== 'Backspace') return;
    const el = e.target as HTMLInputElement;
    const cur = this.segValue(which);
    /* Empty (or caret at start with nothing selected) → previous segment */
    if (cur.length === 0 || (el.selectionStart === 0 && el.selectionEnd === 0 && !el.value)) {
      const p = this.prevSeg(which);
      if (p) {
        e.preventDefault();
        this.focusSeg(p);
      }
    }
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
    if (changed.has('value') && this.value) {
      this.parseValue(this.value);
    }
  }

  private renderSeg(which: Seg, placeholder: string, ariaLabel: string) {
    const max = SEG_MAX[which];
    return html`
      <input
        class=${classMap({ control: true, seg: true, year: which === 'year' })}
        part=${which}
        inputmode="numeric"
        maxlength=${String(max)}
        placeholder=${placeholder}
        aria-label=${ariaLabel}
        ?disabled=${this.disabled}
        .value=${this.segValue(which)}
        @input=${(e: Event) => this.onSegInput(which, e)}
        @keydown=${(e: KeyboardEvent) => this.onSegKeydown(which, e)}
      />
    `;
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
          ${this.renderSeg('day', 'JJ', 'Day')}
          <span class="sep" part="separator" aria-hidden="true">/</span>
          ${this.renderSeg('month', 'MM', 'Month')}
          <span class="sep" part="separator" aria-hidden="true">/</span>
          ${this.renderSeg('year', 'AAAA', 'Year')}
        </div>
      </div>
    `;
  }
}

export default K3DateField;

if (!customElements.get('k3-date-field')) {
  customElements.define('k3-date-field', K3DateField);
}
