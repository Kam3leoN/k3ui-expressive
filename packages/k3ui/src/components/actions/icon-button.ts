import { html, nothing } from 'lit';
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
  hasNamedSlot,
  isNativeControlDisabled,
  scheduleFormSubmitterAction,
  type FormSubmitterType,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import K3Ripple from './ripple.js';
import {
  IconButtonSpecs,
  type IconButtonShape,
  type IconButtonSize,
  type IconButtonVariant,
  type IconButtonWidth,
} from './icon-button.specs.js';
import { iconButtonStyles } from './icon-button.styles.js';
import {
  createIconButtonState,
  reduceIconButton,
  type IconButtonEvent,
  type IconButtonState,
} from './icon-button.state.js';

export type {
  IconButtonShape,
  IconButtonSize,
  IconButtonVariant,
  IconButtonWidth,
} from './icon-button.specs.js';
export {
  IconButtonSpecs,
  IconButtonSizeDp,
  IconButtonMinTargetDp,
  iconButtonWidthDp,
  iconButtonTargetDp,
} from './icon-button.specs.js';

if (!customElements.get('k3-ripple')) {
  customElements.define('k3-ripple', K3Ripple);
}

/**
 * Material 3 Expressive icon button.
 *
 * Four variants (filled default) · five sizes · round/square · narrow/default/wide
 * · toggle with optional 'selected-icon' · ≥48dp target on XS/S.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — IconButton.kt
 *   (IconButton / IconToggleButton), tokens/IconButtonTokens.kt (VERSION 41.1.19)
 * @see ./icon-button.specs.ts
 * @see https://m3.material.io/components/icon-buttons/specs
 * @see https://m3.material.io/components/icon-buttons/accessibility
 * Deviations: group selection via `data-bg`; width ladder (narrow/wide) from
 *   M3 Expressive specs tables when Compose size tokens omit width axis.
 */
export class K3IconButton extends K3Element {
  static formAssociated = true;
  static override styles = [
    hostReset,
    focusRingStyles,
    forcedColorsInteractiveStyles,
    iconButtonStyles,
  ];

  internals = attachInternals(this);

  @property({ reflect: true }) variant: IconButtonVariant =
    IconButtonSpecs.defaultVariant;
  @property({ reflect: true }) size: IconButtonSize = IconButtonSpecs.defaultSize;
  @property({ reflect: true }) shape: IconButtonShape =
    IconButtonSpecs.defaultShape;
  @property({ reflect: true }) width: IconButtonWidth =
    IconButtonSpecs.defaultWidth;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /**
   * With 'disabled': stay focusable (tabindex 0) + 'aria-disabled' so tooltips
   * can explain why — activation is still blocked. Without this attr, native
   * disabled (not focusable).
   */
  @property({ type: Boolean, reflect: true, attribute: 'disabled-interactive' })
  disabledInteractive = false;
  /** Toggle mode — click flips 'selected' and emits 'k3-change'. */
  @property({ type: Boolean, reflect: true }) toggle = false;
  @property({ type: Boolean, reflect: true }) selected = false;
  /** Single-select button group — 'role=radio' + 'aria-checked'. */
  @property({ type: Boolean, reflect: true, attribute: 'data-radio' }) radio =
    false;
  /** Accessible name — required (describes the action, not the glyph). */
  @property() label = '';
  @property({ reflect: true }) name = '';
  @property() value = '';
  @property() type: FormSubmitterType = 'button';

  @state() private pressed = false;
  @state() private hasSelectedIcon = false;

  private get inGroup(): boolean {
    return this.hasAttribute('data-bg');
  }

  private get nativeDisabled(): boolean {
    return isNativeControlDisabled(this.disabled, this.disabledInteractive);
  }

  /** Snapshot for the pure reducer. */
  private iconButtonSnapshot(): IconButtonState {
    return createIconButtonState({
      phase: this.pressed ? 'pressed' : 'idle',
      selected: this.selected,
      toggle: this.toggle,
      inGroup: this.inGroup,
      disabled: this.disabled,
    });
  }

  /**
   * Applies one press / toggle transition.
   * @param e - Event for the reducer.
   */
  private applyIconButtonEvent(e: IconButtonEvent): IconButtonState {
    const next = reduceIconButton(this.iconButtonSnapshot(), e);
    const wasPressed = this.pressed;
    this.pressed = next.phase === 'pressed';
    if (this.pressed && !wasPressed) this.setAttribute('data-pressed', '');
    else if (!this.pressed && wasPressed) this.removeAttribute('data-pressed');
    if (next.selected !== this.selected) this.selected = next.selected;
    return next;
  }

