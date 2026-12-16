import { html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  stateLayerStyles,
  forcedColorsInteractiveStyles,
  emitLifecycle,
  hasNamedSlot,
  haptic,
} from '../../core/index.js';
import { hostReset, dropSlotStyles } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import { chipStyles } from './chip.styles.js';
import {
  chipCanActivate,
  chipIsFilter,
  chipShowRemove,
  createChipState,
  reduceChip,
  type ChipEvent,
  type ChipState,
  type ChipVariantKind,
} from './chip.state.js';

/** Table tones + forced semantic tones. */
export type ChipStatus =
  | 'available'
  | 'unavailable'
  | 'success'
  | 'error'
  | 'info'
  | 'note'
  | 'warning'
  | '';

/** M3 chip type. */
export type ChipVariant = ChipVariantKind;

const CHIP_STATUS_TONES = new Set<string>([
  'available',
  'unavailable',
  'success',
  'error',
  'info',
  'note',
  'warning',
]);

/**
 * Material 3 Expressive Chip — assist · filter · input · suggestion · status.
 *
 * Container is a 'div' (not '<button>') so remove / trailing stay valid nested controls.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Chip.kt
 *   (FilterChip / InputChip / AssistChip / SuggestionChip),
 *   tokens/FilterChipTokens.kt · InputChipTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/chips/overview
 * Deviations: status tones are a K3ui extension; exclusive selection owned by
 *   `k3-chip-set`.
 */
