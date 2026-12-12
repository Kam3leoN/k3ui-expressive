/**
 * Single vertical scroll wheel (Compose ScrollField / M3E TimeScroll column).
 *
 * @source androidx compose/material3 @ 19991f2c — ScrollField.kt, TimePicker.kt
 *   (TimeScrollImpl); m3e-css .m3e-time-scroll__field
 * @see https://m3e.kyralabs.dev/components/time-picker/
 * @see https://m3.material.io/components/time-pickers/overview
 * Deviations: accepts string `items` for arcade initials; keyboard + wheel
 *   follow WAI-ARIA spinbutton (Compose has limited web key / wheel handling).
 *
 * @fires k3-change — `{ value, index }` when the centred item changes
 * @fires k3-input — `{ value, index }` while dragging (live)
 * @cssprop --k3-scroll-wheel-width — field width (default 100dp · xl)
 * @cssprop --k3-scroll-wheel-height — viewport height (default 152dp · xl)
 * @cssprop --k3-scroll-wheel-item-height — item pitch (default 200dp / 3)
 * @cssprop --k3-scroll-wheel-pages — pages used for item pitch fallback
 * @cssprop --k3-scroll-wheel-size — unselected type size (display medium @ xl)
 * @cssprop --k3-scroll-wheel-selected-size — selected type (display large emphasized)
 * @cssprop --k3-scroll-wheel-fade — top/bottom fade size (default 12%)
 *
 * ```html
 * <k3-scroll-wheel min="0" max="59" value="45" pad="2" size="md"></k3-scroll-wheel>
 * ```
 */

