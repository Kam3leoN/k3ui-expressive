import { html, css } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import {
  K3Element,
  edgeScrollbarStyles,
  focusRingStyles,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import K3IconButton from '../actions/icon-button.js';


/**
 * Horizontal overflow pager for sibling controls (toolbar chips / carousel siblings).
 *
 * Scrollport uses `.track.k3-scroll.k3-scroll--x`. Prev/next icon-buttons appear when
 * content overflows; `slidePrev` / `slideNext` move by ~80% of the track clientWidth.
 *
 * @example
 * ```html
 * <k3-slide-group label="Filters">
 *   <!-- slotted siblings: chips, buttons, … -->
 * </k3-slide-group>
 * ```
 */
export class K3SlideGroup extends K3Element {
  static override styles = [
    hostReset,
    focusRingStyles,
    edgeScrollbarStyles,
    css`
      :host {
        display: block;
        width: 100%;
        max-width: 100%;
      }

      .shell {
        display: flex;
        align-items: center;
        gap: var(--k3-sys-spacing-space100, 0.5rem);
        min-width: 0;
      }

      .track {
        display: flex;
        flex: 1 1 auto;
        flex-wrap: nowrap;
        align-items: center;
        gap: var(--k3-sys-spacing-space100, 0.5rem);
        min-width: 0;
        overflow-x: auto;
        overflow-y: hidden;
        scroll-behavior: smooth;
        scrollbar-gutter: stable;
      }

      @media (prefers-reduced-motion: reduce) {
        .track {
          scroll-behavior: auto;
        }
      }

      :host([data-k3-reduce-motion]) .track {
        scroll-behavior: auto;
      }

      .track > ::slotted(*) {
        flex: 0 0 auto;
      }

      .nav {
        flex: 0 0 auto;
      }

      .nav[hidden] {
        display: none !important;
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `,
  ];

  /** Accessible name for the region. */
  @property() label = '';

  @state() private canPrev = false;
  @state() private canNext = false;
  @state() private overflow = false;

  @query('.track') private trackEl?: HTMLElement;

  private resizeObs?: ResizeObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    this.resizeObs = new ResizeObserver(() => this.updateOverflow());
    window.addEventListener('resize', this.onWindowResize, { passive: true });
  }

  override disconnectedCallback(): void {
    this.resizeObs?.disconnect();
    this.resizeObs = undefined;
    window.removeEventListener('resize', this.onWindowResize);
    this.trackEl?.removeEventListener('scroll', this.onScroll);
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    const track = this.trackEl;
    if (track) {
      this.resizeObs?.observe(track);
      this.resizeObs?.observe(this);
      track.addEventListener('scroll', this.onScroll, { passive: true });
    }
    this.updateOverflow();
  }

  private onWindowResize = (): void => {
    this.updateOverflow();
  };

  private onScroll = (): void => {
    this.updateOverflow();
  };

  private onSlotChange = (): void => {
    /* Re-measure when slotted siblings change */
    requestAnimationFrame(() => this.updateOverflow());
  };

  /** Sync prev/next disabled + visibility from scroll metrics. */
  updateOverflow(): void {
    const track = this.trackEl;
    if (!track) return;
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const left = track.scrollLeft;
    const eps = 1;
    const overflow = max > eps;
    const canPrev = overflow && left > eps;
    const canNext = overflow && left < max - eps;
    if (
      overflow !== this.overflow ||
      canPrev !== this.canPrev ||
      canNext !== this.canNext
    ) {
      this.overflow = overflow;
      this.canPrev = canPrev;
      this.canNext = canNext;
    }
  }

  /** Scroll backward by ~80% of the visible track width. */
  slidePrev(): void {
    const track = this.trackEl;
    if (!track) return;
    const delta = Math.max(24, Math.round(track.clientWidth * 0.8));
    track.scrollBy({ left: -delta, behavior: 'smooth' });
  }

  /** Scroll forward by ~80% of the visible track width. */
  slideNext(): void {
    const track = this.trackEl;
    if (!track) return;
    const delta = Math.max(24, Math.round(track.clientWidth * 0.8));
    track.scrollBy({ left: delta, behavior: 'smooth' });
  }

  private renderIcon(name: string) {
    return html`<span
      class="ms notranslate"
      translate="no"
      lang="zxx"
      data-k3-icon=${name}
      aria-hidden="true"
    ></span>`;
  }

  override render() {
    const name =
      this.label ||
      i18n.t('slide-group.label', 'Slide group');
    return html`
      <div
        class="shell"
        part="shell"
        role="region"
        aria-label=${name}
      >
        <k3-icon-button
          class="nav prev"
          part="prev"
          variant="standard"
          size="sm"
          label=${i18n.t('slide-group.prev', 'Previous')}
          ?hidden=${!this.overflow}
          ?disabled=${!this.canPrev}
          @k3-click=${(e: Event) => {
            e.stopPropagation();
            this.slidePrev();
          }}
          >${this.renderIcon('chevron_left')}</k3-icon-button
        >
        <div class="track k3-scroll k3-scroll--x" part="track">
          <slot @slotchange=${this.onSlotChange}></slot>
        </div>
        <k3-icon-button
          class="nav next"
          part="next"
          variant="standard"
          size="sm"
          label=${i18n.t('slide-group.next', 'Next')}
          ?hidden=${!this.overflow}
          ?disabled=${!this.canNext}
          @k3-click=${(e: Event) => {
            e.stopPropagation();
            this.slideNext();
          }}
          >${this.renderIcon('chevron_right')}</k3-icon-button
        >
      </div>
    `;
  }
}

if (!customElements.get('k3-icon-button')) {
  customElements.define('k3-icon-button', K3IconButton);
}

export default K3SlideGroup;

if (!customElements.get('k3-slide-group')) {
  customElements.define('k3-slide-group', K3SlideGroup);
}
