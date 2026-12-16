import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from '../../../core/index.js';
import { hostReset } from '../../_shared.js';
import {
  SwipeDeckSpecs,
  parseSwipeDeckItems,
  parseSwipeDeckLabels,
  resolveRotationFactor,
  resolveStackOffset,
  resolveStackSize,
  resolveSwipeThreshold,
  type SwipeDeckItem,
  type SwipeDeckLabels,
  type SwipeDirection,
} from './swipe-deck.specs.js';
import { swipeDeckStyles } from './swipe-deck.styles.js';

export {
  SwipeDeckSpecs,
  parseSwipeDeckItems,
  parseSwipeDeckLabels,
  resolveRotationFactor,
  resolveStackOffset,
  resolveStackSize,
  resolveSwipeThreshold,
  type SwipeDeckItem,
  type SwipeDeckLabels,
  type SwipeDirection,
} from './swipe-deck.specs.js';

/**
 * Stacked swipe deck — drag or keyboard to dismiss the front card.
 *
 * ```html
 * <k3-swipe-deck
 *   items='[{"id":"1","title":"A","image":"...","body":"..."}]'
 * ></k3-swipe-deck>
 * ```
 *
 * @fires k3-swipe — `{ id, direction: 'left'|'right' }`
 * @fires k3-empty — when the active queue is empty
 */
export class K3SwipeDeck extends K3Element {
  static override styles = [hostReset, swipeDeckStyles];