export class K3Chip extends K3Element {
  static override styles = [
    hostReset,
    stateLayerStyles,
    forcedColorsInteractiveStyles,
    dropSlotStyles,
    chipStyles,
  ];

  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) removable = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true, attribute: 'disabled-interactive' })
  disabledInteractive = false;
  @property({ type: Boolean, reflect: true }) elevated = false;
  @property({ type: Boolean, reflect: true }) dragged = false;
  /** Leading ⋮⋮ grip — set by 'k3-chip-set sortable' or manually. */
  @property({ type: Boolean, reflect: true, attribute: 'drag-handle' })
  dragHandle = false;
  @property() value = '';
  @property({ reflect: true }) variant: ChipVariant = '';
  @property({ reflect: true }) status: ChipStatus = '';

  @property({ type: Boolean, reflect: true, attribute: 'has-icon' })
  hasIcon = false;
  @property({ type: Boolean, reflect: true, attribute: 'has-avatar' })
  hasAvatar = false;
  @property({ type: Boolean, reflect: true, attribute: 'has-trailing' })
  hasTrailing = false;

  @state() private _iconTick = 0;

  override connectedCallback() {
    super.connectedCallback();
    this.syncSlots();
  }

  private syncSlots = () => {
    const avatar = hasNamedSlot(this, 'avatar');
    const leading = hasNamedSlot(this, 'icon');
    const trailing = hasNamedSlot(this, 'trailing');
    const showCheck = this.showFilterCheck;
    const nextIcon = !avatar && (leading || showCheck || this.dragHandle);
    if (nextIcon !== this.hasIcon) this.hasIcon = nextIcon;
    if (avatar !== this.hasAvatar) this.hasAvatar = avatar;
    if (trailing !== this.hasTrailing) this.hasTrailing = trailing;
    this._iconTick++;
  };

  private get isStatus(): boolean {
    return CHIP_STATUS_TONES.has(this.status);
  }

  private get isFilter(): boolean {
    return this.variant === 'filter';
  }

  private get showRemove(): boolean {
    return chipShowRemove({
      status: this.isStatus,
      removable: this.removable,
      variant: this.variant,
    });
  }

  /** Snapshot for the pure reducer (no DOM). */
  private chipSnapshot(): ChipState {
    return createChipState({
      selected: this.selected,
      variant: this.variant,
      disabled: this.isDisabled || (this.disabled && this.disabledInteractive),
      status: this.isStatus,
      removable: this.removable,
    });
  }

  /**
   * Applies one chip transition from {@link reduceChip}.
   * @param e - Event for the reducer.
   */
  private applyChipEvent(e: ChipEvent): ChipState {
    const next = reduceChip(this.chipSnapshot(), e);
    if (next.selected !== this.selected) this.selected = next.selected;
    return next;
  }

  /**
   * Filter check is always mounted (collapsed when unselected) so width + scale
   * can animate like M3 / sujaysn choice chips — only when no custom leading.
   */
  private get showFilterCheck(): boolean {
    if (this.isStatus || !this.isFilter) return false;
    if (this.dragHandle) return false;
    if (hasNamedSlot(this, 'avatar') || hasNamedSlot(this, 'icon')) return false;
    return true;
  }

  private get isDisabled(): boolean {
    return this.disabled && !this.disabledInteractive;
  }

  private get labelText(): string {
    return (this.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  private get removeLabel(): string {
    const label = this.labelText;
    return label
      ? i18n.t('chip.removeNamed', 'Remove {label}').replace('{label}', label)
      : i18n.t('chip.remove', 'Remove');
  }

  private get trailingLabel(): string {
    const label = this.labelText;
    return label
      ? i18n.t('chip.trailingNamed', '{label} options').replace('{label}', label)
      : i18n.t('chip.trailing', 'Options');
  }

  /** checkbox · radio (exclusive set) · button */
  private get a11yRole(): 'checkbox' | 'radio' | 'button' {
    if (!this.isFilter) return 'button';
    const set = this.closest('k3-chip-set');
    if (set?.getAttribute('selection') === 'single') return 'radio';
    return 'checkbox';
  }

  private onActivate() {
    const snap = this.chipSnapshot();
    if (!chipCanActivate(snap)) return;
    if (chipIsFilter(snap)) {
      const before = snap.selected;
      this.applyChipEvent({ type: 'activate' });
      if (this.selected === before) return;
      this.syncSlots();
      haptic.selection();
      this.emit('k3-change', { selected: this.selected, value: this.value || this.labelText });
      return;
    }
    haptic.light();
    this.emit('k3-change', { selected: this.selected, value: this.value || this.labelText });
  }

  private onRemove = (e: Event) => {
    e.stopPropagation();
    const snap = this.chipSnapshot();
    if (!chipCanActivate(snap) || !chipShowRemove(snap)) return;
    this.applyChipEvent({ type: 'remove' });
    haptic.light();
    this.emit('k3-remove', { value: this.value || this.labelText });
  };

  private onTrailing = (e: Event) => {
    e.stopPropagation();
    if (this.isDisabled || (this.disabled && this.disabledInteractive)) return;
    this.emit('k3-trailing-click', { value: this.value || this.labelText });
  };

  private onChipKeydown = (e: KeyboardEvent) => {
    if (this.isStatus || this.isDisabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.onActivate();
      return;
    }
    if (this.showRemove && (e.key === 'Backspace' || e.key === 'Delete')) {
      e.preventDefault();
      this.emit('k3-remove', { value: this.value || this.labelText });
    }
  };

  override updated(changed: Map<string, unknown>) {
    if (
      changed.has('selected') ||
      changed.has('variant') ||
      changed.has('status') ||
      changed.has('dragHandle')
    ) {
      this.syncSlots();
    }
  }

  private renderBody() {
    const check = this.showFilterCheck;
    const showAvatar = this.hasAvatar;
    const showLeading = !showAvatar && (check || hasNamedSlot(this, 'icon'));
    const showTrailing = this.hasTrailing;
    const trailingAsButton = showTrailing && this.isFilter;

    return html`
      ${showAvatar
        ? html`<span class="avatar" part="avatar">
            <slot name="avatar" @slotchange=${this.syncSlots}></slot>
          </span>`
        : html`<slot name="avatar" hidden @slotchange=${this.syncSlots}></slot>`}
      ${this.dragHandle
        ? html`<span
            class="icon leading drag-handle ms notranslate"
            part="drag-handle"
            aria-hidden="true"
            translate="no"
            lang="zxx"
            data-k3-icon="drag_indicator"
          ></span>`
        : nothing}
      ${showLeading
        ? html`<span
            class="icon leading${check ? ' check-slot' : ''}"
            part="leading-icon"
          >
            ${check
            ? html`<span
                class="ms check notranslate"
                translate="no"
                lang="zxx"
                data-k3-icon="check"
                aria-hidden="true"
              ></span>`
            : html`<slot name="icon" @slotchange=${this.syncSlots}></slot>`}
          </span>`
        : html`<slot name="icon" hidden @slotchange=${this.syncSlots}></slot>`}
      <span class="label" part="label"><slot></slot></span>
      ${trailingAsButton
        ? html`<button
            type="button"
            class="trailing-btn"
            part="trailing"
            tabindex="-1"
            aria-label=${this.trailingLabel}
            aria-haspopup="menu"
            ?disabled=${this.isDisabled}
            @click=${this.onTrailing}
          >
            <slot name="trailing" @slotchange=${this.syncSlots}></slot>
          </button>`
        : showTrailing
          ? html`<span class="icon trailing" part="trailing-icon">
              <slot name="trailing" @slotchange=${this.syncSlots}></slot>
            </span>`
          : html`<slot name="trailing" hidden @slotchange=${this.syncSlots}></slot>`}
      ${this.showRemove
        ? html`<button
            type="button"
            class="remove"
            part="remove"
            tabindex="-1"
            aria-label=${this.removeLabel}
            ?disabled=${this.isDisabled}
            @click=${this.onRemove}
          >
            <span class="ms notranslate" aria-hidden="true">close</span>
          </button>`
        : nothing}
    `;
  }

  override render() {
    void this._iconTick;
    if (this.isStatus) {
      return html`<span class="chip" part="container" role="status">${this.renderBody()}</span>`;
    }

    const role = this.a11yRole;
    const tabIndex = this.disabled && !this.disabledInteractive ? -1 : 0;

    const hostDisabled = this.forwardedAria('aria-disabled');
    return html`<div
      class="chip k3-state-layer"
      part="container"
      role=${role}
      tabindex=${tabIndex}
      aria-label=${ifDefined(this.forwardedAria('aria-label'))}
      aria-labelledby=${ifDefined(this.forwardedAria('aria-labelledby'))}
      aria-describedby=${ifDefined(this.forwardedAria('aria-describedby'))}
      aria-current=${ifDefined(this.forwardedAria('aria-current'))}
      aria-busy=${ifDefined(this.forwardedAria('aria-busy'))}
      aria-expanded=${ifDefined(this.forwardedAria('aria-expanded'))}
      aria-haspopup=${ifDefined(this.forwardedAria('aria-haspopup'))}
      aria-controls=${ifDefined(this.forwardedAria('aria-controls'))}
      aria-disabled=${ifDefined(
        hostDisabled ?? (this.disabled ? 'true' : undefined),
      )}
      aria-checked=${role === 'checkbox' || role === 'radio' ? String(this.selected) : nothing}
      aria-pressed=${role === 'button' && this.selected ? 'true' : nothing}
      @keydown=${this.onChipKeydown}
      @pointerdown=${() => {
        if (!this.isDisabled) emitLifecycle(this, 'press-start', { source: 'user' });
      }}
      @pointerup=${() => {
        if (!this.isDisabled) emitLifecycle(this, 'press-end', { source: 'user' });
      }}
      @click=${(e: Event) => {
        const t = e.target as HTMLElement;
        if (t.closest('.remove, .trailing-btn')) return;
        this.onActivate();
      }}
    >
      ${this.renderBody()}
    </div>`;
  }
}

export default K3Chip;

if (!customElements.get('k3-chip')) {
  customElements.define('k3-chip', K3Chip);
}
