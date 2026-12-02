import { html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from 'k3ui';
import { hostReset } from '../_shared.js';
import {
  EmojiReactionSpecs,
  parseEmojiReactions,
  parsePickerEmojis,
  resolveBurstCount,
  resolveEmojiReactionSize,
  type EmojiReactionItem,
  type EmojiReactionSize,
} from './emoji-reaction.specs.js';
import { emojiReactionStyles } from './emoji-reaction.styles.js';

export type { EmojiReactionItem, EmojiReactionSize } from './emoji-reaction.specs.js';
export {
  EmojiReactionSpecs,
  EmojiReactionChipDp,
  parseEmojiReactions,
  parsePickerEmojis,
  resolveBurstCount,
  resolveEmojiReactionSize,
} from './emoji-reaction.specs.js';

type PopoverEl = HTMLElement & {
  showPopover?: () => void;
  hidePopover?: () => void;
  popover?: string;
};

function openPopoverLayer(el: HTMLElement): boolean {
  const host = el as PopoverEl;
  if (typeof host.showPopover !== 'function') return false;
  try {
    host.popover = 'manual';
    host.showPopover();
    return host.matches(':popover-open');
  } catch {
    return false;
  }
}

function closePopoverLayer(el: HTMLElement): void {
  const host = el as PopoverEl;
  try {
    if (typeof host.hidePopover === 'function' && host.matches(':popover-open')) {
      host.hidePopover();
    }
  } catch {
    /* ignore */
  }
}

/**
 * Row of emoji reaction chips with optional picker and burst particles.
 *
 * ```html
 * <k3-emoji-reaction
 *   reactions='[{"id":"fire","emoji":"🔥","label":"Fire","count":3}]'
 *   show-picker
 * ></k3-emoji-reaction>
 * ```
 *
 * @fires k3-react — `{ id, reacted }` after a chip toggle or picker add
 */
export class K3EmojiReaction extends K3Element {
  static override styles = [hostReset, emojiReactionStyles];

  /** JSON string or assign `EmojiReactionItem[]`. */
  @property({
    converter: {
      fromAttribute: (v) => v ?? '[]',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? [])),
    },
  })
  reactions: string | EmojiReactionItem[] = '[]';

  @property({ reflect: true }) size: EmojiReactionSize = EmojiReactionSpecs.defaultSize;

  @property({ type: Boolean, attribute: 'allow-multiple' }) allowMultiple: boolean =
    EmojiReactionSpecs.defaultAllowMultiple;

  @property({ type: Boolean }) burst: boolean = EmojiReactionSpecs.defaultBurst;

  @property({ type: Number, attribute: 'burst-count' }) burstCount: number =
    EmojiReactionSpecs.defaultBurstCount;

  @property({ type: Boolean, attribute: 'show-picker' }) showPicker: boolean =
    EmojiReactionSpecs.defaultShowPicker;

  /** JSON string array of emoji strings. */
  @property({
    attribute: 'picker-emojis',
    converter: {
      fromAttribute: (v) => v ?? JSON.stringify(EmojiReactionSpecs.defaultPickerEmojis),
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? [])),
    },
  })
  pickerEmojis: string | string[] = [...EmojiReactionSpecs.defaultPickerEmojis];

  @property({ type: Boolean, attribute: 'default-picker-open' }) defaultPickerOpen: boolean =
    EmojiReactionSpecs.defaultPickerOpen;

  @state() private items: EmojiReactionItem[] = [];
  @state() private pickerOpen = false;

  @query('.picker') private pickerEl?: HTMLElement;
  @query('.burst-layer') private burstLayer?: HTMLElement;

  private docPointerBound = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.items = parseEmojiReactions(this.reactions);
    if (this.defaultPickerOpen && this.showPicker) {
      this.pickerOpen = true;
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unbindDocPointer();
    if (this.pickerEl) closePopoverLayer(this.pickerEl);
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('size')) this.size = resolveEmojiReactionSize(this.size);
    if (changed.has('burstCount')) this.burstCount = resolveBurstCount(this.burstCount);
    if (changed.has('reactions')) {
      this.items = parseEmojiReactions(this.reactions);
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('pickerOpen') || (changed.has('showPicker') && this.pickerOpen)) {
      void this.syncPickerLayer();
    }
  }

  /** Current reaction list (live). */
  getReactions(): EmojiReactionItem[] {
    return this.items.map((r) => ({ ...r }));
  }

  /** Replace reactions programmatically. */
  setReactions(next: EmojiReactionItem[] | string): void {
    this.reactions = Array.isArray(next) ? next : next;
    this.items = parseEmojiReactions(this.reactions);
  }

  openPicker(): void {
    if (!this.showPicker) return;
    this.pickerOpen = true;
  }

  closePicker(): void {
    this.pickerOpen = false;
  }

  private async syncPickerLayer(): Promise<void> {
    await this.updateComplete;
    const el = this.pickerEl;
    if (!el) return;
    if (this.pickerOpen) {
      const used = openPopoverLayer(el);
      if (!used) {
        el.removeAttribute('popover');
        el.setAttribute('data-open', '');
      } else {
        el.removeAttribute('data-open');
      }
      this.bindDocPointer();
    } else {
      closePopoverLayer(el);
      el.removeAttribute('data-open');
      this.unbindDocPointer();
    }
  }

  private bindDocPointer(): void {
    if (this.docPointerBound) return;
    this.docPointerBound = true;
    document.addEventListener('pointerdown', this.onDocPointer, true);
  }

  private unbindDocPointer(): void {
    if (!this.docPointerBound) return;
    this.docPointerBound = false;
    document.removeEventListener('pointerdown', this.onDocPointer, true);
  }

  private onDocPointer = (e: PointerEvent): void => {
    if (!this.pickerOpen) return;
    const path = e.composedPath();
    if (path.includes(this)) return;
    this.closePicker();
  };

  private syncReactionsProp(): void {
    this.reactions = this.items.map((r) => ({ ...r }));
  }

  private toggleItem(id: string, forceReact?: boolean): void {
    const idx = this.items.findIndex((r) => r.id === id);
    if (idx < 0) return;
    const current = this.items[idx]!;
    const nextReacted = forceReact ?? !current.reacted;
    let next = this.items.map((r) => ({ ...r }));

    if (nextReacted && !this.allowMultiple) {
      next = next.map((r) => {
        if (r.id === id) return r;
        if (!r.reacted) return r;
        return {
          ...r,
          reacted: false,
          count: Math.max(0, (r.count ?? 0) - 1),
        };
      });
    }

    const target = next[idx]!;
    const was = !!target.reacted;
    if (was === nextReacted) {
      this.items = next;
      this.syncReactionsProp();
      return;
    }

    const count = target.count ?? 0;
    next[idx] = {
      ...target,
      reacted: nextReacted,
      count: nextReacted ? count + 1 : Math.max(0, count - 1),
    };
    this.items = next;
    this.syncReactionsProp();
    this.emit('k3-react', { id, reacted: nextReacted });

    if (nextReacted && this.burst && !prefersReducedMotion()) {
      void this.spawnBurst(target.emoji, id);
    }
  }

  private async spawnBurst(emoji: string, id: string): Promise<void> {
    await this.updateComplete;
    const layer = this.burstLayer;
    const chip = this.renderRoot?.querySelector(
      `.chip[data-id="${CSS.escape(id)}"]`,
    ) as HTMLElement | null;
    if (!layer || !chip) return;

    const layerRect = layer.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    const ox = chipRect.left - layerRect.left + chipRect.width / 2;
    const oy = chipRect.top - layerRect.top + chipRect.height / 2;
    const n = resolveBurstCount(this.burstCount);

    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      p.className = 'burst-particle';
      p.textContent = emoji;
      p.setAttribute('aria-hidden', 'true');
      p.style.left = `${ox}px`;
      p.style.top = `${oy}px`;
      layer.appendChild(p);

      const angle = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const dist = 28 + Math.random() * 36;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 12;
      const dur = EmojiReactionSpecs.burstDurationMs + Math.random() * 200;

      if (typeof p.animate === 'function') {
        const anim = p.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 1 },
            {
              transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`,
              opacity: 0,
            },
          ],
          {
            duration: dur,
            easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
            fill: 'forwards',
          },
        );
        void anim.finished.then(() => p.remove()).catch(() => p.remove());
      } else {
        p.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        p.style.opacity = '0';
        p.style.transition = `transform ${dur}ms ease-out, opacity ${dur}ms ease-out`;
        window.setTimeout(() => p.remove(), dur + 40);
      }
    }
  }

  private onChipClick = (e: Event): void => {
    const btn = e.currentTarget as HTMLElement;
    const id = btn.dataset.id;
    if (!id) return;
    this.toggleItem(id);
  };

  private onTogglePicker = (): void => {
    this.pickerOpen = !this.pickerOpen;
  };

  private onPickEmoji = (emoji: string): void => {
    const existing = this.items.find((r) => r.emoji === emoji);
    if (existing) {
      this.toggleItem(existing.id, true);
    } else {
      const id = `emoji-${emoji.codePointAt(0)?.toString(16) ?? Date.now()}`;
      const item: EmojiReactionItem = {
        id,
        emoji,
        label: emoji,
        count: 0,
        reacted: false,
      };
      this.items = [...this.items, item];
      this.syncReactionsProp();
      this.toggleItem(id, true);
    }
    this.closePicker();
  };

  private renderIcon(name: string) {
    return html`
      <span
        class="add-glyph ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon=${name}
        aria-hidden="true"
      ></span>
    `;
  }

  override render() {
    const pickerList = parsePickerEmojis(this.pickerEmojis);
    return html`
      <div class="row" role="group" aria-label="Reactions">
        ${this.items.map(
          (r) => html`
            <button
              type="button"
              class="chip"
              data-id=${r.id}
              aria-pressed=${r.reacted ? 'true' : 'false'}
              aria-label=${`${r.label}${r.count ? `, ${r.count}` : ''}`}
              @click=${this.onChipClick}
            >
              <span class="emoji" aria-hidden="true">${r.emoji}</span>
              ${r.count != null && r.count > 0
                ? html`<span class="count">${r.count}</span>`
                : nothing}
            </button>
          `,
        )}
        ${this.showPicker
          ? html`
              <button
                type="button"
                class="chip add"
                aria-label="Add reaction"
                aria-expanded=${this.pickerOpen ? 'true' : 'false'}
                aria-haspopup="true"
                @click=${this.onTogglePicker}
              >
                ${this.renderIcon('add_reaction')}
              </button>
            `
          : nothing}
        <div class="burst-layer" aria-hidden="true"></div>
        ${this.showPicker
          ? html`
              <div class="picker" role="listbox" aria-label="Emoji picker">
                ${pickerList.map(
                  (emoji) => html`
                    <button
                      type="button"
                      class="picker-item"
                      role="option"
                      aria-label=${emoji}
                      @click=${() => this.onPickEmoji(emoji)}
                    >
                      ${emoji}
                    </button>
                  `,
                )}
              </div>
            `
          : nothing}
      </div>
    `;
  }
}

export default K3EmojiReaction;

if (!customElements.get('k3-emoji-reaction')) {
  customElements.define('k3-emoji-reaction', K3EmojiReaction);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-emoji-reaction': K3EmojiReaction;
  }
}
