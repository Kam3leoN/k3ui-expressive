import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  ariaPressedAttr,
  attachInternals,
  emitLifecycle,
  focusRingStyles,
  forcedColorsInteractiveStyles,
  isNativeControlDisabled,
  disabledLinkTabIndex,
  scheduleFormSubmitterAction,
  type FormSubmitterType,
} from '../../core/index.js';
import { slotHasContent } from '../../core/slots.js';
import { hostReset } from '../_shared.js';
import K3Progress from '../feedback/progress.js';
import { buttonStyles } from './button.styles.js';
import {
  createButtonState,
  reduceButton,
  type ButtonEvent,
  type ButtonState,
} from './button.state.js';
import K3Ripple from './ripple.js';

/* Ensure deps are defined when button loads (lazy catalog) */
if (!customElements.get('k3-ripple')) {
  customElements.define('k3-ripple', K3Ripple);
}
if (!customElements.get('k3-progress')) {
  customElements.define('k3-progress', K3Progress);
}

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'elevated' | 'text';
/** M3 Expressive: xs=32 sm=40(default) md=56 lg=96 xl=136 */
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonShape = 'round' | 'square';

/**
 * Material 3 Expressive button.
 * Morph: round ↔ square (select) ↔ pressed — always soft corners (never 0°).
 * Round radius = height/2 so CSS can interpolate smoothly (no 9999px jump).
 *
 * Form-associated (native form submitter): 'type="submit"|"reset"' drives the
 * owning '<form>' via ElementInternals — the shadow '<button>' alone cannot.
 * With 'href', renders as a link ('target' · 'rel' · 'download').
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Button.kt
 *   (Filled / Tonal / Outlined / Elevated / Text), tokens/FilledButtonTokens.kt
 *   · ButtonSmallTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/buttons/overview
 * Deviations: web `toggle`/`selected` + group `data-bg` (Compose InteractionSource
 *   / ButtonGroup ownership); loading progress slot is a K3ui extension.
 *
 * @slot - Button label
 * @slot icon - Leading icon (hidden while 'loading' / 'progress')
 * @slot trailing-icon - Trailing icon
 * @attr block - Full-width adaptive surface (icon + label stay centered)
 * @csspart container - Inner button / anchor surface
 * @csspart icon - Leading icon wrapper
 * @csspart progress - Circular progress in the icon slot (busy)
 * @csspart label - Label wrapper
 * @csspart trailing-icon - Trailing icon wrapper
 * @cssproperty --k3-btn-h - Button height (size token)
 * @cssproperty --k3-btn-pad-inline - Horizontal padding (label-only)
 * @cssproperty --k3-btn-pad-inline-start - Leading padding (tighter with icon)
 * @cssproperty --k3-btn-pad-inline-end - Trailing padding (tighter with trailing-icon)
 * @cssproperty --k3-btn-outline-width - Outlined stroke (1 / 1 / 1 / 2 / 3 dp)
 * @fires k3-click - Activated (user)
 * @fires k3-change - Toggle / selected changed
 */
export class K3Button extends K3Element {
  static formAssociated = true;
  static override styles = [hostReset, focusRingStyles, forcedColorsInteractiveStyles, buttonStyles];

  internals = attachInternals(this);

