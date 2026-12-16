import { html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { K3Element, attachInternals, setFormValue, haptic } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  ThumbsSpecs,
  resolveThumbsSize,
  resolveThumbsVote,
  type ThumbsSize,
  type ThumbsVote,
} from './thumbs.specs.js';
import { thumbsStyles } from './thumbs.styles.js';

export type { ThumbsSize, ThumbsVote } from './thumbs.specs.js';
export {
  ThumbsSpecs,
  ThumbsIconDp,
  ThumbsTargetDp,
  resolveThumbsSize,
  resolveThumbsVote,
} from './thumbs.specs.js';

/** Compact display for large counters (YouTube-like: 3k). */
export function formatThumbsCount(n: number): string {
  const v = Math.max(0, Math.trunc(Number(n) || 0));
  if (v < 1000) return String(v);
  if (v < 10_000) return `${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  if (v < 1_000_000) return `${Math.round(v / 1000)}k`;
  return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
}

/**
 * Thumbs up / down — `k3-button-group` **connected** with **both** counts.
 *
 * Layout: `[ thumb_up  N ][ M  thumb_down ]` — dislike count **before** the icon.
 * Exclusive toggle: tap active clears; switch adjusts both counters.
 *
 * @fires k3-change - `{ value, vote, delta, upCount, downCount }`
 * @fires k3-vote - same payload
 *
 * @example
 * ```html
 * <k3-thumbs up-count="12" down-count="3"></k3-thumbs>
 * <k3-thumbs up-count="42" down-count="1" vote="up" size="lg"></k3-thumbs>
 * ```
 *
 * @see ./thumbs.specs.ts
 */
export class K3Thumbs extends K3Element {
  static formAssociated = true;
  static override styles = [hostReset, thumbsStyles];

  private internals = attachInternals(this as unknown as HTMLElement);

  /**
   * Net score (`upCount - downCount`) — kept for forms / legacy.
   * Prefer `up-count` / `down-count` for display.
   */
  @property({ type: Number }) value: number = ThumbsSpecs.defaultValue;
  /** Likes count (displayed next to thumb_up). */
  @property({ type: Number, attribute: 'up-count' }) upCount = 0;
  /** Dislikes count (displayed next to thumb_down). */
  @property({ type: Number, attribute: 'down-count' }) downCount = 0;
  /** Current exclusive vote — `''` | `up` | `down`. */
  @property({ reflect: true }) vote: ThumbsVote = ThumbsSpecs.defaultVote;
  /** Increment / decrement amount per vote edge. */
  @property({ type: Number }) step: number = ThumbsSpecs.defaultStep;
  /** Optional lower clamp on net `value` (omit for unbounded). */
  @property({ type: Number }) min: number | undefined;
  /** Optional upper clamp on net `value`. */
  @property({ type: Number }) max: number | undefined;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ reflect: true }) size: ThumbsSize = ThumbsSpecs.defaultSize;
  /** Material Symbol for upvote (default `thumb_up`). */
  @property({ attribute: 'up-icon' }) upIcon: string = ThumbsSpecs.defaultUpIcon;
  /** Material Symbol for downvote (default `thumb_down`). */
  @property({ attribute: 'down-icon' }) downIcon: string = ThumbsSpecs.defaultDownIcon;
  @property() name: string | undefined;
  /** Accessible name for the control group. */
  @property() label: string | undefined;
  /** Accessible label for the upvote button. */
  @property({ attribute: 'up-label' }) upLabel: string | undefined;
  /** Accessible label for the downvote button. */
  @property({ attribute: 'down-label' }) downLabel: string | undefined;

  /** When true, `value` alone was set without explicit counts (legacy). */
  private legacyValueOnly = false;
  /** Ignore re-entrant clicks while a vote is applying. */
  private voteBusy = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncFormValue();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('size')) this.size = resolveThumbsSize(this.size);
    if (changed.has('vote')) this.vote = resolveThumbsVote(this.vote);

    if (changed.has('upCount') || changed.has('downCount')) {
      this.upCount = Math.max(0, Math.trunc(Number(this.upCount) || 0));
      this.downCount = Math.max(0, Math.trunc(Number(this.downCount) || 0));
    }

    const hasCountAttr =
      this.hasAttribute('up-count') || this.hasAttribute('down-count');

    /*
     * Seed from legacy `value` only on first paint (or while still in
     * legacyValueOnly via setValue). After a real vote / setCounts,
     * counts own the truth — never re-split `value` (that wiped downCount
     * and made repeated downs keep subtracting).
     */
    if (hasCountAttr) {
      this.legacyValueOnly = false;
      if (changed.has('upCount') || changed.has('downCount')) {
        this.value = this.clamp(this.upCount - this.downCount);
      }
    } else if (
      !this.hasUpdated &&
      this.hasAttribute('value') &&
      !hasCountAttr
    ) {
      this.legacyValueOnly = true;
      this.value = this.clamp(this.value);
      this.upCount = Math.max(0, this.value);
      this.downCount = Math.max(0, -this.value);
    } else if (this.legacyValueOnly && changed.has('value')) {
      this.value = this.clamp(this.value);
      this.upCount = Math.max(0, this.value);
      this.downCount = Math.max(0, -this.value);
    } else if (changed.has('upCount') || changed.has('downCount')) {
      this.legacyValueOnly = false;
      this.value = this.clamp(this.upCount - this.downCount);
    } else if (changed.has('value')) {
      this.value = this.clamp(this.value);
    }

    if (changed.has('min') || changed.has('max') || changed.has('step')) {
      this.step = this.resolvedStep();
      this.value = this.clamp(this.upCount - this.downCount);
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      changed.has('value') ||
      changed.has('upCount') ||
      changed.has('downCount') ||
      changed.has('vote') ||
      changed.has('name') ||
      changed.has('disabled')
    ) {
      this.syncFormValue();
    }
  }

  /** Net counter. */
  getValue(): number {
    return this.value;
  }

  /** Current exclusive vote. */
  getVote(): ThumbsVote {
    return this.vote;
  }

  /** Like count. */
  getUpCount(): number {
    return this.upCount;
  }

  /** Dislike count. */
  getDownCount(): number {
    return this.downCount;
  }

  /**
   * Set net counter (legacy). Splits into up/down approximation.
   * Emits `k3-change` when it differs.
   */
  setValue(next: number): void {
    const v = this.clamp(next);
    if (v === this.value) {
      this.requestUpdate();
      return;
    }
    const delta = v - this.value;
    this.value = v;
    this.legacyValueOnly = true;
    this.upCount = Math.max(0, v);
    this.downCount = Math.max(0, -v);
    this.emitChange(delta);
  }

  /** Set both display counts; syncs net `value`. */
  setCounts(up: number, down: number): void {
    this.legacyValueOnly = false;
    this.upCount = Math.max(0, Math.trunc(up) || 0);
    this.downCount = Math.max(0, Math.trunc(down) || 0);
    this.value = this.clamp(this.upCount - this.downCount);
    this.requestUpdate();
  }

  /**
   * Apply or clear a vote (`up` / `down` / `''`).
   * Adjusts the counters using exclusive-toggle rules.
   */
  setVote(next: ThumbsVote): void {
    const target = resolveThumbsVote(next);
    if (target === this.vote) return;
    if (target === '') {
      this.clearVote();
      return;
    }
    this.applyVote(target);
  }

  /** Clear the active vote and restore the counters. */
  clearVote(): void {
    if (!this.vote) return;
    const step = this.resolvedStep();
    const delta = this.vote === 'up' ? -step : step;
    if (this.vote === 'up') this.upCount = Math.max(0, this.upCount - step);
    else this.downCount = Math.max(0, this.downCount - step);
    this.vote = '';
    this.value = this.clamp(this.upCount - this.downCount);
    haptic.selection();
    this.emitChange(delta);
  }

  private resolvedStep(): number {
    const s = Number(this.step);
    return Number.isFinite(s) && s > 0 ? s : ThumbsSpecs.defaultStep;
  }

  private clamp(raw: number): number {
    let v = Number(raw);
    if (!Number.isFinite(v)) v = ThumbsSpecs.defaultValue;
    if (this.min != null && Number.isFinite(this.min)) v = Math.max(this.min, v);
    if (this.max != null && Number.isFinite(this.max)) v = Math.min(this.max, v);
    return v;
  }

  private syncFormValue(): void {
    const name = this.name;
    if (!name || this.disabled) {
      setFormValue(this.internals, null);
      return;
    }
    setFormValue(this.internals, String(this.value));
  }

  private emitChange(delta: number): void {
    const detail = {
      value: this.value,
      vote: this.vote,
      delta,
      upCount: this.upCount,
      downCount: this.downCount,
    };
    this.emit('k3-change', detail);
    this.emit('k3-vote', detail);
  }

  /** Exclusive toggle: same thumb clears; other switches (±1 per click). */
  private applyVote(next: 'up' | 'down'): void {
    if (this.disabled || this.readonly || this.voteBusy) return;
    this.voteBusy = true;
    try {
      const step = this.resolvedStep();
      const prev = this.vote;
      let delta = 0;
      let vote: ThumbsVote = next;

      if (prev === next) {
        if (next === 'up') this.upCount = Math.max(0, this.upCount - step);
        else this.downCount = Math.max(0, this.downCount - step);
        delta = next === 'up' ? -step : step;
        vote = '';
      } else if (prev === '') {
        if (next === 'up') this.upCount += step;
        else this.downCount += step;
        delta = next === 'up' ? step : -step;
        vote = next;
      } else {
        if (next === 'up') {
          this.downCount = Math.max(0, this.downCount - step);
          this.upCount += step;
        } else {
          this.upCount = Math.max(0, this.upCount - step);
          this.downCount += step;
        }
        delta = next === 'up' ? 2 * step : -2 * step;
        vote = next;
      }

      this.legacyValueOnly = false;
      this.vote = vote;
      this.value = this.clamp(this.upCount - this.downCount);
      haptic.selection();
      this.emitChange(delta);
    } finally {
      this.voteBusy = false;
    }
  }

  private onUp = (e: Event): void => {
    e.preventDefault();
    e.stopPropagation();
    this.applyVote('up');
  };

  private onDown = (e: Event): void => {
    e.preventDefault();
    e.stopPropagation();
    this.applyVote('down');
  };

  private renderGlyph(name: string, slot: 'icon' | 'trailing-icon') {
    return html`
      <span
        slot=${slot}
        class="glyph ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon=${name}
        aria-hidden="true"
      ></span>
    `;
  }

  override render() {
    const groupLabel = this.label?.trim() || 'Rating';
    const upLabel = this.upLabel?.trim() || 'Thumbs up';
    const downLabel = this.downLabel?.trim() || 'Thumbs down';
    const upIcon = this.upIcon?.trim() || ThumbsSpecs.defaultUpIcon;
    const downIcon = this.downIcon?.trim() || ThumbsSpecs.defaultDownIcon;
    const upPressed = this.vote === 'up';
    const downPressed = this.vote === 'down';
    const upText = formatThumbsCount(this.upCount);
    const downText = formatThumbsCount(this.downCount);
    const locked = this.disabled || this.readonly;

    return html`
      <k3-button-group
        class="thumbs-group"
        variant="connected"
        selection="none"
        size=${this.size}
        sync
        shape="round"
        label=${groupLabel}
        ?disabled=${this.disabled}
      >
        <k3-button
          class="is-up"
          type="button"
          value="up"
          variant="tonal"
          size=${this.size}
          ?selected=${upPressed}
          ?disabled=${locked}
          aria-label=${`${upLabel}, ${upText}`}
          @click=${this.onUp}
        >
          ${this.renderGlyph(upIcon, 'icon')}
          <span class="count count-up" aria-hidden="true">${upText}</span>
        </k3-button>
        <k3-button
          class="is-down"
          type="button"
          value="down"
          variant="tonal"
          size=${this.size}
          ?selected=${downPressed}
          ?disabled=${locked}
          aria-label=${`${downLabel}, ${downText}`}
          @click=${this.onDown}
        >
          <span class="count count-down" aria-hidden="true">${downText}</span>
          ${this.renderGlyph(downIcon, 'trailing-icon')}
        </k3-button>
      </k3-button-group>
    `;
  }
}

export default K3Thumbs;

if (!customElements.get('k3-thumbs')) {
  customElements.define('k3-thumbs', K3Thumbs);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-thumbs': K3Thumbs;
  }
}
