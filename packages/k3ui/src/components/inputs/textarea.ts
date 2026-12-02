import { type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { K3TextField } from './text-field.js';

/**
 * M3 textarea — multiline 'k3-text-field' (filled · outlined · standard).
 * Same API; 'multiline' locked on.
 *
 * `autosize` is an alias of `grow` (CSS `field-sizing: content`). Prefer either
 * attribute in markup; both stay synchronized.
 *
 * @see https://m3.material.io/components/text-fields/specs
 */
export class K3TextArea extends K3TextField {
  @property({ type: Boolean, reflect: true })
  override multiline = true;

  @property({ type: Number })
  override rows = 4;

  /**
   * Alias of `grow` — auto-expand height via `field-sizing: content`.
   * Setting `autosize` or `grow` keeps the other in sync (and both attributes).
   */
  @property({ type: Boolean, attribute: 'autosize' })
  set autosize(value: boolean) {
    this.grow = Boolean(value);
  }
  get autosize(): boolean {
    return this.grow;
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    /* Keep the autosize attribute mirrored whenever grow changes. */
    this.toggleAttribute('autosize', this.grow);
  }
}

export default K3TextArea;

if (!customElements.get('k3-textarea')) {
  customElements.define('k3-textarea', K3TextArea);
}