  private syncSelectedIcon = (): void => {
    this.hasSelectedIcon = hasNamedSlot(this, 'selected-icon');
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncSelectedIcon();
  }

  override firstUpdated(): void {
    this.syncSelectedIcon();
    this.shadowRoot
      ?.querySelector('slot[name="selected-icon"]')
      ?.addEventListener('slotchange', this.syncSelectedIcon);
  }

  private onPointerDown = (): void => {
    const next = this.applyIconButtonEvent({ type: 'press-start' });
    if (next.phase !== 'pressed') return;
    emitLifecycle(this, 'press-start', { source: 'user' });
  };

  private onPointerUp = (): void => {
    if (!this.pressed) return;
    this.applyIconButtonEvent({ type: 'press-end' });
    emitLifecycle(this, 'press-end', { source: 'user' });
  };

  private onClick = (e: Event): void => {
    if (this.disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const before = this.selected;
    this.applyIconButtonEvent({ type: 'activate' });
    if (this.selected !== before) {
      this.emit('k3-change', {
        selected: this.selected,
        value: this.value || undefined,
      });
    }
    this.emit('k3-click', { source: 'user', selected: this.selected });
    scheduleFormSubmitterAction(
      e,
      this,
      this.internals,
      this.type,
      this.value,
      this.name,
    );
  };

  /** Select without emitting 'k3-change' (API / group). */
  select(): void {
    this.selected = true;
  }

  /** Deselect without emitting 'k3-change'. */
  deselect(): void {
    this.selected = false;
  }

  /** Flip selection without emitting 'k3-change'. */
  toggleSelected(): void {
    this.selected = !this.selected;
  }

  override render() {
    const name = this.label.trim();
    const a11yLabel = name || this.forwardedAria('aria-label');
    const pressed = ariaPressedAttr({
      toggle: this.toggle,
      radio: this.radio,
      inGroup: this.inGroup,
      selected: this.selected,
    });
    const hostDisabled = this.forwardedAria('aria-disabled');
    const ariaDisabled =
      hostDisabled ?? (this.disabled ? 'true' : undefined);
    return html`
      <button
        part="container"
        class=${classMap({
          btn: true,
          [this.variant]: true,
          'k3-focus-ring': true,
        })}
        ?disabled=${this.nativeDisabled}
        type=${this.type}
        value=${ifDefined(this.value || undefined)}
        role=${this.radio ? 'radio' : nothing}
        aria-label=${ifDefined(a11yLabel)}
        aria-labelledby=${ifDefined(this.forwardedAria('aria-labelledby'))}
        aria-describedby=${ifDefined(this.forwardedAria('aria-describedby'))}
        aria-expanded=${ifDefined(this.forwardedAria('aria-expanded'))}
        aria-haspopup=${ifDefined(this.forwardedAria('aria-haspopup'))}
        aria-controls=${ifDefined(this.forwardedAria('aria-controls'))}
        aria-current=${ifDefined(this.forwardedAria('aria-current'))}
        aria-busy=${ifDefined(this.forwardedAria('aria-busy'))}
        aria-live=${ifDefined(this.forwardedAria('aria-live'))}
        aria-keyshortcuts=${ifDefined(this.forwardedAria('aria-keyshortcuts'))}
        aria-roledescription=${ifDefined(this.forwardedAria('aria-roledescription'))}
        aria-disabled=${ifDefined(ariaDisabled)}
        aria-checked=${this.radio ? (this.selected ? 'true' : 'false') : nothing}
        aria-pressed=${pressed ?? nothing}
        tabindex=${this.disabled && this.disabledInteractive ? 0 : nothing}
        @pointerdown=${this.onPointerDown}
        @pointerup=${this.onPointerUp}
        @pointerleave=${this.onPointerUp}
        @pointercancel=${this.onPointerUp}
        @click=${this.onClick}
      >
        <k3-ripple ?disabled=${this.disabled}></k3-ripple>
        <span
          part="icon"
          class=${classMap({
            icon: true,
            'default-icon': true,
            'has-selected': this.hasSelectedIcon,
          })}
          aria-hidden="true"
        >
          <slot @slotchange=${this.syncSelectedIcon}></slot>
        </span>
        <span
          part="selected-icon"
          class=${classMap({
            icon: true,
            'selected-icon': true,
            has: this.hasSelectedIcon,
          })}
          aria-hidden="true"
        >
          <slot
            name="selected-icon"
            @slotchange=${this.syncSelectedIcon}
          ></slot>
        </span>
      </button>
    `;
  }
}

export default K3IconButton;

if (!customElements.get('k3-icon-button')) {
  customElements.define('k3-icon-button', K3IconButton);
}
