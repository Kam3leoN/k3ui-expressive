import { html, css, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element, edgeScrollbarStyles } from '../../core/index.js';
import { hostReset } from '../_shared.js';

/** Material 3 shape scale mapped to `--k3-sys-shape-corner-*`. */
export type ContentPaneShape =
  | 'none'
  | 'extra-small'
  | 'small'
  | 'medium'
  | 'large'
  | 'extra-large'
  | 'full';

const SHAPES: readonly ContentPaneShape[] = [
  'none',
  'extra-small',
  'small',
  'medium',
  'large',
  'extra-large',
  'full',
] as const;

/** Default-true boolean — absent / empty / "true" → true; "false" / "0" → false. */
const defaultTrueBool = {
  fromAttribute: (value: string | null): boolean => {
    if (value === null) return true;
    if (value === 'false' || value === '0') return false;
    return true;
  },
  toAttribute: (value: boolean): string | null => (value ? '' : 'false'),
};

const contentPaneStyles = css`
  :host {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    --k3-content-pane-pad: var(--k3-sys-spacing-space200, 1rem);
    display: block;
    box-sizing: border-box;
    min-block-size: 0;
    min-inline-size: 0;
    height: 100%;
    background: var(--k3-sys-color-surface-container);
    color: var(--k3-sys-color-on-surface);
    border-radius: var(--k3-content-pane-shape);
    box-shadow: var(--k3-sys-elevation-level0);
    overflow: hidden;
  }
  :host([hidden]) {
    display: none !important;
  }
  :host([shape='none']) {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-none, 0);
  }
  :host([shape='extra-small']) {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-extra-small, 0.25rem);
  }
  :host([shape='small']) {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-small, 0.5rem);
  }
  :host([shape='medium']) {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-medium, 0.75rem);
  }
  :host([shape='large']) {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-large, 1rem);
  }
  :host([shape='extra-large']) {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-extra-large, 1.75rem);
  }
  :host([shape='full']) {
    --k3-content-pane-shape: var(--k3-sys-shape-corner-full, 9999px);
  }
  :host([elevated]) {
    box-shadow: var(--k3-sys-elevation-level1);
  }

  .body {
    box-sizing: border-box;
    block-size: 100%;
    max-block-size: 100%;
    overflow: hidden;
    border-radius: inherit;
  }
  .body.k3-scroll {
    overflow: auto;
    /* Thumb stops before rounded corners */
    --k3-scroll-track-inset: var(--k3-content-pane-shape);
    overscroll-behavior-x: contain;
    overscroll-behavior-y: contain;
  }
  .body-inner {
    box-sizing: border-box;
    padding: var(--k3-content-pane-pad);
    min-block-size: 100%;
  }
`;

/**
 * Scrollable content surface — Material 3 shape + surface-container chrome.
 *
 * ```html
 * <k3-content-pane shape="extra-large" scrollable elevated>
 *   …
 * </k3-content-pane>
 * ```
 *
 * Note: property is `scrollable` (not `scroll`) so it does not collide with
 * `HTMLElement.scroll()`.
 */
export class K3ContentPane extends K3Element {
  static override styles = [hostReset, edgeScrollbarStyles, contentPaneStyles];

  /** Corner shape — maps to `--k3-sys-shape-corner-*`. */
  @property({ reflect: true })
  shape: ContentPaneShape = 'extra-large';

  /**
   * Scrollable body (default on). Set `scrollable="false"` to disable.
   * Padding lives on the inner; the scrollport keeps the edge thumb.
   */
  @property({
    attribute: 'scrollable',
    reflect: true,
    converter: defaultTrueBool,
  })
  scrollable = true;

  /** Optional elevation level1 (default level0). */
  @property({ type: Boolean, reflect: true })
  elevated = false;

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('shape') && !SHAPES.includes(this.shape)) {
      this.shape = 'extra-large';
    }
  }

  override render() {
    return html`
      <div
        class=${classMap({ body: true, 'k3-scroll': this.scrollable })}
        part="body"
      >
        <div class="body-inner" part="inner">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

export default K3ContentPane;

if (!customElements.get('k3-content-pane')) {
  customElements.define('k3-content-pane', K3ContentPane);
}
