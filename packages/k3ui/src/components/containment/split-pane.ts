import { html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { splitPaneStyles } from './split-pane.styles.js';

export type SplitPaneOrientation = 'horizontal' | 'vertical' | 'auto';

const ORIENTATIONS: readonly SplitPaneOrientation[] = ['horizontal', 'vertical', 'auto'];

function parseDetents(raw: string | string[] | null | undefined): number[] {
  if (Array.isArray(raw)) {
    return raw.map(Number).filter((n) => Number.isFinite(n));
  }
  if (!raw || typeof raw !== 'string') return [];
  return raw
    .trim()
    .split(/\s+/)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}

/**
 * Dual-view layout with a movable drag handle — API aligned with Material 3 Expressive 'Material 3'
 * (@see https://Material 3 Expressive.github.io/Material 3 Expressive/#/components/split-pane.html).
 *
 * ```html
 * <k3-split-pane value="50">
 *   <div slot="start">…</div>
 *   <div slot="end">…</div>
 * </k3-split-pane>
 * ```
 */
export class K3SplitPane extends K3Element {
  static override styles = [hostReset, ...splitPaneStyles];

  /** Start pane size as a percentage (0–100). */
  @property({ type: Number }) value = 50;
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;
  @property({ type: Number }) step = 1;
  @property({ attribute: 'overshoot-limit', type: Number }) overshootLimit = 4;
  /** Space-separated detent percentages, e.g. '"0 25 50 75 100"'. */
  @property({
    attribute: 'detents',
    converter: {
      fromAttribute: (v: string | null) => parseDetents(v),
      toAttribute: (v: number[]) => (v?.length ? v.join(' ') : null),
    },
  })
  detents: number[] = [];
  @property({ attribute: 'wrap-detents', type: Boolean }) wrapDetents = false;
  @property({ reflect: true }) orientation: SplitPaneOrientation = 'horizontal';
  @property() label = 'Resize panes';
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private resolvedOrientation: 'horizontal' | 'vertical' = 'horizontal';
  @state() private withStart = false;
  @state() private withEnd = false;

  @query('.base') private baseEl!: HTMLElement;

  private mq: MediaQueryList | null = null;
  private drag: { startValue: number; size: number; min: number; max: number } | null = null;
  private valueDirty = false;
  private static nextId = 0;
  private readonly startPaneId = `k3-split-start-${K3SplitPane.nextId++}`;

  get currentOrientation(): 'horizontal' | 'vertical' {
    return this.resolvedOrientation;
  }

  /** Snap to min (or closest detent). */
  collapse(): void {
    this.snapToValue(this.min);
  }

  /** Snap to max (or closest detent). */
  expand(): void {
    this.snapToValue(this.max);
  }

  /** Move to a value, snapping to the nearest detent when configured. */
  snapToValue(value: number): void {
    const next = this.clampToDetentOrRange(value);
    this.commitValue(next, true);
  }

  private clamp(n: number, lo: number, hi: number): number {
    return Math.min(hi, Math.max(lo, n));
  }

  private clampToDetentOrRange(value: number): number {
    if (this.detents.length) {
      let best = this.detents[0]!;
      let bestDist = Math.abs(best - value);
      for (const d of this.detents) {
        const dist = Math.abs(d - value);
        if (dist < bestDist) {
          best = d;
          bestDist = dist;
        }
      }
      return this.clamp(best, this.min, this.max);
    }
    return this.clamp(value, this.min, this.max);
  }

  private emitBeforeInput(next: number): boolean {
    return this.dispatchEvent(
      new InputEvent('beforeinput', {
        bubbles: true,
        cancelable: true,
        composed: true,
        data: String(next),
      }),
    );
  }

  private commitValue(next: number, final: boolean): void {
    const v = this.clamp(next, this.min - this.overshootLimit, this.max + this.overshootLimit);
    if (!this.emitBeforeInput(v)) return;
    this.value = v;
    this.applyValueCss();
    this.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    this.emit('k3-input', { value: this.value });
    if (final) {
      this.value = this.clampToDetentOrRange(this.value);
      this.applyValueCss();
      this.dispatchEvent(new Event('change', { bubbles: true }));
      this.emit('k3-change', { value: this.value });
    }
  }

  private applyValueCss(): void {
    this.style.setProperty('--k3-split-pane-value', `${this.value}%`);
    this.baseEl?.style.setProperty('--k3-split-pane-value', `${this.value}%`);
  }

  private syncOrientation(): void {
    if (this.orientation === 'auto') {
      this.resolvedOrientation = this.mq?.matches ? 'vertical' : 'horizontal';
    } else {
      this.resolvedOrientation = this.orientation === 'vertical' ? 'vertical' : 'horizontal';
    }
    this.toggleAttribute('data-vertical', this.resolvedOrientation === 'vertical');
  }

  private syncSlots(): void {
    this.withStart = this.slotVisible('start');
    this.withEnd = this.slotVisible('end');
    this.toggleAttribute('data-with-start', this.withStart);
    this.toggleAttribute('data-with-end', this.withEnd);
  }

  private slotVisible(name: 'start' | 'end'): boolean {
    const els = [...this.querySelectorAll(`[slot="${name}"]`)];
    if (!els.length && name === 'start') {
      /* also accept unslotted? Material 3 Expressive requires named slots */
    }
    return els.length > 0 && !els.every((el) => el.hasAttribute('hidden'));
  }

  private valueText(): string {
    const value = Math.round(this.value);
    const vert = this.resolvedOrientation === 'vertical';
    const rtl = getComputedStyle(this).direction === 'rtl';
    if (value >= 48 && value <= 52) return 'Panes equally sized';
    if (value === 0) {
      return vert ? 'Top pane collapsed' : rtl ? 'Right pane collapsed' : 'Left pane collapsed';
    }
    if (value === 100) {
      return vert ? 'Bottom pane collapsed' : rtl ? 'Left pane collapsed' : 'Right pane collapsed';
    }
    return vert
      ? `Top pane ${value}%, bottom pane ${100 - value}%`
      : rtl
        ? `Left pane ${100 - value}%, right pane ${value}%`
        : `Left pane ${value}%, right pane ${100 - value}%`;
  }

  private cycleDetent(): void {
    if (!this.detents.length) return;
    const sorted = [...this.detents].sort((a, b) => a - b);
    let idx = sorted.findIndex((d) => d > this.value + 0.01);
    if (idx < 0) idx = this.wrapDetents ? 0 : sorted.length - 1;
    this.snapToValue(sorted[idx]!);
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.disabled || e.button !== 0) return;
    const handle = e.currentTarget as HTMLElement;
    handle.setPointerCapture(e.pointerId);
    this.toggleAttribute('data-pressed', true);
    this.valueDirty = false;
    let min = this.min;
    let max = this.max;
    if (this.detents.length) {
      const sorted = [...this.detents].sort((a, b) => a - b);
      if (min === 0) min = sorted[0] ?? 0;
      if (max === 100) max = sorted[sorted.length - 1] ?? 100;
    }
    const size =
      this.resolvedOrientation === 'vertical' ? this.clientHeight : this.clientWidth;
    this.drag = { startValue: this.value, size, min, max };
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.drag || this.disabled) return;
    const rect = this.getBoundingClientRect();
    const rtl = getComputedStyle(this).direction === 'rtl';
    let ratio: number;
    if (this.resolvedOrientation === 'vertical') {
      ratio = ((e.clientY - rect.top) / rect.height) * 100;
    } else {
      ratio = ((e.clientX - rect.left) / rect.width) * 100;
      if (rtl) ratio = 100 - ratio;
    }
    let value = ratio;
    if (value < this.drag.min) {
      const overshoot = this.drag.min - value;
      value = this.drag.min - (this.overshootLimit * overshoot) / (overshoot + this.overshootLimit);
    } else if (value > this.drag.max) {
      const overshoot = value - this.drag.max;
      value = this.drag.max + (this.overshootLimit * overshoot) / (overshoot + this.overshootLimit);
    }
    this.valueDirty = true;
    if (!this.emitBeforeInput(value)) return;
    this.value = value;
    this.applyValueCss();
    this.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    this.emit('k3-input', { value: this.value });
  };

  private onPointerUp = (): void => {
    if (!this.drag) return;
    this.drag = null;
    this.toggleAttribute('data-pressed', false);
    if (this.valueDirty) {
      this.value = this.clampToDetentOrRange(this.value);
      this.applyValueCss();
      this.dispatchEvent(new Event('change', { bubbles: true }));
      this.emit('k3-change', { value: this.value });
    }
    this.valueDirty = false;
  };

  private onDblClick = (): void => {
    if (this.disabled) return;
    this.cycleDetent();
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.disabled) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const vert = this.resolvedOrientation === 'vertical';
    const step = this.detents.length ? 0 : this.step;
    let next: number | null = null;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        if (vert) break;
        next = this.value + (rtl ? step || 1 : -(step || 1));
        if (this.detents.length) {
          const sorted = [...this.detents].sort((a, b) => a - b);
          const cur = sorted.reduce((best, d) =>
            Math.abs(d - this.value) < Math.abs(best - this.value) ? d : best,
          );
          const idx = sorted.indexOf(cur);
          next = sorted[rtl ? idx + 1 : idx - 1] ?? cur;
        }
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (vert) break;
        next = this.value + (rtl ? -(step || 1) : step || 1);
        if (this.detents.length) {
          const sorted = [...this.detents].sort((a, b) => a - b);
          const cur = sorted.reduce((best, d) =>
            Math.abs(d - this.value) < Math.abs(best - this.value) ? d : best,
          );
          const idx = sorted.indexOf(cur);
          next = sorted[rtl ? idx - 1 : idx + 1] ?? cur;
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!vert) break;
        next = this.value - (step || 1);
        if (this.detents.length) {
          const sorted = [...this.detents].sort((a, b) => a - b);
          const cur = sorted.reduce((best, d) =>
            Math.abs(d - this.value) < Math.abs(best - this.value) ? d : best,
          );
          next = sorted[sorted.indexOf(cur) - 1] ?? cur;
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!vert) break;
        next = this.value + (step || 1);
        if (this.detents.length) {
          const sorted = [...this.detents].sort((a, b) => a - b);
          const cur = sorted.reduce((best, d) =>
            Math.abs(d - this.value) < Math.abs(best - this.value) ? d : best,
          );
          next = sorted[sorted.indexOf(cur) + 1] ?? cur;
        }
        break;
      case 'Home':
        e.preventDefault();
        next = this.min;
        break;
      case 'End':
        e.preventDefault();
        next = this.max;
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        this.cycleDetent();
        return;
      default:
        return;
    }
    if (next !== null) this.snapToValue(next);
  };

  private onMq = (): void => this.syncOrientation();

  override connectedCallback(): void {
    super.connectedCallback();
    this.mq = matchMedia('(max-width: 599.98px)');
    this.mq.addEventListener('change', this.onMq);
    this.syncOrientation();
    this.syncSlots();
    this.applyValueCss();
  }

  override disconnectedCallback(): void {
    this.mq?.removeEventListener('change', this.onMq);
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('orientation')) {
      if (!ORIENTATIONS.includes(this.orientation)) this.orientation = 'horizontal';
      this.syncOrientation();
    }
  }

  override updated(changed: PropertyValues): void {
    if (changed.has('value')) this.applyValueCss();
    if (changed.has('withStart') || changed.has('withEnd')) {
      this.toggleAttribute('data-with-start', this.withStart);
      this.toggleAttribute('data-with-end', this.withEnd);
    }
  }

  override firstUpdated(): void {
    this.syncSlots();
    this.applyValueCss();
  }

  override render() {
    const ariaOrientation =
      this.resolvedOrientation === 'horizontal' ? 'vertical' : 'horizontal';
    return html`
      <div class="base" part="base">
        <div
          class="start k3-scroll"
          part="start"
          id=${this.startPaneId}
          ?inert=${this.value <= 0}
        >
          <slot name="start" @slotchange=${() => this.syncSlots()}></slot>
        </div>
        <div
          class="drag-handle k3-state-layer"
          part="handle"
          role="separator"
          tabindex=${this.disabled ? nothing : 0}
          aria-label=${this.label}
          aria-controls=${this.startPaneId}
          aria-disabled=${this.disabled ? 'true' : nothing}
          aria-orientation=${ariaOrientation}
          aria-valuemin=${this.min}
          aria-valuemax=${this.max}
          aria-valuenow=${Math.round(this.value)}
          aria-valuetext=${this.valueText()}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
          @dblclick=${this.onDblClick}
          @keydown=${this.onKeyDown}
        >
          ${this.disabled
            ? nothing
            : html`<span class="handle" aria-hidden="true"></span
                ><span class="touch" aria-hidden="true"></span>`}
        </div>
        <div class="end k3-scroll" part="end" ?inert=${this.value >= 100}>
          <slot name="end" @slotchange=${() => this.syncSlots()}></slot>
        </div>
      </div>
    `;
  }
}

export default K3SplitPane;

declare global {
  interface HTMLElementTagNameMap {
    'k3-split-pane': K3SplitPane;
  }
}

if (!customElements.get('k3-split-pane')) {
  customElements.define('k3-split-pane', K3SplitPane);
}