  @property({ reflect: true }) variant: ButtonVariant = 'filled';
  @property({ reflect: true }) size: ButtonSize = 'sm';
  @property({ reflect: true }) shape: ButtonShape = 'round';
  @property({ type: Boolean, reflect: true }) disabled = false;
  /**
   * With 'disabled': stay focusable (tabindex 0) + 'aria-disabled' so tooltips
   * can explain why — activation is still blocked. Without this attr, native
   * disabled (not focusable).
   */
  @property({ type: Boolean, reflect: true, attribute: 'disabled-interactive' })
  disabledInteractive = false;
  /**
   * Busy — circular progress replaces the leading icon slot; blocks activation
   * (keeps focus / paint; not the same as 'disabled' opacity).
   * Omit 'progress' for indeterminate; set 'progress' 0–1 for determinate.
   */
  @property({ type: Boolean, reflect: true }) loading = false;
  /**
   * Determinate progress 0–1 in the icon slot. Presence also implies busy
   * (even without 'loading'). Omit for indeterminate when 'loading'.
   */
  @property({
    type: Number,
    reflect: true,
    converter: {
      fromAttribute: (value: string | null) => {
        if (value === null || value.trim() === '') return Number.NaN;
        const n = Number(value);
        return Number.isFinite(n) ? n : Number.NaN;
      },
      toAttribute: (value: number) =>
        Number.isFinite(value) ? String(value) : null,
    },
  })
  progress = Number.NaN;
  /** Toggle mode — click flips 'selected' and emits 'k3-change' (like icon-button). */
  @property({ type: Boolean, reflect: true }) toggle = false;
  @property({ type: Boolean, reflect: true }) selected = false;
  /**
   * Full-width (adaptive) — host + painted surface stretch to the container;
   * icon + label stay grouped and centered (M3 width guideline).
   */
  @property({ type: Boolean, reflect: true }) block = false;
  /** Single-select button group — exposes 'role=radio' + 'aria-checked'. */
  @property({ type: Boolean, reflect: true, attribute: 'data-radio' }) radio = false;
  @property() type: FormSubmitterType = 'button';
  /** Form submitter name (with 'value') when 'type="submit"'. */
  @property({ reflect: true }) name = '';
  /** Form submitter value / toggle value. */
  @property() value = '';
  /** Link mode — renders '<a>' instead of '<button>' (ignores form 'type'). */
  @property() href = '';
  @property() target = '';
  @property() rel = '';
  @property() download = '';
  /**
   * Invoker Commands — forwarded to the inner '<button>' so
   * '<k3-button commandfor="dlg" command="--show">' opens overlays without JS.
   * @see https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API
   */
  @property({ reflect: true }) command = '';
  @property({ reflect: true, attribute: 'commandfor' }) commandFor = '';

  @state() private pressed = false;
  @state() private hasIcon = false;
  @state() private hasTrailing = false;
  @state() private hasLabel = false;

  private get inGroup(): boolean {
    return this.hasAttribute('data-bg');
  }

  /** Snapshot for the pure reducer (no DOM). */
  private buttonSnapshot(): ButtonState {
    return createButtonState({
      phase: this.pressed ? 'pressed' : 'idle',
      selected: this.selected,
      toggle: this.toggle,
      inGroup: this.inGroup,
      disabled: this.disabled,
      busy: this.isBusy,
    });
  }

  /**
   * Applies one press / toggle transition from {@link reduceButton}.
   * @param e - Event for the reducer.
   * @returns Next state.
   */
  private applyButtonEvent(e: ButtonEvent): ButtonState {
    const next = reduceButton(this.buttonSnapshot(), e);
    const wasPressed = this.pressed;
    this.pressed = next.phase === 'pressed';
    if (this.pressed && !wasPressed) this.setAttribute('data-pressed', '');
    else if (!this.pressed && wasPressed) this.removeAttribute('data-pressed');
    if (next.selected !== this.selected) this.selected = next.selected;
    return next;
  }

  private get isLink(): boolean {
    return !!this.href.trim();
  }

  /** Determinate 'progress' attribute is set to a finite 0–1 (or percent) value. */
  private get hasProgressValue(): boolean {
    return Number.isFinite(this.progress);
  }

  /** Show circular progress in the leading icon slot. */
  private get showIconProgress(): boolean {
    return this.loading || this.hasProgressValue;
  }

  /** Activation blocked while busy (loading / determinate progress). */
  private get isBusy(): boolean {
    return this.showIconProgress;
  }

  /** Icon-slot progress metrics — diameter + stroke match '--k3-btn-icon'. */
  private progressMetrics(): { size: number; thickness: number } {
    switch (this.size) {
      case 'xs':
      case 'sm':
        return { size: 20, thickness: 2.5 };
      case 'md':
        return { size: 24, thickness: 3 };
      case 'lg':
        return { size: 32, thickness: 3.5 };
      case 'xl':
        return { size: 40, thickness: 4 };
      default:
        return { size: 20, thickness: 2.5 };
    }
  }

  /** Clamp determinate progress to 0–1 (legacy percent &gt; 1 → /100). */
  private progressFraction(): number {
    let v = this.progress;
    if (!Number.isFinite(v)) return 0;
    if (v > 1) v = v / 100;
    return Math.min(1, Math.max(0, v));
  }

