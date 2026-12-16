import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from '../../../core/index.js';
import { hostReset } from '../../_shared.js';
import {
  PHOTO_STACK_POSITIONS,
  parsePhotoStackPhotos,
  type PhotoStackPhoto,
} from './photo-stack.specs.js';
import { photoStackStyles } from './photo-stack.styles.js';

export {
  PhotoStackSpecs,
  parsePhotoStackPhotos,
  type PhotoStackPhoto,
} from './photo-stack.specs.js';

/**
 * Draggable photo stack — drag or activate the front card to send it to the back.
 *
 * ```html
 * <k3-photo-stack photos='[{"id":"1","src":"...","alt":"A"}]'></k3-photo-stack>
 * ```
 *
 * @fires k3-cycle — `{ order: string[] }` after the front card moves to the back
 */
export class K3PhotoStack extends K3Element {
  static override styles = [hostReset, photoStackStyles];

  /** JSON array of photos (or assign `PhotoStackPhoto[]` in JS). */
  @property({
    type: String,
    converter: {
      fromAttribute: (v) => v ?? '[]',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? [])),
    },
  })
  photos: string | PhotoStackPhoto[] = '[]';

  @state() private order: number[] = [];
  @state() private dragX = 0;

  private justDragged = false;
  private dragging = false;
  private pointerId: number | null = null;
  private startX = 0;
  private photosCache: PhotoStackPhoto[] = [];

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('photos')) {
      this.photosCache = parsePhotoStackPhotos(this.photos);
      if (
        this.order.length !== this.photosCache.length ||
        this.order.some((i) => i < 0 || i >= this.photosCache.length)
      ) {
        this.order = this.photosCache.map((_, i) => i);
      }
    }
  }

  private cycle(): void {
    if (this.photosCache.length < 2) return;
    const next = [...this.order.slice(1), this.order[0]!];
    this.order = next;
    this.dragX = 0;
    this.dispatchEvent(
      new CustomEvent('k3-cycle', {
        bubbles: true,
        composed: true,
        detail: { order: next.map((i) => this.photosCache[i]!.id) },
      }),
    );
  }

  private onFrontPointerDown = (e: PointerEvent): void => {
    if (prefersReducedMotion()) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.dragging = true;
    this.pointerId = e.pointerId;
    this.startX = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  private onFrontPointerMove = (e: PointerEvent): void => {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    this.dragX = e.clientX - this.startX;
  };

  private onFrontPointerUp = (e: PointerEvent): void => {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    const moved = Math.abs(this.dragX) > 8;
    this.dragging = false;
    this.pointerId = null;
    this.dragX = 0;
    if (moved) {
      this.justDragged = true;
      this.cycle();
    }
  };

  private onFrontClick = (): void => {
    if (this.justDragged) {
      this.justDragged = false;
      return;
    }
    this.cycle();
  };

  private onFrontKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.cycle();
    }
  };

  private cardTransform(pos: number, isFront: boolean): string {
    const rest = PHOTO_STACK_POSITIONS[Math.min(pos, PHOTO_STACK_POSITIONS.length - 1)]!;
    const x = rest.x + (isFront ? this.dragX : 0);
    const rotate = isFront && this.dragging ? this.dragX * 0.05 : 0;
    const transition =
      this.dragging && isFront
        ? 'none'
        : prefersReducedMotion()
          ? 'none'
          : 'transform 280ms cubic-bezier(0.2, 0, 0, 1)';
    return `transform: translate(${x}px, ${rest.y}px) scale(${rest.scale}) rotate(${rotate}deg); transition: ${transition}; z-index: ${this.photosCache.length - pos}`;
  }

  override render() {
    if (!this.photosCache.length) return html`${nothing}`;
    return html`
      <div class="stack" part="stack">
        ${this.order.map((photoIndex, pos) => {
          const photo = this.photosCache[photoIndex];
          if (!photo) return nothing;
          const isFront = pos === 0;
          return html`
            <div
              class="card ${isFront ? 'is-front' : ''}"
              part="card"
              style=${this.cardTransform(pos, isFront)}
              role=${isFront ? 'button' : nothing}
              tabindex=${isFront ? 0 : -1}
              aria-label=${isFront ? `${photo.name ?? photo.alt} — next` : nothing}
              @pointerdown=${isFront ? this.onFrontPointerDown : nothing}
              @pointermove=${isFront ? this.onFrontPointerMove : nothing}
              @pointerup=${isFront ? this.onFrontPointerUp : nothing}
              @pointercancel=${isFront ? this.onFrontPointerUp : nothing}
              @click=${isFront ? this.onFrontClick : nothing}
              @keydown=${isFront ? this.onFrontKeyDown : nothing}
            >
              <img src=${photo.src} alt=${photo.alt} draggable="false" />
              ${photo.name || photo.role
                ? html`
                    <div class="caption ${isFront ? '' : 'is-hidden'}" part="caption">
                      ${photo.name ? html`<span class="name">${photo.name}</span>` : nothing}
                      ${photo.role ? html`<span class="role">${photo.role}</span>` : nothing}
                    </div>
                  `
                : nothing}
              ${pos > 0
                ? html`<span
                    class="veil"
                    aria-hidden="true"
                    style=${`opacity: ${pos === 1 ? 0.2 : 0.36}`}
                  ></span>`
                : nothing}
            </div>
          `;
        })}
      </div>
    `;
  }
}

export default K3PhotoStack;

if (!customElements.get('k3-photo-stack')) {
  customElements.define('k3-photo-stack', K3PhotoStack);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-photo-stack': K3PhotoStack;
  }
}
