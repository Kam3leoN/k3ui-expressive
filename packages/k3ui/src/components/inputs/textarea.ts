import { type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { K3TextField } from './text-field.js';
import {
  createTextAreaState,
  reduceTextArea,
  type TextAreaEvent,
  type TextAreaState,
} from './textarea.state.js';

/**
 * M3 textarea — multiline 'k3-text-field' (filled · outlined · standard).
 * Same API; 'multiline' locked on.
 *
 * `autosize` is an alias of `grow` (CSS `field-sizing: content`). Prefer either
 * attribute in markup; both stay synchronized.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TextField.kt
 *   (multi-line), tokens/FilledTextFieldTokens.kt · OutlinedTextFieldTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/text-fields/specs
 * Deviations: `grow` / `autosize` via CSS `field-sizing: content`.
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
    const next = Boolean(value);
    this.applyTextAreaEvent({ type: 'reconfigure-area', grow: next });
  }
  /** Whether height grows with content (`field-sizing: content`). */
  get autosize(): boolean {
    return this.grow;
  }

  /** Snapshot for the pure multiline reducer (no DOM). */
  private textAreaSnapshot(): TextAreaState {
    return createTextAreaState({
      value: this.value,
      disabled: this.disabled,
      readonly: this.readonly,
      floatEnabled: this.variant !== 'standard',
      clearable: this.clearable,
      grow: this.grow,
      rows: this.rows,
    });
  }

  /**
   * Applies one textarea transition from {@link reduceTextArea}.
   * @param e - Event for the reducer.
   */
  private applyTextAreaEvent(e: TextAreaEvent): TextAreaState {
    const next = reduceTextArea(this.textAreaSnapshot(), e);
    if (next.grow !== this.grow) this.grow = next.grow;
    if (next.rows !== this.rows) this.rows = next.rows;
    return next;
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
