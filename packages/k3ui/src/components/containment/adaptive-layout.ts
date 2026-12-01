import { html, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { adaptiveLayoutStyles } from './adaptive-layout.styles.js';

export type AdaptiveLayoutVariant = 'list-detail' | 'supporting-pane' | 'feed';
export type AdaptiveListDetailShow = 'list' | 'detail';
export type AdaptiveWindowClass = 'compact' | 'medium' | 'expanded';

const VARIANTS = new Set<AdaptiveLayoutVariant>([
  'list-detail',
  'supporting-pane',
  'feed',
]);

const MQ_COMPACT = '(max-width: 599.98px)';
const MQ_MEDIUM = '(min-width: 600px) and (max-width: 904.98px)';
const MQ_EXPANDED = '(min-width: 905px)';

function resolveWindowClass(): AdaptiveWindowClass {
  if (typeof window === 'undefined') return 'compact';
  if (window.matchMedia(MQ_EXPANDED).matches) return 'expanded';
  if (window.matchMedia(MQ_MEDIUM).matches) return 'medium';
  return 'compact';
}

/**
 * M3 adaptive layout — list-detail · supporting-pane · feed by breakpoint.
 *
 * ```html
 * <k3-adaptive-layout variant="list-detail" show="list">
 *   <div slot="list">…</div>
 *   <motion.div slot="detail">…</motion.div>
 * </k3-adaptive-layout>
 * ```
 */
export class K3AdaptiveLayout extends K3Element {
  static override styles = [hostReset, ...adaptiveLayoutStyles];

  @property({ reflect: true }) variant: AdaptiveLayoutVariant = 'list-detail';
  /** Compact list-detail — which single pane is visible. */
  @property({ reflect: true }) show: AdaptiveListDetailShow = 'list';
  /** Compact supporting-pane — overlay sheet for supporting slot. */
  @property({ type: Boolean, attribute: 'supporting-open', reflect: true })
  supportingOpen = false;

  @state() private windowClass: AdaptiveWindowClass = 'compact';

  private mqs: MediaQueryList[] = [];
  private onMq = (): void => {
    this.windowClass = resolveWindowClass();
    this.syncHostAttrs();
  };

  private syncHostAttrs(): void {
    this.dataset.layout = this.variant;
    this.dataset.window = this.windowClass;
    this.toggleAttribute(
      'data-supporting-overlay',
      this.variant === 'supporting-pane' &&
        this.windowClass === 'compact' &&
        this.supportingOpen,
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!VARIANTS.has(this.variant)) this.variant = 'list-detail';
    this.windowClass = resolveWindowClass();
    this.syncHostAttrs();
    if (typeof window !== 'undefined') {
      for (const q of [MQ_COMPACT, MQ_MEDIUM, MQ_EXPANDED]) {
        const mq = window.matchMedia(q);
        mq.addEventListener('change', this.onMq);
        this.mqs.push(mq);
      }
    }
  }

  override disconnectedCallback(): void {
    for (const mq of this.mqs) mq.removeEventListener('change', this.onMq);
    this.mqs = [];
    super.disconnectedCallback();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      changed.has('variant') ||
      changed.has('show') ||
      changed.has('supportingOpen') ||
      changed.has('windowClass')
    ) {
      this.syncHostAttrs();
    }
  }

  override render() {
    if (this.variant === 'feed') {
      return html`
        <div class="root" part="root">
          <div class="pane pane-feed k3-scroll" part="feed">
            <slot></slot>
          </div>
        </div>
      `;
    }
    if (this.variant === 'supporting-pane') {
      return html`
        <div class="root" part="root">
          <div class="pane pane-main k3-scroll" part="main">
            <slot name="main"></slot>
          </div>
          <div class="pane pane-supporting k3-scroll" part="supporting">
            <slot name="supporting"></slot>
          </div>
        </div>
      `;
    }
    return html`
      <div class="root" part="root">
        <div class="pane pane-list k3-scroll" part="list">
          <slot name="list"></slot>
        </div>
        <div class="pane pane-detail k3-scroll" part="detail">
          <slot name="detail"></slot>
        </div>
      </div>
    `;
  }
}

export default K3AdaptiveLayout;

if (!customElements.get('k3-adaptive-layout')) {
  customElements.define('k3-adaptive-layout', K3AdaptiveLayout);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-adaptive-layout': K3AdaptiveLayout;
  }
}