  /** JSON array of cards (or assign `SwipeDeckItem[]` in JS). */
  @property({
    converter: {
      fromAttribute: (v) => v ?? '[]',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? [])),
    },
  })
  items: string | SwipeDeckItem[] = '[]';

  /** JSON `{ left?, right? }` stamp labels. */
  @property({
    converter: {
      fromAttribute: (v) => v ?? '',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? {})),
    },
  })
  labels: string | Partial<SwipeDeckLabels> = '';

  @property({ type: Number }) threshold: number = SwipeDeckSpecs.defaultThreshold;

  @property({ type: Number, attribute: 'stack-size' }) stackSize: number =
    SwipeDeckSpecs.defaultStackSize;

  @property({ type: Number, attribute: 'stack-offset' }) stackOffset: number =
    SwipeDeckSpecs.defaultStackOffset;

  @property({ type: Number, attribute: 'rotation-factor' }) rotationFactor: number =
    SwipeDeckSpecs.defaultRotationFactor;

  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private queue: SwipeDeckItem[] = [];
  @state() private dragX = 0;
  @state() private dragY = 0;
  @state() private dragging = false;
  @state() private flying = false;

  @query('.card.is-front') private frontEl?: HTMLElement;

  private itemsCache: SwipeDeckItem[] = [];
  private labelsCache: SwipeDeckLabels = { ...SwipeDeckSpecs.defaultLabels };
  private pointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private lastX = 0;
  private lastT = 0;
  private velocityX = 0;
  /** Slotted card elements keyed by data-id (wrapped into shadow shells). */
  private slotNodes = new Map<string, Element>();
  private useSlots = false;
  private emptiedFired = false;
  private commitLock = false;
  private wrappers = new Map<string, HTMLElement>();

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    this.setAttribute('role', SwipeDeckSpecs.accessibility.role);
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', SwipeDeckSpecs.accessibility.ariaLabel);
    }
    this.addEventListener('keydown', this.onHostKeyDown);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.onHostKeyDown);
    this.releasePointer();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('threshold')) this.threshold = resolveSwipeThreshold(this.threshold);
    if (changed.has('stackSize')) this.stackSize = resolveStackSize(this.stackSize);
    if (changed.has('stackOffset')) this.stackOffset = resolveStackOffset(this.stackOffset);
    if (changed.has('rotationFactor')) {
      this.rotationFactor = resolveRotationFactor(this.rotationFactor);
    }
    if (changed.has('labels')) {
      this.labelsCache = parseSwipeDeckLabels(this.labels);
    }
    if (changed.has('items')) {
      this.itemsCache = parseSwipeDeckItems(this.items);
      if (this.itemsCache.length) {
        this.useSlots = false;
        this.queue = [...this.itemsCache];
        this.emptiedFired = this.queue.length === 0;
        this.resetDrag();
      }
    }
  }

  /** Programmatic swipe left. */
  swipeLeft(): void {
    void this.commit('left');
  }

  /** Programmatic swipe right. */
  swipeRight(): void {
    void this.commit('right');
  }

  /** Restore the full queue from current `items` / slotted cards. */
  reset(): void {
    this.commitLock = false;
    this.flying = false;
    this.resetDrag();
    if (this.useSlots) {
      this.queue = [...this.slotNodes.keys()].map((id) => ({ id }));
    } else {
      this.queue = [...this.itemsCache];
    }
    this.emptiedFired = this.queue.length === 0;
  }

  private resetDrag(): void {
    this.dragX = 0;
    this.dragY = 0;
    this.dragging = false;
    this.velocityX = 0;
  }

  private releasePointer(): void {
    this.pointerId = null;
    this.dragging = false;
  }

  private frontId(): string | null {
    return this.queue[0]?.id ?? null;
  }

  private onSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement;
    const assigned = slot.assignedElements({ flatten: true });
    if (!assigned.length) {
      if (!this.itemsCache.length) {
        this.useSlots = false;
        this.slotNodes.clear();
        this.queue = [];
      }
      return;
    }
    // Prefer JSON when items are provided.
    if (this.itemsCache.length) return;

    const next = new Map<string, Element>();
    for (const el of assigned) {
      const id = el.getAttribute('data-id') || el.id;
      if (!id) continue;
      next.set(id, el);
    }
    if (!next.size) return;

    this.useSlots = true;
    this.slotNodes = next;
    const ids = [...next.keys()];
    const kept = this.queue.filter((q) => next.has(q.id));
    this.queue = kept.length ? kept : ids.map((id) => ({ id }));
    this.emptiedFired = this.queue.length === 0;
    void this.updateComplete.then(() => this.syncSlotWrappers());
  };

  private ensureWrapper(id: string): HTMLElement {
    let wrap = this.wrappers.get(id);
    if (wrap) return wrap;
    wrap = document.createElement('div');
    wrap.className = 'slot-host';
    wrap.part.add('slot-host');
    wrap.dataset.id = id;
    this.wrappers.set(id, wrap);
    return wrap;
  }

  private syncSlotWrappers(): void {
    if (!this.useSlots) return;
    for (const item of this.queue.slice(0, this.stackSize)) {
      const node = this.slotNodes.get(item.id);
      const shell = this.renderRoot.querySelector(
        `.card[data-id="${CSS.escape(item.id)}"] .slot-anchor`,
      ) as HTMLElement | null;
      if (!node || !shell) continue;
      const wrap = this.ensureWrapper(item.id);
      if (node.parentElement !== wrap) wrap.appendChild(node);
      if (wrap.parentElement !== shell) shell.appendChild(wrap);
    }
  }

  private onHostKeyDown = (e: KeyboardEvent): void => {
    if (this.disabled || this.flying || this.commitLock) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      void this.commit('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      void this.commit('right');
    }
  };

  private onFrontPointerDown = (e: PointerEvent): void => {
    if (this.disabled || this.flying || this.commitLock) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.dragging = true;
    this.pointerId = e.pointerId;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.lastX = e.clientX;
    this.lastT = performance.now();
    this.velocityX = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  private onFrontPointerMove = (e: PointerEvent): void => {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    const now = performance.now();
    const dt = Math.max(1, now - this.lastT);
    const dx = e.clientX - this.startX;
    const dy = e.clientY - this.startY;
    this.velocityX = (e.clientX - this.lastX) / dt;
    this.lastX = e.clientX;
    this.lastT = now;
    this.dragX = dx;
    this.dragY = Math.max(
      -SwipeDeckSpecs.dragYLimit,
      Math.min(SwipeDeckSpecs.dragYLimit, dy),
    );
  };

  private onFrontPointerUp = (e: PointerEvent): void => {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    this.dragging = false;
    this.pointerId = null;
    const thr = this.threshold;
    const fast = Math.abs(this.velocityX) >= SwipeDeckSpecs.velocityCommit;
    if (this.dragX > thr || (fast && this.velocityX > 0 && this.dragX > thr * 0.35)) {
      void this.commit('right');
    } else if (this.dragX < -thr || (fast && this.velocityX < 0 && this.dragX < -thr * 0.35)) {
      void this.commit('left');
    } else {
      this.snapBack();
    }
  };

  private snapBack(): void {
    if (prefersReducedMotion()) {
      this.resetDrag();
      return;
    }
    const el = this.frontEl;
    if (!el) {
      this.resetDrag();
      return;
    }
    const fromX = this.dragX;
    const fromY = this.dragY;
    const anim = el.animate(
      [
        { transform: this.frontTransform(fromX, fromY) },
        { transform: this.frontTransform(0, 0) },
      ],
      {
        duration: SwipeDeckSpecs.snapBackMs,
        easing: 'cubic-bezier(0.2, 0, 0, 1)',
        fill: 'forwards',
      },
    );
    anim.finished
      .then(() => {
        anim.cancel();
        this.resetDrag();
      })
      .catch(() => this.resetDrag());
  }

  private async commit(direction: SwipeDirection): Promise<void> {
    if (this.disabled || this.commitLock) return;
    const id = this.frontId();
    if (!id) return;
    this.commitLock = true;
    this.dragging = false;
    this.pointerId = null;

    const sign = direction === 'right' ? 1 : -1;
    const targetX = sign * (typeof window !== 'undefined' ? window.innerWidth : 800);

    if (prefersReducedMotion()) {
      this.finishRemove(id, direction);
      return;
    }

    this.flying = true;
    const el = this.frontEl;
    if (el) {
      const fromX = this.dragX || sign * 24;
      const fromY = this.dragY;
      try {
        await el.animate(
          [
            { transform: this.frontTransform(fromX, fromY), opacity: 1 },
            { transform: this.frontTransform(targetX, fromY * 0.4), opacity: 0.85 },
          ],
          {
            duration: SwipeDeckSpecs.flyOutMs,
            easing: 'cubic-bezier(0.2, 0, 0, 1)',
            fill: 'forwards',
          },
        ).finished;
      } catch {
        /* cancelled */
      }
    }
    this.flying = false;
    this.finishRemove(id, direction);
  }

  private finishRemove(id: string, direction: SwipeDirection): void {
    this.queue = this.queue.filter((q) => q.id !== id);
    this.resetDrag();
    this.commitLock = false;
    this.dispatchEvent(
      new CustomEvent('k3-swipe', {
        bubbles: true,
        composed: true,
        detail: { id, direction },
      }),
    );
    if (this.queue.length === 0 && !this.emptiedFired) {
      this.emptiedFired = true;
      this.dispatchEvent(
        new CustomEvent('k3-empty', {
          bubbles: true,
          composed: true,
          detail: {},
        }),
      );
    }
  }

  private frontTransform(x: number, y: number): string {
    const rot = (x / 100) * this.rotationFactor;
    return `translate(${x}px, ${y}px) rotate(${rot}deg)`;
  }

  private stackStyle(pos: number, isFront: boolean): string {
    if (isFront) {
      const transition =
        this.dragging || this.flying || prefersReducedMotion()
          ? 'none'
          : 'transform 220ms cubic-bezier(0.2, 0, 0, 1)';
      return `transform: ${this.frontTransform(this.dragX, this.dragY)}; transition: ${transition}; z-index: ${100 - pos}`;
    }
    const offset = this.stackOffset * pos;
    const scale = Math.max(0.86, 1 - pos * 0.04);
    const transition = prefersReducedMotion()
      ? 'none'
      : 'transform 220ms cubic-bezier(0.2, 0, 0, 1)';
    return `transform: translateY(${offset}px) scale(${scale}); transition: ${transition}; z-index: ${100 - pos}`;
  }

  private stampOpacity(side: SwipeDirection): number {
    if (!this.dragging && !this.flying) return 0;
    const x = this.dragX;
    if (side === 'right') return Math.min(1, Math.max(0, x / this.threshold));
    return Math.min(1, Math.max(0, -x / this.threshold));
  }

  private renderJsonCard(item: SwipeDeckItem): TemplateResult {
    const initial = (item.title || item.id || '?').slice(0, 1).toUpperCase();
    return html`
      ${item.image
        ? html`<div class="media" part="media">
            <img src=${item.image} alt="" draggable="false" />
          </div>`
        : html`<div class="media media-fallback" part="media" aria-hidden="true">${initial}</div>`}
      ${item.title || item.body
        ? html`
            <div class="body" part="body">
              ${item.title ? html`<h3 class="title" part="title">${item.title}</h3>` : nothing}
              ${item.body ? html`<p class="text" part="text">${item.body}</p>` : nothing}
            </div>
          `
        : nothing}
    `;
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.useSlots) this.syncSlotWrappers();
  }

  override render() {
    const visible = this.queue.slice(0, this.stackSize);
    const labels = this.labelsCache;

    return html`
      <div class="deck" part="deck">
        ${visible.length === 0
          ? html`<div class="empty" part="empty">No more cards</div>`
          : visible.map((item, pos) => {
              const isFront = pos === 0;
              const rightOp = isFront ? this.stampOpacity('right') : 0;
              const leftOp = isFront ? this.stampOpacity('left') : 0;
              return html`
                <div
                  class="card ${isFront ? 'is-front' : ''} ${this.dragging && isFront
                    ? 'is-dragging'
                    : ''} ${this.flying && isFront ? 'is-flying' : ''}"
                  part="card"
                  data-id=${item.id}
                  style=${this.stackStyle(pos, isFront)}
                  @pointerdown=${isFront ? this.onFrontPointerDown : nothing}
                  @pointermove=${isFront ? this.onFrontPointerMove : nothing}
                  @pointerup=${isFront ? this.onFrontPointerUp : nothing}
                  @pointercancel=${isFront ? this.onFrontPointerUp : nothing}
                >
                  ${this.useSlots
                    ? html`<div class="slot-anchor"></div>`
                    : this.renderJsonCard(item)}
                  ${isFront
                    ? html`
                        <div
                          class="wash wash--right"
                          style=${`opacity: ${rightOp}`}
                          aria-hidden="true"
                        ></div>
                        <div
                          class="wash wash--left"
                          style=${`opacity: ${leftOp}`}
                          aria-hidden="true"
                        ></div>
                        <span
                          class="stamp stamp--right"
                          style=${`opacity: ${rightOp}`}
                          aria-hidden="true"
                          >${labels.right}</span
                        >
                        <span
                          class="stamp stamp--left"
                          style=${`opacity: ${leftOp}`}
                          aria-hidden="true"
                          >${labels.left}</span
                        >
                      `
                    : nothing}
                </div>
              `;
            })}
      </div>
      <slot name="card" @slotchange=${this.onSlotChange}></slot>
    `;
  }
}

export default K3SwipeDeck;

if (!customElements.get('k3-swipe-deck')) {
  customElements.define('k3-swipe-deck', K3SwipeDeck);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-swipe-deck': K3SwipeDeck;
  }
}
