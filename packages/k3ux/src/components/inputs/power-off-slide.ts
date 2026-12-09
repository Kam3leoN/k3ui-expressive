import { html, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from 'k3ui';
import { hostReset } from '../_shared.js';
import { observeActiveVisibility } from '../_visibility.js';
import { PowerOffSlideSpecs } from './power-off-slide.specs.js';
import { powerOffSlideStyles } from './power-off-slide.styles.js';

export { PowerOffSlideSpecs } from './power-off-slide.specs.js';

/**
 * Slide-to-confirm power-off control.
 *
 * ```html
 * <k3-power-off-slide label="Slide to power off"></k3-power-off-slide>
 * ```
 *
 * @fires k3-power-off — when the thumb crosses the threshold
 */
export class K3PowerOffSlide extends K3Element {
  static override styles = [hostReset, powerOffSlideStyles];

  /** Shimmer label shown on the track. */
  @property() label: string = PowerOffSlideSpecs.defaultLabel;

  /** Message while powering off / reset delay (ms). */
  @property({ type: Number }) duration: number = PowerOffSlideSpecs.defaultDuration;

  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Override for the shutting-down copy. */
  @property({ attribute: 'shutting-down' }) shuttingDown: string =
    PowerOffSlideSpecs.defaultShuttingDown;

  @state() private poweringOff = false;
  @state() private thumbX = 0;

  @query('.thumb') private thumbEl?: HTMLElement;
  @query('.label') private labelEl?: HTMLElement;

  private dragging = false;
  private pointerId: number | null = null;
  private startX = 0;
  private startThumb = 0;
  private shimmerRaf = 0;
  private resetTimer = 0;
  private reduceMql: MediaQueryList | null = null;
  private visible = true;
  private unobserveVisibility: (() => void) | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.reduceMql = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduceMql.addEventListener('change', this.onReduceChange);
    /* The label shimmer is decorative: run it only while the slider is on screen. */
    this.unobserveVisibility = observeActiveVisibility(this, (active) => {
      this.visible = active;
      if (active) this.startShimmer();
      else this.stopShimmer();
    });
    this.startShimmer();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopShimmer();
    this.unobserveVisibility?.();
    this.unobserveVisibility = null;
    if (this.resetTimer) window.clearTimeout(this.resetTimer);
    this.reduceMql?.removeEventListener('change', this.onReduceChange);
    this.unbindPointer();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('disabled') && this.disabled) {
      this.thumbX = 0;
      this.syncThumbTransform(true);
    }
  }

  private onReduceChange = (): void => {
    if (prefersReducedMotion()) this.stopShimmer();
    else this.startShimmer();
  };

  private startShimmer(): void {
    this.stopShimmer();
    if (prefersReducedMotion() || !this.visible) return;
    const tick = (t: number) => {
      const dur = Math.max(200, this.duration || PowerOffSlideSpecs.defaultDuration);
      const progress = (t % dur) / dur;
      this.labelEl?.style.setProperty('--x', `${(1 - progress) * 100}%`);
      this.shimmerRaf = requestAnimationFrame(tick);
    };
    this.shimmerRaf = requestAnimationFrame(tick);
  }

  private stopShimmer(): void {
    if (this.shimmerRaf) cancelAnimationFrame(this.shimmerRaf);
    this.shimmerRaf = 0;
  }

  private syncThumbTransform(instant = false): void {
    const el = this.thumbEl;
    if (!el) return;
    if (instant || prefersReducedMotion()) {
      el.style.transition = 'none';
      el.style.transform = `translateX(${this.thumbX}px)`;
      return;
    }
    el.style.transition = 'transform 250ms cubic-bezier(0.2, 0, 0, 1)';
    el.style.transform = `translateX(${this.thumbX}px)`;
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.disabled || this.poweringOff) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.dragging = true;
    this.pointerId = e.pointerId;
    this.startX = e.clientX;
    this.startThumb = this.thumbX;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    if (this.thumbEl) this.thumbEl.style.transition = 'none';
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    const dx = e.clientX - this.startX;
    this.thumbX = Math.max(
      0,
      Math.min(PowerOffSlideSpecs.slideMaxDistance, this.startThumb + dx),
    );
    if (this.thumbEl) {
      this.thumbEl.style.transform = `translateX(${this.thumbX}px)`;
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    this.dragging = false;
    this.pointerId = null;
    void this.finishDrag();
  };

  private unbindPointer(): void {
    this.dragging = false;
    this.pointerId = null;
  }

  private async finishDrag(): Promise<void> {
    if (this.disabled) {
      this.thumbX = 0;
      this.syncThumbTransform();
      return;
    }
    if (this.thumbX > PowerOffSlideSpecs.slideThreshold) {
      this.thumbX = PowerOffSlideSpecs.slideMaxDistance;
      this.syncThumbTransform();
      this.poweringOff = true;
      this.dispatchEvent(
        new CustomEvent('k3-power-off', { bubbles: true, composed: true }),
      );
      if (this.resetTimer) window.clearTimeout(this.resetTimer);
      this.resetTimer = window.setTimeout(() => {
        this.poweringOff = false;
        this.thumbX = 0;
        void this.updateComplete.then(() => this.syncThumbTransform());
      }, Math.max(200, this.duration || PowerOffSlideSpecs.defaultDuration));
    } else {
      this.thumbX = 0;
      this.syncThumbTransform();
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.disabled || this.poweringOff) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.thumbX = PowerOffSlideSpecs.slideMaxDistance;
      void this.finishDrag();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.thumbX = Math.min(
        PowerOffSlideSpecs.slideMaxDistance,
        this.thumbX + 24,
      );
      this.syncThumbTransform();
      if (this.thumbX > PowerOffSlideSpecs.slideThreshold) void this.finishDrag();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'Home') {
      e.preventDefault();
      this.thumbX = 0;
      this.syncThumbTransform();
    } else if (e.key === 'End') {
      e.preventDefault();
      this.thumbX = PowerOffSlideSpecs.slideMaxDistance;
      void this.finishDrag();
    }
  };

  override render() {
    if (this.poweringOff) {
      return html`<div class="wrap"><p class="status">${this.shuttingDown}</p></div>`;
    }
    return html`
      <div class="wrap">
        <div class="track" part="track">
          <div class="label-clip">
            <div class="label" part="label">${this.label}</div>
          </div>
          <div
            class="thumb"
            part="thumb"
            role="slider"
            tabindex=${this.disabled ? -1 : 0}
            aria-disabled=${this.disabled ? 'true' : 'false'}
            aria-valuemin="0"
            aria-valuemax=${PowerOffSlideSpecs.slideMaxDistance}
            aria-valuenow=${Math.round(this.thumbX)}
            aria-label=${this.label}
            style=${`transform: translateX(${this.thumbX}px)`}
            @pointerdown=${this.onPointerDown}
            @pointermove=${this.onPointerMove}
            @pointerup=${this.onPointerUp}
            @pointercancel=${this.onPointerUp}
            @keydown=${this.onKeyDown}
          >
            <span
              class="ms notranslate"
              translate="no"
              lang="zxx"
              data-k3-icon="power_settings_new"
              aria-hidden="true"
            ></span>
          </div>
        </div>
      </div>
    `;
  }
}

export default K3PowerOffSlide;

if (!customElements.get('k3-power-off-slide')) {
  customElements.define('k3-power-off-slide', K3PowerOffSlide);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-power-off-slide': K3PowerOffSlide;
  }
}
