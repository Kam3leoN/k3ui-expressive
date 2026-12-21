import { K3TextField } from './text-field.js';

/**
 * Compatibility alias — `k3-textarea` is a multiline `k3-text-field`.
 * Prefer `k3-text-field` with `multiline` and `rows="4"`.
 *
 * @see https://m3.material.io/components/text-fields/specs
 */
export class K3TextArea extends K3TextField {
  /** Multiline locked on for existing `k3-textarea` markup. */
  override multiline = true;

  /** Default visible rows for the alias (text-field default remains 3). */
  override rows = 4;
}

export default K3TextArea;

if (!customElements.get('k3-textarea')) {
  customElements.define('k3-textarea', K3TextArea);
}