  override firstUpdated(): void {
    queueMicrotask(() => this.syncSlots());
  }

  override updated(changed: PropertyValues): void {
    if (changed.has('loading') || changed.has('progress')) {
      this.syncIconPadAttrs();
    }
  }

  /** Reflect leading / trailing icon for optical padding (M3 ButtonWithIcon). */
  private syncIconPadAttrs(): void {
    this.toggleAttribute('data-has-icon', this.hasIcon || this.showIconProgress);
    this.toggleAttribute('data-has-trailing', this.hasTrailing);
  }

  private syncSlots(): void {
    const root = this.shadowRoot;
    if (!root) return;
    const icon = root.querySelector<HTMLSlotElement>('slot[name="icon"]');
    const trailing = root.querySelector<HTMLSlotElement>('slot[name="trailing-icon"]');
    const label = root.querySelector<HTMLSlotElement>('slot:not([name])');
    const nextIcon = !!icon && slotHasContent(icon);
    const nextTrailing = !!trailing && slotHasContent(trailing);
    const nextLabel = !!label && slotHasContent(label);
    if (
      nextIcon !== this.hasIcon ||
      nextTrailing !== this.hasTrailing ||
      nextLabel !== this.hasLabel
    ) {
      this.hasIcon = nextIcon;
      this.hasTrailing = nextTrailing;
      this.hasLabel = nextLabel;
    }
    this.syncIconPadAttrs();
  }

  private onSlotChange = (): void => {
    queueMicrotask(() => this.syncSlots());
  };

  private onPointerDown = (): void => {
    const next = this.applyButtonEvent({ type: 'press-start' });
    if (next.phase !== 'pressed') return;
    emitLifecycle(this, 'press-start', { source: 'user' });
  };

  private onPointerUp = (): void => {
    if (!this.pressed) return;
    this.applyButtonEvent({ type: 'press-end' });
    emitLifecycle(this, 'press-end', { source: 'user' });
  };

  private get nativeDisabled(): boolean {
    return isNativeControlDisabled(this.disabled, this.disabledInteractive);
  }

  private onClick = (e: Event): void => {
    if (this.disabled || this.isBusy) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const before = this.selected;
    this.applyButtonEvent({ type: 'activate' });
    if (this.selected !== before) {
      this.emit('k3-change', {
        selected: this.selected,
        value: this.value || undefined,
      });
    }
    this.emit('k3-click', { source: 'user', selected: this.selected });

    if (this.isLink) return;
    scheduleFormSubmitterAction(
      e,
      this,
      this.internals,
      this.type,
      this.value,
      this.name,
    );
  };

  private surfaceClassMap() {
    return {
      container: true,
      'k3-focus-ring': true,
      [this.variant]: true,
    };
  }

  private renderIconProgress(): TemplateResult {
    const { size, thickness } = this.progressMetrics();
    const determinate = this.hasProgressValue;
    return html`
      <k3-progress
        part="progress"
        class="icon-progress"
        variant="circular"
        ?indeterminate=${!determinate}
        .value=${determinate ? this.progressFraction() : 0}
        .size=${size}
        .thickness=${thickness}
        show-stop="false"
        aria-hidden="true"
      ></k3-progress>
    `;
  }

  private renderChrome(): TemplateResult {
    const iconBusy = this.showIconProgress;
    return html`
      <k3-ripple ?disabled=${this.disabled || this.isBusy}></k3-ripple>
      <span
        part="icon"
        class="icon ${this.hasIcon || iconBusy ? 'has' : ''} ${iconBusy ? 'loading' : ''}"
      >
        ${iconBusy
          ? this.renderIconProgress()
          : html`<slot name="icon" @slotchange=${this.onSlotChange}></slot>`}
      </span>
      <span part="label" class="label ${this.hasLabel ? 'has' : ''}">
        <span class="label-clip">
          <slot @slotchange=${this.onSlotChange}></slot>
        </span>
      </span>
      <span part="trailing-icon" class="trailing ${this.hasTrailing ? 'has' : ''}">
        <slot name="trailing-icon" @slotchange=${this.onSlotChange}></slot>
      </span>
    `;
  }

