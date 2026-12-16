import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element } from '../../core/index.js';
import { i18n } from '../../i18n/index.js';
import { registry } from '../../registry/register.js';
import { hostReset } from '../_shared.js';
import { ScrollPickerSpecs, type ScrollPickerSize } from './scroll-picker.specs.js';
import { scrollPickerStyles } from './scroll-picker.styles.js';

export { ScrollPickerSpecs, type ScrollPickerSize } from './scroll-picker.specs.js';

/* Child CEs live in peer `k3ui` — register if the host app has not yet. */
const SCROLL_PICKER_DEPS = ['k3-scroll-wheel'] as const;

let scrollPickerDepsReady: Promise<void> | null = null;

/** Register peer k3ui scroll-wheel once (lazy — avoids Vitest teardown races). */
export function ensureScrollPickerDeps(): Promise<void> {
  scrollPickerDepsReady ??= registry
    .registerAll([...SCROLL_PICKER_DEPS])
    .then(() => undefined)
    .catch(() => undefined);
  return scrollPickerDepsReady ?? Promise.resolve();
}

/**
 * Character columns on Material 3 Expressive scroll wheels (`k3-scroll-wheel`).
 *
 * Replaces the old arcade up/down buttons with the same ScrollField principle
 * as TimeScroll / `k3-time-picker` mode=`scroll`. Requires the peer `k3ui`
 * custom element `k3-scroll-wheel` (loaded via `K3UI.init` / catalog).
 *
 * @fires k3-change — `{ value }`
 * @fires k3-submit — `{ value }`
 */
export class K3ScrollPicker extends K3Element {
  static override styles = [hostReset, scrollPickerStyles];

  @property({ type: Number }) length = ScrollPickerSpecs.defaultLength;
  @property({ attribute: 'allowed-chars' }) allowedChars = ScrollPickerSpecs.defaultAllowedChars;
  @property() value = ScrollPickerSpecs.defaultValue;
  /**
   * Column size ladder (convention A). Forwarded to each `k3-scroll-wheel`.
   * @default xl
   */
  @property({ reflect: true }) size: ScrollPickerSize = ScrollPickerSpecs.defaultSize;
  @property({ type: Boolean, attribute: 'show-preview' }) showPreview = ScrollPickerSpecs.showPreview;
  @property({ type: Boolean, attribute: 'show-submit-button' })
  showSubmitButton = ScrollPickerSpecs.showSubmitButton;
  @property({ attribute: 'submit-text' }) submitText = ScrollPickerSpecs.submitText;
  @property({ attribute: 'submitted-text' }) submittedText = ScrollPickerSpecs.submittedText;

  @state() private values: string[] = [];
  @state() private saved = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('aria-live', 'polite');
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', ScrollPickerSpecs.accessibility.label);
    }
    this.normalizeValues(this.value);
    void ensureScrollPickerDeps().then(() => this.requestUpdate());
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('length') || changed.has('allowedChars')) {
      this.normalizeValues(this.getValue());
    }
    if (changed.has('value')) {
      this.normalizeValues(this.value);
      this.removeAttribute('saved');
    }
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('value')) this.saved = false;
  }

  getValue(): string {
    return this.values.join('');
  }

  setValue(next: string | string[]): void {
    this.normalizeValues(next);
    this.saved = false;
    this.removeAttribute('saved');
    this.emit('k3-change', { value: this.getValue() });
  }

  resetSaved(): void {
    this.saved = false;
    this.removeAttribute('saved');
  }

  private allowedList(): string[] {
    const raw = (this.allowedChars || ScrollPickerSpecs.defaultAllowedChars).split('');
    const unique: string[] = [];
    raw.forEach((c) => {
      if (c && !unique.includes(c)) unique.push(c);
    });
    return unique.length ? unique : ScrollPickerSpecs.defaultAllowedChars.split('');
  }

  private defaultChar(): string {
    return this.allowedList()[0] ?? 'A';
  }

  private normalizeChar(char: string): string {
    const chars = this.allowedList();
    if (!chars.length) return '';
    const upper = (char || chars[0]).toUpperCase();
    const idx = chars.findIndex((c) => c.toUpperCase() === upper);
    return idx >= 0 ? chars[idx]! : chars[0]!;
  }

  private normalizeValues(source: string | string[]): void {
    const len = Math.max(1, this.length);
    let parts: string[];
    if (Array.isArray(source)) parts = source;
    else parts = String(source ?? '').split('');

    const next: string[] = [];
    for (let i = 0; i < len; i++) {
      next.push(this.normalizeChar(parts[i] ?? this.defaultChar()));
    }
    this.values = next;
  }

  private onColumnChange(index: number, e: Event): void {
    const detail = (e as CustomEvent<{ value: string }>).detail;
    const char = this.normalizeChar(detail?.value ?? '');
    this.values = this.values.map((v, i) => (i === index ? char : v));
    this.saved = false;
    this.removeAttribute('saved');
    this.emit('k3-change', { value: this.getValue() });
  }

  private onSubmit(): void {
    if (this.saved) return;
    this.saved = true;
    this.setAttribute('saved', '');
    this.emit('k3-submit', { value: this.getValue() });
  }

  private renderColumn(index: number) {
    const value = this.values[index] ?? this.defaultChar();
    const chars = this.allowedList();
    return html`
      <div class="column column--mounted" data-column=${index}>
        <k3-scroll-wheel
          .items=${chars}
          .value=${value}
          size=${this.size}
          ?loop=${true}
          aria-label=${i18n.t('scrollPicker.column', 'Column {n}', { n: index + 1 })}
          @k3-change=${(e: Event) => this.onColumnChange(index, e)}
        ></k3-scroll-wheel>
      </div>
    `;
  }

  override render() {
    return html`
      ${this.showPreview
        ? html`
            <div class="preview" part="preview">
              ${this.values.map(
                (char) => html`<span class="preview-char" part="preview-char">${char}</span>`,
              )}
            </div>
          `
        : nothing}
      <div
        class="wheels"
        part="wheels"
        aria-label=${i18n.t('scrollPicker.columns', ScrollPickerSpecs.accessibility.wheelsLabel)}
      >
        ${this.values.map((_, i) => this.renderColumn(i))}
      </div>
      ${this.showSubmitButton
        ? html`
            <button
              type="button"
              class="submit ${this.saved ? 'submit--saved' : ''}"
              part="submit"
              @click=${() => this.onSubmit()}
            >
              ${this.saved ? this.submittedText : this.submitText}
            </button>
          `
        : nothing}
    `;
  }
}

export default K3ScrollPicker;

if (!customElements.get('k3-scroll-picker')) {
  customElements.define('k3-scroll-picker', K3ScrollPicker);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-scroll-picker': K3ScrollPicker;
  }
}
