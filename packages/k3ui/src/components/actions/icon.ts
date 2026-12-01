import { html, css, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { K3Element, focusRingStyles } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { getIcon, type IconVariant } from '../../icons/registry.js';

export type { IconVariant } from '../../icons/registry.js';

/**
 * SVG / font icon host — Material Symbols.
 *
 * - Import 'k3ui/icons/rounded/<name>' (or the rounded barrel) to register SVG paths.
 * - Without a registered SVG, falls back to the Material Symbols ligature font
 *   ('class="ms"') when the page loads it.
 *
 * @example
 * ```html
 * <k3-icon name="search"></k3-icon>
 * ```
 */
export class K3Icon extends K3Element {
  static override styles = [
    hostReset,
    focusRingStyles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1em;
        height: 1em;
        font-size: var(--k3-sys-icon-size-medium, 1.5rem);
        color: inherit;
        line-height: 1;
        vertical-align: middle;
        user-select: none;
        -webkit-user-select: none;
      }
      :host([hidden]) {
        display: none !important;
      }
      :host([size='sm']) {
        font-size: var(--k3-sys-icon-size-small, 1.25rem);
      }
      :host([size='lg']) {
        font-size: var(--k3-sys-icon-size-large, 2rem);
      }
      svg {
        width: 1em;
        height: 1em;
        fill: currentColor;
        display: block;
      }
      .ms {
        font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
        font-weight: normal;
        font-style: normal;
        font-size: 1em;
        line-height: 1;
        letter-spacing: normal;
        text-transform: none;
        white-space: nowrap;
        word-wrap: normal;
        direction: ltr;
        font-feature-settings: 'liga';
        -webkit-font-smoothing: antialiased;
        font-variation-settings:
          'FILL' var(--k3-icon-fill, 0),
          'wght' var(--k3-icon-wght, 400),
          'GRAD' var(--k3-icon-grad, 0),
          'opsz' var(--k3-icon-opsz, 24);
      }
      :host([filled]) {
        --k3-icon-fill: 1;
      }
    `,
  ];

  /** Material Symbols ligature / registry name. */
  @property({ reflect: true }) name = '';
  /** SVG registry variant family. */
  @property({ reflect: true }) variant: IconVariant = 'rounded';
  @property({ reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  /** Variable-font fill axis (1) when using the ligature fallback. */
  @property({ type: Boolean, reflect: true }) filled = false;
  /** Accessible name — omit + 'aria-hidden' when decorative. */
  @property() label = '';

  override render() {
    const decorative = !this.label;
    const def = this.name ? getIcon(this.name, this.variant) : undefined;
    const paths = def
      ? (Array.isArray(def.path) ? def.path : [def.path]).map(
          (d) => svg`<path d=${d} />`,
        )
      : null;

    return html`
      ${paths
        ? svg`
            <svg
              viewBox="0 0 24 24"
              aria-hidden=${decorative ? 'true' : nothing}
              role=${decorative ? nothing : 'img'}
              aria-label=${decorative ? nothing : this.label}
            >
              ${paths}
            </svg>
          `
        : html`
            <span
              class="ms notranslate"
              translate="no"
              lang="zxx"
              data-k3-icon=${this.name}
              aria-hidden=${decorative ? 'true' : nothing}
              role=${decorative ? nothing : 'img'}
              aria-label=${decorative ? nothing : this.label}
            ></span>
          `}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-icon': K3Icon;
  }
}

export default K3Icon;

if (!customElements.get('k3-icon')) {
  customElements.define('k3-icon', K3Icon);
}
