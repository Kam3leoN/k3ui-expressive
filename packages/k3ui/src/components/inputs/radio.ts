import { html, css, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  attachInternals,
  setFormValue,
  stateLayerStyles,
  selectionTargetStyles,
  forcedColorsInteractiveStyles,
  isNativeControlDisabled,
  haptic,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  createRadioState,
  reduceRadio,
  type RadioEvent,
  type RadioState,
} from './radio.state.js';

/**
 * Radio — outer 20dp / inner 12dp · stroke 2px (= checkbox).
 * 48×48 state target on the control (see 'selectionTargetStyles').
 * Selecting a new option fires 'haptic.selection' (not when already checked).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — RadioButton.kt
 *   (RadioButton), tokens/RadioButtonTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/radio-button/specs
 * Deviations: group exclusivity resolved among siblings with the same `name`.
 */
export class K3Radio extends K3Element {
  static formAssociated = true;
  static override styles = [
    hostReset,
    stateLayerStyles,
    selectionTargetStyles,
    forcedColorsInteractiveStyles,
    css`
      :host([disabled]:not([disabled-interactive])) button {
        pointer-events: none;
      }
      .dot {
        --k3-radio-size: 1.25rem; /* 20dp */
        --k3-radio-inner: 0.75rem; /* 12dp */
        position: relative;
        box-sizing: border-box;
        width: var(--k3-radio-size);
        height: var(--k3-radio-size);
        border-radius: 50%;
        border: 2px solid var(--k3-sys-color-on-surface-variant);
        background: transparent;
        overflow: hidden;
      }
      .inner {
        position: absolute;
        inset: 0;
        width: var(--k3-radio-inner);
        height: var(--k3-radio-inner);
        margin: auto;
        box-sizing: border-box;
        border-radius: 50%;
        background: var(--k3-sys-color-primary);
        transform: scale(0);
        transform-origin: center center;
        transition: transform var(--k3-sys-motion-duration-spatial-fast)
          var(--k3-sys-motion-easing-expressive-spatial);
        will-change: transform;
      }
      :host([checked]) .dot {
        border-color: var(--k3-sys-color-primary);
      }
      :host([checked]) .inner {
        transform: scale(1);
      }
    `,
  ];

  internals = attachInternals(this);
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true, attribute: 'disabled-interactive' })
  disabledInteractive = false;
  @property() name = '';
  @property() value = '';

  private get nativeDisabled(): boolean {
    return isNativeControlDisabled(this.disabled, this.disabledInteractive);
  }

  /** Scope exclusive group to fieldset / form — never the whole document. */
  private groupScope(): ParentNode {
    return (
      this.closest('fieldset') ??
      this.closest('form') ??
      (this.parentElement as ParentNode | null) ??
      (this.getRootNode() as unknown as ParentNode)
    );
  }

  /** Snapshot for the pure reducer (no DOM). */
  private radioSnapshot(): RadioState {
    return createRadioState({
      checked: this.checked,
      disabled: this.disabled,
    });
  }

  /**
   * Applies one radio transition from {@link reduceRadio}.
   * @param e - Event for the reducer.
   */
  private applyRadioEvent(e: RadioEvent): RadioState {
    const next = reduceRadio(this.radioSnapshot(), e);
    if (next.checked !== this.checked) this.checked = next.checked;
    return next;
  }

  private select = (): void => {
    const before = this.radioSnapshot();
    const next = this.applyRadioEvent({ type: 'select' });
    if (next === before && before.checked) return;
    if (this.disabled) return;
    const already = before.checked;
    if (this.name) {
      const scope = this.groupScope();
      scope.querySelectorAll(`k3-radio[name="${CSS.escape(this.name)}"]`).forEach((el) => {
        (el as K3Radio).checked = el === this;
      });
    } else {
      this.checked = true;
    }
    setFormValue(this.internals, this.checked ? this.value : null);
    if (!already) haptic.selection();
    this.emit('k3-change', { value: this.value, checked: true });
  };

  override render() {
    const hostDisabled = this.forwardedAria('aria-disabled');
    return html`<button
      type="button"
      part="container"
      role="radio"
      aria-checked=${String(this.checked)}
      ?disabled=${this.nativeDisabled}
      aria-label=${ifDefined(this.forwardedAria('aria-label'))}
      aria-labelledby=${ifDefined(this.forwardedAria('aria-labelledby'))}
      aria-describedby=${ifDefined(this.forwardedAria('aria-describedby'))}
      aria-current=${ifDefined(this.forwardedAria('aria-current'))}
      aria-busy=${ifDefined(this.forwardedAria('aria-busy'))}
      aria-disabled=${ifDefined(hostDisabled ?? (this.disabled ? 'true' : undefined))}
      tabindex=${this.disabled && this.disabledInteractive ? 0 : nothing}
      @click=${this.select}
    >
      <span class="target k3-state-layer" part="target">
        <span class="dot" part="control"
          ><span class="inner" part="inner" aria-hidden="true"></span
        ></span>
      </span>
      <span part="label"><slot></slot></span>
    </button>`;
  }
}
export default K3Radio;

if (!customElements.get('k3-radio')) {
  customElements.define('k3-radio', K3Radio);
}