import { html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { K3Element, prefersReducedMotion } from '../../core/index.js';
import { attachDrag, type DragController } from '../../core/drag.js';
import { hostReset } from '../_shared.js';
import {
  SCROLL_WHEEL_SIZE_TOKENS,
  ScrollWheelSpecs,
  indexOfScrollWheelValue,
  resolveScrollWheelItems,
  resolveScrollWheelSize,
  type ScrollWheelSize,
} from './scroll-wheel.specs.js';
import {
  createScrollWheelState,
  itemIndexAtOffset,
  reduceScrollWheel,
  visibleScrollOffsets,
  type ScrollWheelState,
} from './scroll-wheel.state.js';
import { scrollWheelStyles } from './scroll-wheel.styles.js';

/** `k3-change` / `k3-input` detail. */
export interface ScrollWheelChangeDetail {
  value: string;
  index: number;
}

/**
 * One Material 3 Expressive scroll-wheel column.
 */
export class K3ScrollWheel extends K3Element {
  static override styles = [hostReset, scrollWheelStyles];

  /**
   * Explicit labels. When set, `min` / `max` / `step` / `pad` are ignored.
   * Assign an array from JS, or a JSON string attribute.
   */
  @property({
    attribute: 'items',
    converter: {
      fromAttribute: (raw: string | null): string[] => {
        if (!raw) return [];
        try {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed.map((v) => String(v));
          }
        } catch {
          /* comma-separated fallback */
        }
        return raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      },
      toAttribute: (v: string[]) => JSON.stringify(v),
    },
  })
  items: string[] = [];

  /** Inclusive numeric range start (when `items` is empty). */
  @property({ type: Number }) min = 0;

  /** Inclusive numeric range end (when `items` is empty). */
  @property({ type: Number }) max = 9;

  /** Step between numeric values. */
  @property({ type: Number }) step = 1;

  /** Zero-pad width for numeric labels (time: 2). */
  @property({ type: Number }) pad = 0;

  /** Selected label (controlled). */
  @property() value = '';

  /** Wrap from last ↔ first. */
  @property({ type: Boolean }) loop = ScrollWheelSpecs.defaultLoop;

  /**
   * Field size ladder (convention A). XL matches M3E TimeScroll (100×120).
   * @default xl
   */
  @property({ reflect: true })
  size: ScrollWheelSize = ScrollWheelSpecs.defaultSize;

  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private model: ScrollWheelState = createScrollWheelState(0, 1, true);

  @query('.hit') private hitEl!: HTMLElement;

  private labels: string[] = ['0'];
  private drag: DragController | null = null;
  private dragStartOffset = 0;
  /** Ignore the click that follows a completed drag. */
  private suppressClick = false;
  /** Accumulated wheel delta (px) until one item step. */
  private wheelAcc = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    this.tabIndex = this.disabled ? -1 : 0;
    this.setAttribute('role', 'spinbutton');
    this.addEventListener('keydown', this.onKeydown);
    /* Host + hit — wheel works even when the event is dispatched on the CE. */
    this.addEventListener('wheel', this.onWheel, { passive: false });
    this.syncLabels(false);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.onKeydown);
    this.removeEventListener('wheel', this.onWheel);
    this.drag?.destroy();
    this.drag = null;
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    const surface = this.hitEl ?? this;
    this.drag = attachDrag(surface, {
      axis: 'y',
      threshold: ScrollWheelSpecs.dragThresholdPx,
      touchAction: 'none',
      preventScroll: true,
      disabled: () => this.disabled,
      onStart: () => {
        this.dragStartOffset = this.model.dragOffset;
        this.suppressClick = false;
        this.toggleAttribute('data-dragging', true);
      },
      onMove: (d) => {
        if (d.active) this.suppressClick = true;
        const page = this.itemHeight() * ScrollWheelSpecs.dragResistance;
        const offsetItems = this.dragStartOffset + d.dy / page;
        this.model = reduceScrollWheel(this.model, {
          type: 'drag',
          offsetItems,
        });
        this.emitInput();
      },
      onEnd: (d) => {
        this.toggleAttribute('data-dragging', false);
        if (!d.active) {
          /* Tap without drag — click on an item (if any) still works under the hit layer. */
          return;
        }
        const page = this.itemHeight() * ScrollWheelSpecs.dragResistance;
        const velocityItemsPerMs = page > 0 ? d.velocityY / page : 0;
        const prev = this.model.index;
        this.model = reduceScrollWheel(this.model, {
          type: 'release',
          velocityItemsPerMs,
        });
        this.commitValue(prev !== this.model.index);
        if (prefersReducedMotion()) {
          this.model = reduceScrollWheel(this.model, { type: 'settle' });
        } else {
          requestAnimationFrame(() => {
            this.model = reduceScrollWheel(this.model, { type: 'settle' });
          });
        }
      },
    });
  }

  override willUpdate(changed: PropertyValues): void {
    if (
      changed.has('items') ||
      changed.has('min') ||
      changed.has('max') ||
      changed.has('step') ||
      changed.has('pad') ||
      changed.has('loop')
    ) {
      this.syncLabels(false);
    }
    /* Never clobber an in-flight drag from a controlled `value` write. */
    if (
      changed.has('value') &&
      this.labels.length &&
      this.model.phase === 'idle'
    ) {
      const idx = indexOfScrollWheelValue(this.labels, this.value);
      if (idx !== this.model.index) {
        this.model = reduceScrollWheel(this.model, {
          type: 'set-index',
          index: idx,
        });
      }
    }
    if (changed.has('disabled')) {
      this.tabIndex = this.disabled ? -1 : 0;
    }
    if (changed.has('size')) {
      this.size = resolveScrollWheelSize(this.size);
    }
  }

  override updated(): void {
    const v = this.labels[this.model.index] ?? '';
    this.setAttribute('aria-valuenow', String(this.model.index));
    this.setAttribute('aria-valuetext', v);
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', String(Math.max(0, this.labels.length - 1)));
  }

  /** Current centred label. */
  getValue(): string {
    return this.labels[this.model.index] ?? '';
  }

  /** Jump to a label or numeric string. */
  setValue(next: string): void {
    const idx = indexOfScrollWheelValue(this.labels, next);
    const prev = this.model.index;
    this.model = reduceScrollWheel(this.model, { type: 'set-index', index: idx });
    this.commitValue(prev !== this.model.index);
  }

  private itemHeight(): number {
    /* Size-token pitch (ScrollFieldHeight / pages) — matches CSS, no DOM measure. */
    const tokens = SCROLL_WHEEL_SIZE_TOKENS[resolveScrollWheelSize(this.size)];
    return tokens.scrollFieldDp / ScrollWheelSpecs.pages;
  }

  private syncLabels(emit: boolean): void {
    this.labels = resolveScrollWheelItems({
      items: this.items,
      min: this.min,
      max: this.max,
      step: this.step,
      pad: this.pad,
    });
    const idx = this.value
      ? indexOfScrollWheelValue(this.labels, this.value)
      : this.model.index;
    this.model = reduceScrollWheel(this.model, {
      type: 'reconfigure',
      count: this.labels.length,
      loop: this.loop,
    });
    this.model = reduceScrollWheel(this.model, { type: 'set-index', index: idx });
    if (emit) this.commitValue(true);
  }

  private commitValue(changed: boolean): void {
    const value = this.getValue();
    if (this.value !== value) this.value = value;
    if (changed) {
      this.emit('k3-change', {
        value,
        index: this.model.index,
      } satisfies ScrollWheelChangeDetail);
    }
  }

  private emitInput(): void {
    const offset = this.model.dragOffset;
    const snapped = Math.round(offset);
    const liveIndex = itemIndexAtOffset(
      this.model.index,
      -snapped,
      this.labels.length,
      this.loop,
    );
    if (liveIndex == null) return;
    const value = this.labels[liveIndex] ?? '';
    this.emit('k3-input', {
      value,
      index: liveIndex,
    } satisfies ScrollWheelChangeDetail);
  }

  private stepBy(delta: -1 | 1): void {
    const prev = this.model.index;
    this.model = reduceScrollWheel(this.model, { type: 'step', delta });
    this.commitValue(prev !== this.model.index);
  }

  private onWheel = (e: WheelEvent): void => {
    if (this.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    const page = this.itemHeight();
    /* deltaY > 0 = scroll down = later items (index + 1), opposite of finger-drag. */
    this.wheelAcc += e.deltaY;
    const stepPx = Math.max(16, page * 0.35);
    if (Math.abs(this.wheelAcc) < stepPx) return;
    /* One discrete step per wheel event — avoids skipping with large mouse notches. */
    const dir: -1 | 1 = this.wheelAcc > 0 ? 1 : -1;
    this.wheelAcc = 0;
    this.stepBy(dir);
  };

  private onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return;
    let delta: -1 | 1 | 0 = 0;
    switch (e.key) {
      case 'ArrowUp':
      case 'ArrowLeft':
        delta = -1;
        break;
      case 'ArrowDown':
      case 'ArrowRight':
        delta = 1;
        break;
      case 'PageUp':
        delta = -1;
        break;
      case 'PageDown':
        delta = 1;
        break;
      case 'Home':
        e.preventDefault();
        {
          const prev = this.model.index;
          this.model = reduceScrollWheel(this.model, { type: 'set-index', index: 0 });
          this.commitValue(prev !== this.model.index);
        }
        return;
      case 'End':
        e.preventDefault();
        {
          const prev = this.model.index;
          this.model = reduceScrollWheel(this.model, {
            type: 'set-index',
            index: this.labels.length - 1,
          });
          this.commitValue(prev !== this.model.index);
        }
        return;
      default:
        return;
    }
    if (!delta) return;
    e.preventDefault();
    this.stepBy(delta);
  };

  private onHitClick = (e: MouseEvent): void => {
    if (this.suppressClick) {
      this.suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (this.disabled) return;
    const page = this.itemHeight();
    if (page <= 0) return;
    const rect = this.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const center = rect.height / 2;
    /* One neighbour tap at a time — no multi-row jumps. */
    let offset = Math.round((y - center) / page);
    if (offset === 0) return;
    if (offset > 1) offset = 1;
    if (offset < -1) offset = -1;
    const target = itemIndexAtOffset(
      this.model.index,
      offset,
      this.labels.length,
      this.loop,
    );
    if (target == null) return;
    const prev = this.model.index;
    this.model = reduceScrollWheel(this.model, {
      type: 'set-index',
      index: target,
    });
    this.commitValue(prev !== this.model.index);
  };

  override render() {
    const drag = this.model.dragOffset;
    const page = this.itemHeight();
    const offsets = visibleScrollOffsets();
    return html`
      ${offsets.map((base) => {
        const visual = base + drag;
        const idx = itemIndexAtOffset(
          this.model.index,
          base,
          this.labels.length,
          this.loop,
        );
        if (idx == null) return nothing;
        const label = this.labels[idx]!;
        /* M3E: centred row gets display-large-emphasized; others stay display-medium. */
        const selected = base === 0 && Math.abs(drag) < 0.5;
        const y = visual * page;
        return html`
          <span
            class="item"
            part="item"
            data-offset=${base}
            ?data-selected=${selected}
            aria-hidden="true"
            style=${styleMap({
              transform: `translate3d(0, ${y}px, 0)`,
            })}
          >
            <span class="glyph" part="glyph">${label}</span>
          </span>
        `;
      })}
      <div class="hit" @click=${this.onHitClick}></div>
    `;
  }
}

export default K3ScrollWheel;

if (!customElements.get('k3-scroll-wheel')) {
  customElements.define('k3-scroll-wheel', K3ScrollWheel);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-scroll-wheel': K3ScrollWheel;
  }
}
