import { html, nothing, type TemplateResult } from 'lit';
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
import { FluidPressController } from '../../motion/fluid-press-controller.js';
import { hostReset } from '../_shared.js';
import { buttonStyles } from './button.styles.js';
import K3Ripple from './ripple.js';

/* Ensure ripple is defined when button loads (lazy catalog) */
if (!customElements.get('k3-ripple')) {
  customElements.define('k3-ripple', K3Ripple);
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
 * @slot - Button label
 * @slot icon - Leading icon
 * @slot trailing-icon - Trailing icon
 * @csspart container - Inner button / anchor surface
 * @csspart icon - Leading icon wrapper
 * @csspart label - Label wrapper
 * @csspart trailing-icon - Trailing icon wrapper
 * @cssproperty --k3-btn-h - Button height (size token)
 * @cssproperty --k3-btn-pad-inline - Horizontal padding
 * @cssproperty --k3-btn-radius - Corner radius (morph target)
 * @fires k3-click - Activated (user)
 * @fires k3-change - Toggle / selected changed
 */
export class K3Button extends K3Element {
  static formAssociated = true;
  static override styles = [hostReset, focusRingStyles, forcedColorsInteractiveStyles, buttonStyles];

  internals = attachInternals(this);

  constructor() {
    super();
    new FluidPressController(this, () =>
      this.shadowRoot?.querySelector<HTMLElement>('.container'),
    );
  }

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
  /** Toggle mode — click flips 'selected' and emits 'k3-change' (like icon-button). */
  @property({ type: Boolean, reflect: true }) toggle = false;
  @property({ type: Boolean, reflect: true }) selected = false;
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

  /**
   * Group ('data-bg') owns selection — do not self-toggle.
   * Standalone 'toggle' flips 'selected' on click.
   */
  private get ownsToggle(): boolean {
    return this.toggle && !this.hasAttribute('data-bg');
  }

  private get inGroup(): boolean {
    return this.hasAttribute('data-bg');
  }

  private get isLink(): boolean {
    return !!this.href.trim();
  }

  override firstUpdated(): void {
    queueMicrotask(() => this.syncSlots());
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
      nextIcon === this.hasIcon &&
      nextTrailing === this.hasTrailing &&
      nextLabel === this.hasLabel
    ) {
      return;
    }
    this.hasIcon = nextIcon;
    this.hasTrailing = nextTrailing;
    this.hasLabel = nextLabel;
  }

  private onSlotChange = (): void => {
    queueMicrotask(() => this.syncSlots());
  };

  private onPointerDown = (): void => {
    if (this.disabled) return; /* includes disabled-interactive */
    this.pressed = true;
    this.setAttribute('data-pressed', '');
    emitLifecycle(this, 'press-start', { source: 'user' });
  };

  private onPointerUp = (): void => {
    if (!this.pressed) return;
    this.pressed = false;
    this.removeAttribute('data-pressed');
    emitLifecycle(this, 'press-end', { source: 'user' });
  };

  private get nativeDisabled(): boolean {
    return isNativeControlDisabled(this.disabled, this.disabledInteractive);
  }

  private onClick = (e: Event): void => {
    if (this.disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (this.ownsToggle) {
      this.selected = !this.selected;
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

  private renderChrome(): TemplateResult {
    return html`
      <k3-ripple ?disabled=${this.disabled}></k3-ripple>
      <span part="icon" class="icon ${this.hasIcon ? 'has' : ''}">
        <slot name="icon" @slotchange=${this.onSlotChange}></slot>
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
      ariaBusy: this.forwardedAria('aria-busy') ?? nothing,
      /* Host attr wins; otherwise reflect disabled / disabled-interactive. */
      ariaDisabled:
        hostDisabled ?? (this.disabled ? 'true' : nothing),
    };
  }

  override render() {
    const a = this.surfaceAria();
    const classes = classMap(this.surfaceClassMap());

    if (this.isLink) {
      const rel =
        this.rel || (this.target === '_blank' ? 'noopener noreferrer' : '');
      const linkTab = disabledLinkTabIndex(this.disabled, this.disabledInteractive);
      return html`
        <a
          part="container"
          class=${classes}
          href=${this.disabled ? nothing : this.href}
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
