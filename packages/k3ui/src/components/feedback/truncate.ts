import { html } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { K3Element, observeResize } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { truncateStyles } from './truncate.styles.js';

/**
 * Single-line ellipsis — plain tooltip with full text when clipped.
 *
 * ```html
 * <k3-truncate style="max-width:12rem">Long product name…</k3-truncate>
 * ```
 */
export class K3Truncate extends K3Element {
  static override styles = [hostReset, truncateStyles];

  /** Tooltip placement when truncated. */
  @property({ reflect: true }) position: 'top' | 'bottom' | 'start' | 'end' = 'top';

  @state() private truncated = false;
  @state() private tipLabel = '';

  @query('.clip') private clipEl!: HTMLElement;

  private stopResize: (() => void) | null = null;

  private measure = (): void => {
    const el = this.clipEl;
    if (!el) return;
    const overflow = el.scrollWidth > el.clientWidth + 1;
    this.truncated = overflow;
    this.tipLabel = overflow ? (el.textContent ?? '').trim() : '';
  };

  override connectedCallback(): void {
    super.connectedCallback();
  }

  override disconnectedCallback(): void {
    this.stopResize?.();
    this.stopResize = null;
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    this.shadowRoot?.querySelector('slot')?.addEventListener('slotchange', this.measure);
    this.stopResize = observeResize(this, () => this.measure());
    this.measure();
  }

  override render() {
    const clip = html`
      <span class="clip" part="text">
        <slot @slotchange=${this.measure}></slot>
      </span>
    `;
    if (this.truncated && this.tipLabel) {
      return html`
        <k3-tooltip variant="plain" .content=${this.tipLabel} position=${this.position}>
          ${clip}
        </k3-tooltip>
      `;
    }
    return clip;
  }
}

export default K3Truncate;

if (!customElements.get('k3-truncate')) {
  customElements.define('k3-truncate', K3Truncate);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-truncate': K3Truncate;
  }
}