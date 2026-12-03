import { html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { KbdSpecs, parseKbdKeys, type KbdSize } from './kbd.specs.js';
import { kbdStyles } from './kbd.styles.js';

export { KbdSpecs, parseKbdKeys, type KbdSize } from './kbd.specs.js';

/**
 * Keyboard key / chord display — pnpm.io / DocSearch keycaps (20×20 min).
 *
 * ```html
 * <k3-kbd keys="Ctrl+K"></k3-kbd>
 * <k3-kbd>Esc</k3-kbd>
 * <k3-kbd keys="⌘+⇧+P" size="sm"></k3-kbd>
 * ```
 *
 * Prefer `keys` for chords (`+` or spaces). Default slot is a single label.
 * Height is fixed; width grows with the label. Chord keys sit side-by-side.
 */
export class K3Kbd extends K3Element {
  static override styles = [hostReset, kbdStyles];

  /**
   * Chord or key list — `Ctrl+K`, `Shift Enter`, or a single glyph.
   * When empty, the default slot content is used as one key.
   */
  @property() keys = '';

  /** Type / padding scale — tile size stays locked (`KbdSpecs.tile`). */
  @property({ reflect: true }) size: KbdSize = KbdSpecs.defaultSize;

  private resolvedKeys(): string[] {
    const fromAttr = parseKbdKeys(this.keys);
    if (fromAttr.length) return fromAttr;
    const slotted = (this.textContent ?? '').trim();
    return slotted ? [slotted] : [];
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('aria-hidden')) {
      this.setAttribute('aria-hidden', 'true');
    }
  }

  override render() {
    const parts = this.resolvedKeys();
    return html`
      <span class="chord" part="chord">
        ${parts.length
          ? parts.map(
              (k, i) => html`
                ${i > 0 ? html`<span class="sep" part="sep" aria-hidden="true">+</span>` : nothing}
                <kbd class="key" part="key">${k}</kbd>
              `,
            )
          : html`<kbd class="key" part="key"><slot></slot></kbd>`}
      </span>
    `;
  }
}

export default K3Kbd;

if (!customElements.get('k3-kbd')) {
  customElements.define('k3-kbd', K3Kbd);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-kbd': K3Kbd;
  }
}