  /** Shared ARIA + press handlers for '<button>' and '<a>'. */
  private surfaceAria() {
    const pressed = ariaPressedAttr({
      toggle: this.toggle,
      radio: this.radio,
      inGroup: this.inGroup,
      selected: this.selected,
    });
    const hostDisabled = this.forwardedAria('aria-disabled');
    return {
      role: this.radio ? ('radio' as const) : nothing,
      ariaChecked: this.radio ? (this.selected ? 'true' : 'false') : nothing,
      ariaPressed: pressed ?? nothing,
      ariaLabel: this.forwardedAria('aria-label') ?? nothing,
      ariaLabelledby: this.forwardedAria('aria-labelledby') ?? nothing,
      ariaDescribedby: this.forwardedAria('aria-describedby') ?? nothing,
      ariaExpanded: this.forwardedAria('aria-expanded') ?? nothing,
      ariaHaspopup: this.forwardedAria('aria-haspopup') ?? nothing,
      ariaControls: this.forwardedAria('aria-controls') ?? nothing,
      ariaCurrent: this.forwardedAria('aria-current') ?? nothing,
      ariaBusy:
        this.forwardedAria('aria-busy') ?? (this.isBusy ? 'true' : nothing),
      ariaDisabled: hostDisabled ?? (this.disabled ? 'true' : nothing),
    };
  }

  override render() {
    const a = this.surfaceAria();
    const classes = classMap(this.surfaceClassMap());

    /* Playground illustrated focus — paints real k3-focus-ring tokens (3px / 2px) */
    const demoFocus = this.hasAttribute('data-focus-demo') ? '' : nothing;

    if (this.isLink) {
      const rel =
        this.rel || (this.target === '_blank' ? 'noopener noreferrer' : '');
      const linkTab = disabledLinkTabIndex(this.disabled, this.disabledInteractive);
      return html`
        <a
          part="container"
          class=${classes}
          href=${this.disabled || this.isBusy ? nothing : this.href}
          target=${ifDefined(this.target || undefined)}
          rel=${ifDefined(rel || undefined)}
          download=${ifDefined(this.download || undefined)}
          role=${a.role}
          aria-disabled=${a.ariaDisabled}
          aria-checked=${a.ariaChecked}
          aria-pressed=${a.ariaPressed}
          aria-label=${a.ariaLabel}
          aria-labelledby=${a.ariaLabelledby}
          aria-describedby=${a.ariaDescribedby}
          aria-expanded=${a.ariaExpanded}
          aria-haspopup=${a.ariaHaspopup}
          aria-controls=${a.ariaControls}
          aria-current=${a.ariaCurrent}
          aria-busy=${a.ariaBusy}
          data-k3-focus=${demoFocus}
          tabindex=${linkTab}
          @pointerdown=${this.onPointerDown}
          @pointerup=${this.onPointerUp}
          @pointerleave=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
          @click=${this.onClick}
        >
          ${this.renderChrome()}
        </a>
      `;
    }

    return html`
      <button
        part="container"
        class=${classes}
        ?disabled=${this.nativeDisabled}
        type=${this.type}
        command=${ifDefined(this.command.trim() || undefined)}
        commandfor=${ifDefined(this.commandFor.trim() || undefined)}
        role=${a.role}
        aria-disabled=${a.ariaDisabled}
        aria-checked=${a.ariaChecked}
        aria-pressed=${a.ariaPressed}
        aria-label=${a.ariaLabel}
        aria-labelledby=${a.ariaLabelledby}
        aria-describedby=${a.ariaDescribedby}
        aria-expanded=${a.ariaExpanded}
        aria-haspopup=${a.ariaHaspopup}
        aria-controls=${a.ariaControls}
        aria-current=${a.ariaCurrent}
        aria-busy=${a.ariaBusy}
        data-k3-focus=${demoFocus}
        tabindex=${this.disabled && this.disabledInteractive ? 0 : nothing}
        @pointerdown=${this.onPointerDown}
        @pointerup=${this.onPointerUp}
        @pointerleave=${this.onPointerUp}
        @pointercancel=${this.onPointerUp}
        @click=${this.onClick}
      >
        ${this.renderChrome()}
      </button>
    `;
  }
}

export default K3Button;

if (!customElements.get('k3-button')) {
  customElements.define('k3-button', K3Button);
}
