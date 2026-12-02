import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from 'k3ui';
import { hostReset } from '../_shared.js';
import {
  NumberAnimationSpecs,
  easeOutCubic,
  parseNumberAvatars,
  parseNumberPayload,
  resolveMaxAvatars,
  resolveNumberDuration,
  type NumberAnimationAvatar,
} from './number-animation.specs.js';
import { numberAnimationStyles } from './number-animation.styles.js';

export type { NumberAnimationAvatar, NumberAnimationPayload } from './number-animation.specs.js';
export {
  NumberAnimationSpecs,
  easeOutCubic,
  parseNumberAvatars,
  parseNumberPayload,
  resolveMaxAvatars,
  resolveNumberDuration,
} from './number-animation.specs.js';

/**
 * Count-up number with optional overlapping avatar strip and star icon.
 *
 * ```html
 * <k3-number-animation
 *   value="1280"
 *   label="stars"
 *   avatars='[{"src":"/a.png","alt":"A"}]'
 * ></k3-number-animation>
 * ```
 *
 * @fires k3-load — `{ value, avatars }` when `src` fetch completes
 */
export class K3NumberAnimation extends K3Element {
  static override styles = [hostReset, numberAnimationStyles];

  @property({ type: Number }) value: number = NumberAnimationSpecs.defaultValue as number;

  /** JSON array or assign `NumberAnimationAvatar[]`. */
  @property({
    converter: {
      fromAttribute: (v) => v ?? '[]',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? [])),
    },
  })
  avatars: string | NumberAnimationAvatar[] = '[]';

  @property({ type: Boolean, attribute: 'show-avatars' }) showAvatars: boolean =
    NumberAnimationSpecs.defaultShowAvatars;

  @property({ type: Number, attribute: 'max-avatars' }) maxAvatars: number =
    NumberAnimationSpecs.defaultMaxAvatars as number;

  @property({ type: Boolean, attribute: 'show-icon' }) showIcon: boolean =
    NumberAnimationSpecs.defaultShowIcon;

  /** Optional suffix (e.g. "stars"). */
  @property() label: string = NumberAnimationSpecs.defaultLabel;

  /** Optional fetch endpoint returning `{ value, avatars }`. */
  @property() src = '';

  @property({ type: Number }) duration: number = NumberAnimationSpecs.defaultDuration as number;

  @state() private displayValue = 0;
  @state() private resolvedAvatars: NumberAnimationAvatar[] = [];

  private raf = 0;
  private animFrom = 0;
  private animTo = 0;
  private animStart = 0;
  private fetchAbort: AbortController | null = null;
  private lastFetchedSrc = '';

  override connectedCallback(): void {
    super.connectedCallback();
    this.resolvedAvatars = parseNumberAvatars(this.avatars);
    if (this.src) void this.loadFromSrc();
    else this.startCount(this.value);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cancelAnim();
    this.fetchAbort?.abort();
    this.fetchAbort = null;
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('duration')) this.duration = resolveNumberDuration(this.duration);
    if (changed.has('maxAvatars')) this.maxAvatars = resolveMaxAvatars(this.maxAvatars);
    if (changed.has('avatars') && !this.src) {
      this.resolvedAvatars = parseNumberAvatars(this.avatars);
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('src') && this.src && this.src !== this.lastFetchedSrc) {
      void this.loadFromSrc();
      return;
    }
    if (changed.has('value') && !this.src) {
      this.startCount(this.value);
    }
  }

  /** Current displayed (animated) value. */
  getDisplayValue(): number {
    return this.displayValue;
  }

  private async loadFromSrc(): Promise<void> {
    const endpoint = this.src.trim();
    if (!endpoint) return;
    this.fetchAbort?.abort();
    const ac = new AbortController();
    this.fetchAbort = ac;
    this.lastFetchedSrc = endpoint;
    try {
      const res = await fetch(endpoint, { signal: ac.signal });
      if (!res.ok) return;
      const json = (await res.json()) as unknown;
      const payload = parseNumberPayload(json);
      if (!payload || ac.signal.aborted) return;
      this.value = payload.value;
      this.resolvedAvatars = payload.avatars ?? [];
      this.avatars = this.resolvedAvatars;
      this.emit('k3-load', {
        value: payload.value,
        avatars: this.resolvedAvatars.map((a) => ({ ...a })),
      });
      this.startCount(payload.value);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    }
  }

  private startCount(target: number): void {
    const to = Number.isFinite(target) ? target : 0;
    this.cancelAnim();
    if (prefersReducedMotion() || resolveNumberDuration(this.duration) <= 0) {
      this.displayValue = to;
      return;
    }
    this.animFrom = 0;
    this.animTo = to;
    this.animStart = performance.now();
    this.displayValue = 0;
    const tick = (now: number) => {
      const dur = resolveNumberDuration(this.duration);
      const t = dur <= 0 ? 1 : Math.min(1, (now - this.animStart) / dur);
      const eased = easeOutCubic(t);
      this.displayValue = Math.round(this.animFrom + (this.animTo - this.animFrom) * eased);
      if (t < 1) {
        this.raf = requestAnimationFrame(tick);
      } else {
        this.displayValue = this.animTo;
        this.raf = 0;
      }
    };
    this.raf = requestAnimationFrame(tick);
  }

  private cancelAnim(): void {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private formatValue(n: number): string {
    try {
      return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);
    } catch {
      return String(Math.round(n));
    }
  }

  private renderIcon() {
    return html`
      <span
        class="icon ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon="star"
        aria-hidden="true"
      ></span>
    `;
  }

  override render() {
    const max = resolveMaxAvatars(this.maxAvatars);
    const list = this.showAvatars ? this.resolvedAvatars.slice(0, max) : [];
    const label = this.label?.trim() ?? '';

    return html`
      <div class="figure" aria-live="polite" aria-atomic="true">
        ${this.showIcon ? this.renderIcon() : nothing}
        <span class="value">${this.formatValue(this.displayValue)}</span>
        ${label ? html`<span class="label">${label}</span>` : nothing}
      </div>
      ${list.length
        ? html`
            <div class="avatars" role="list" aria-label="Contributors">
              ${list.map((a) =>
                a.href
                  ? html`
                      <a
                        class="avatar-link"
                        role="listitem"
                        href=${a.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img src=${a.src} alt=${a.alt} loading="lazy" decoding="async" />
                      </a>
                    `
                  : html`
                      <span class="avatar" role="listitem">
                        <img src=${a.src} alt=${a.alt} loading="lazy" decoding="async" />
                      </span>
                    `,
              )}
            </div>
          `
        : nothing}
    `;
  }
}

export default K3NumberAnimation;

if (!customElements.get('k3-number-animation')) {
  customElements.define('k3-number-animation', K3NumberAnimation);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-number-animation': K3NumberAnimation;
  }
}
