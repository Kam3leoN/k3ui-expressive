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
  checkboxCheckFrom,
  createCheckboxState,
  reduceCheckbox,
  type CheckboxEvent,
  type CheckboxState,
} from './checkbox.state.js';

/**
 * M3 Checkbox — 18dp box · Material Symbols check / remove · Material 3 Expressive check-in.
 * 48×48 state target on the control (see 'selectionTargetStyles').
 * Toggle fires 'haptic.selection' (Android selection / toggle pattern).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Checkbox.kt
 *   (TriStateCheckbox), tokens/CheckboxTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/checkbox
 * Deviations: web `checked` + `indeterminate` attributes; `disabled-interactive`
 *   is a K3ui a11y extension.
 */
export class K3Checkbox extends K3Element {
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
      .box {
        --k3-checkbox-size: 1.125rem; /* 18dp */
        position: relative;
        box-sizing: border-box;
        width: var(--k3-checkbox-size);
        height: var(--k3-checkbox-size);
        border-radius: 0.125rem; /* 2dp */
        background: transparent;
        box-shadow: inset 0 0 0 2px var(--k3-sys-color-on-surface-variant);
        color: var(--k3-sys-color-on-primary);
        transition:
          background var(--k3-sys-motion-duration-effects-fast, 150ms)
            var(--k3-sys-motion-easing-expressive-effects, ease-out),
          box-shadow var(--k3-sys-motion-duration-effects-fast, 150ms)
            var(--k3-sys-motion-easing-expressive-effects, ease-out);
      }
      :host([checked]) .box,
      :host([indeterminate]) .box {
        background: var(--k3-sys-color-primary);
        box-shadow: inset 0 0 0 2px var(--k3-sys-color-primary);
      }
      .icon {
        position: absolute;
        inset: 0;
        margin: auto;
        font-family: var(
          --k3-sys-icon-font-family,
          'Material Symbols Rounded',
          'Material Symbols Outlined',
          sans-serif
        );
        font-weight: 600;
        font-style: normal;
        font-size: var(--k3-checkbox-size);
        line-height: 1;
        width: 1em;
        height: 1em;
        display: grid;
        place-items: center;
        speak: never;
        user-select: none;
        pointer-events: none;
        color: var(--k3-sys-color-on-primary);
        font-variation-settings:
          'FILL' 1,
          'wght' 600,
          'GRAD' 0,
          'opsz' 20;
        opacity: 0;
        transform: scale(0.2);
        clip-path: inset(0 100% 0 0);
        transition:
          opacity var(--k3-sys-motion-duration-short2, 100ms) linear,
          transform var(--k3-sys-motion-duration-short2, 100ms) linear,
          clip-path var(--k3-sys-motion-duration-short2, 100ms) linear;
      }
      :host([checked]) .icon--check,
      :host([indeterminate]) .icon--indeterminate {
        opacity: 1;
        transform: scale(1);
        clip-path: inset(0 0 0 0);
        transition:
          opacity var(--k3-sys-motion-duration-effects-fast, 150ms)
            var(--k3-sys-motion-easing-expressive-effects, ease-out),
          transform var(--k3-sys-motion-duration-spatial-fast, 350ms)
            var(--k3-sys-motion-easing-expressive-spatial, cubic-bezier(0.38, 1.21, 0.22, 1)),
          clip-path var(--k3-sys-motion-duration-spatial-fast, 350ms)
            var(--k3-sys-motion-easing-expressive-spatial, cubic-bezier(0.38, 1.21, 0.22, 1));
      }
    `,
  ];

  internals = attachInternals(this);
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true, attribute: 'disabled-interactive' })
  disabledInteractive = false;
  @property() name = '';
  @property() value = 'on';

  private get nativeDisabled(): boolean {
    return isNativeControlDisabled(this.disabled, this.disabledInteractive);
  }

  /** Snapshot for the pure reducer (no DOM). */
  private checkboxSnapshot(): CheckboxState {
    return createCheckboxState({
      check: checkboxCheckFrom(this.checked, this.indeterminate),
      disabled: this.disabled,
    });
  }

  /**
   * Applies one checkbox transition from {@link reduceCheckbox}.
   * @param e - Event for the reducer.
   */
  private applyCheckboxEvent(e: CheckboxEvent): CheckboxState {
    const next = reduceCheckbox(this.checkboxSnapshot(), e);
    this.indeterminate = next.check === 'indeterminate';
    this.checked = next.check === 'checked';
    return next;
  }

  private toggle = (): void => {
    const before = this.checkboxSnapshot();
    const next = this.applyCheckboxEvent({ type: 'toggle' });
    if (next === before || next.check === before.check) return;
    setFormValue(this.internals, this.checked ? this.value : null);
    haptic.selection();
    this.emit('k3-change', { checked: this.checked });
  };

  override connectedCallback(): void {
    super.connectedCallback();
    setFormValue(this.internals, this.checked ? this.value : null);
  }

  override render() {
    const ariaChecked = this.indeterminate ? 'mixed' : String(this.checked);
    const hostDisabled = this.forwardedAria('aria-disabled');
    return html`<button
      type="button"
      part="container"
      role="checkbox"
      aria-checked=${ariaChecked}
      ?disabled=${this.nativeDisabled}
      aria-label=${ifDefined(this.forwardedAria('aria-label'))}
      aria-labelledby=${ifDefined(this.forwardedAria('aria-labelledby'))}
      aria-describedby=${ifDefined(this.forwardedAria('aria-describedby'))}
      aria-current=${ifDefined(this.forwardedAria('aria-current'))}
      aria-busy=${ifDefined(this.forwardedAria('aria-busy'))}
      aria-disabled=${ifDefined(hostDisabled ?? (this.disabled ? 'true' : undefined))}
      tabindex=${this.disabled && this.disabledInteractive ? 0 : nothing}
      @click=${this.toggle}
    >
      <span class="target k3-state-layer" part="target">
        <span class="box" part="control">
          <span
            class="icon icon--check notranslate"
            part="icon"
            translate="no"
            lang="zxx"
            data-k3-icon="check"
            aria-hidden="true"
          ></span>
          <span
            class="icon icon--indeterminate notranslate"
            part="icon-indeterminate"
            translate="no"
            lang="zxx"
            data-k3-icon="remove"
            aria-hidden="true"
          ></span>
        </span>
      </span>
      <span part="label"><slot></slot></span>
    </button>`;
  }
}
export default K3Checkbox;

if (!customElements.get('k3-checkbox')) {
  customElements.define('k3-checkbox', K3Checkbox);
}
