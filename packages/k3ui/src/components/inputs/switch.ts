import { html, css, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  attachInternals,
  setFormValue,
  stateLayerStyles,
  selectionThumbStateStyles,
  forcedColorsInteractiveStyles,
  isNativeControlDisabled,
  haptic,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  createSwitchState,
  reduceSwitch,
  type SwitchEvent,
  type SwitchState,
} from './switch.state.js';

export type SwitchVariant = '' | 'status';

/**
 * M3 Switch — track 52×32, handle 16 (off) / 24 (on).
 * Optional 'icons' — close on the handle when off, check when on (24dp handle both ways).
 * Optional 'variant="status"' — error/red track when off, green when on.
 * 48×48 state layer centered on the thumb (see 'selectionThumbStateStyles').
 * RTL-safe via inset-inline + margin-inline (no translateX).
 *
 * Travel uses FastSpatial spring (same overshoot as menus) + 'haptic.selection'
 * on toggle.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Switch.kt
 *   (Switch), tokens/SwitchTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/switch/specs
 * Deviations: web `selected` attribute; `icons` / `variant="status"` are
 *   K3ui visual extensions.
 */
export class K3Switch extends K3Element {
  static formAssociated = true;
  static override styles = [
    hostReset,
    stateLayerStyles,
    selectionThumbStateStyles,
    forcedColorsInteractiveStyles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 0.75rem;
        /* Menu-matched FastSpatial spring — overshoot at end of travel */
        --k3-switch-travel: var(--k3-sys-motion-duration-spatial-fast)
          var(
            --k3-sys-motion-easing-spatial-fast,
            var(--k3-sys-motion-easing-expressive-spatial-fast)
          );
        --k3-switch-status-off: var(--k3-sys-color-error);
        --k3-switch-status-off-on: var(--k3-sys-color-on-error);
        --k3-switch-status-on: var(--k3-ref-palette-green-700, #388e3c);
        --k3-switch-status-on-on: #ffffff;
      }
      .track {
        position: relative;
        width: 3.25rem; /* 52 */
        height: 2rem; /* 32 */
        border-radius: var(--k3-sys-shape-corner-full);
        background: var(--k3-sys-color-surface-container-highest);
        border: 2px solid var(--k3-sys-color-outline);
        box-sizing: border-box;
        padding: 0;
        flex-shrink: 0;
        overflow: visible; /* allow thumb overshoot past resting inset */
        transition:
          background var(--k3-sys-motion-duration-short4)
            var(--k3-sys-motion-easing-expressive-effects),
          border-color var(--k3-sys-motion-duration-short4)
            var(--k3-sys-motion-easing-expressive-effects);
      }
      .track:focus-visible {
        outline: none;
      }
      .track.k3-state-layer::after {
        display: none;
      }
      .handle {
        position: absolute;
        top: 50%;
        inset-inline-start: 0.25rem;
        width: 1rem;
        height: 1rem;
        margin-top: -0.5rem;
        border-radius: var(--k3-sys-shape-corner-full);
        background: var(--k3-sys-color-outline);
        color: var(--k3-sys-color-on-surface);
        display: grid;
        place-items: center;
        overflow: visible;
        transition:
          inset-inline-start var(--k3-switch-travel),
          width var(--k3-switch-travel),
          height var(--k3-switch-travel),
          margin-top var(--k3-switch-travel),
          background var(--k3-sys-motion-duration-short4)
            var(--k3-sys-motion-easing-expressive-effects),
          color var(--k3-sys-motion-duration-short4)
            var(--k3-sys-motion-easing-expressive-effects);
      }
      .handle-icon {
        font-family: var(
          --k3-sys-icon-font-family,
          'Material Symbols Rounded',
          'Material Symbols Outlined',
          sans-serif
        );
        font-weight: 600;
        font-style: normal;
        font-size: 1rem; /* 16dp inside 24dp handle */
        line-height: 1;
        width: 1em;
        height: 1em;
        display: grid;
        place-items: center;
        speak: never;
        user-select: none;
        pointer-events: none;
        font-variation-settings:
          'FILL' 1,
          'wght' 600,
          'GRAD' 0,
          'opsz' 20;
        font-feature-settings: 'liga';
      }
      .track:active .handle {
        width: 1.75rem;
        height: 1.75rem;
        margin-top: -0.875rem;
      }
      :host([selected]) .track {
        background: var(--k3-sys-color-primary);
        border-color: var(--k3-sys-color-primary);
      }
      :host([selected]) .handle {
        width: 1.5rem;
        height: 1.5rem;
        margin-top: -0.75rem;
        inset-inline-start: calc(100% - 1.5rem - 0.25rem);
        background: var(--k3-sys-color-on-primary);
        color: var(--k3-sys-color-primary);
      }
      :host([selected]) .track:active .handle {
        width: 1.75rem;
        height: 1.75rem;
        margin-top: -0.875rem;
        inset-inline-start: calc(100% - 1.75rem - 0.125rem);
      }

      /* Icons — larger handle off+on so close/check stay legible */
      :host([icons]) .handle {
        width: 1.5rem;
        height: 1.5rem;
        margin-top: -0.75rem;
      }
      :host([icons]:not([selected])) .handle {
        inset-inline-start: 0.25rem;
        color: var(--k3-sys-color-surface-container-highest);
      }
      :host([icons][selected]) .handle {
        inset-inline-start: calc(100% - 1.5rem - 0.25rem);
      }
      :host([icons]) .track:active .handle {
        width: 1.75rem;
        height: 1.75rem;
        margin-top: -0.875rem;
      }
      :host([icons][selected]) .track:active .handle {
        inset-inline-start: calc(100% - 1.75rem - 0.125rem);
      }

      /* Status — red off / green on */
      :host([variant='status']:not([selected])) .track {
        background: var(--k3-switch-status-off);
        border-color: var(--k3-switch-status-off);
      }
      :host([variant='status']:not([selected])) .handle {
        background: var(--k3-switch-status-off-on);
        color: var(--k3-switch-status-off);
      }
      :host([variant='status'][selected]) .track {
        background: var(--k3-switch-status-on);
        border-color: var(--k3-switch-status-on);
      }
      :host([variant='status'][selected]) .handle {
        background: var(--k3-switch-status-on-on);
        color: var(--k3-switch-status-on);
      }

      :host([disabled]:not([disabled-interactive])) {
        opacity: 0.38;
        pointer-events: none;
      }
      :host([disabled][disabled-interactive]) {
        opacity: 0.38;
      }
      [part='label'] {
        font-size: var(--k3-sys-typescale-body-large-size);
        color: var(--k3-sys-color-on-surface);
      }
      @media (forced-colors: active) {
        .track:focus-visible .handle::after {
          outline: 2px solid Highlight;
          outline-offset: 2px;
        }
      }
    `,
  ];

  internals = attachInternals(this);
  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true, attribute: 'disabled-interactive' })
  disabledInteractive = false;
  /** Show close (off) / check (on) glyphs in the handle. */
  @property({ type: Boolean, reflect: true }) icons = false;
  /** 'status' → red track when off, green when on. */
  @property({ reflect: true }) variant: SwitchVariant = '';
  @property() name = '';
  @property() value = 'on';
  /** Accessible name when no visible label is slotted (host 'aria-label'). */
  @property({ attribute: 'aria-label' }) accessibleLabel = '';
  @state() private hasLabel = false;

  private onLabelSlot = (e: Event): void => {
    const slot = e.target as HTMLSlotElement;
    this.hasLabel = slot
      .assignedNodes({ flatten: true })
      .some((n) => (n.textContent ?? '').trim() !== '');
  };

  private get nativeDisabled(): boolean {
    return isNativeControlDisabled(this.disabled, this.disabledInteractive);
  }

  /** Snapshot for the pure reducer (no DOM). */
  private switchSnapshot(): SwitchState {
    return createSwitchState({
      selected: this.selected,
      disabled: this.disabled,
    });
  }

  /**
   * Applies one switch transition from {@link reduceSwitch}.
   * @param e - Event for the reducer.
   */
  private applySwitchEvent(e: SwitchEvent): SwitchState {
    const next = reduceSwitch(this.switchSnapshot(), e);
    if (next.selected !== this.selected) this.selected = next.selected;
    return next;
  }

  private toggle = (): void => {
    const before = this.switchSnapshot();
    const next = this.applySwitchEvent({ type: 'toggle' });
    if (next === before || next.selected === before.selected) return;
    setFormValue(this.internals, this.selected ? this.value : null);
    /* Selection tick — on and off (same pattern as sheet / segmented). */
    haptic.selection();
    this.emit('k3-change', { selected: this.selected });
  };

  override render() {
    const hostLabel = this.forwardedAria('aria-label');
    const name =
      !this.hasLabel && (hostLabel || this.accessibleLabel)
        ? hostLabel || this.accessibleLabel
        : undefined;
    const hostDisabled = this.forwardedAria('aria-disabled');
    return html`<button
        type="button"
        class="track k3-state-layer"
        part="track"
        role="switch"
        aria-checked=${String(this.selected)}
        aria-labelledby=${this.hasLabel ? 'label' : ifDefined(this.forwardedAria('aria-labelledby'))}
        aria-label=${ifDefined(name)}
        aria-describedby=${ifDefined(this.forwardedAria('aria-describedby'))}
        aria-current=${ifDefined(this.forwardedAria('aria-current'))}
        aria-busy=${ifDefined(this.forwardedAria('aria-busy'))}
        aria-expanded=${ifDefined(this.forwardedAria('aria-expanded'))}
        aria-haspopup=${ifDefined(this.forwardedAria('aria-haspopup'))}
        aria-controls=${ifDefined(this.forwardedAria('aria-controls'))}
        aria-disabled=${ifDefined(hostDisabled ?? (this.disabled ? 'true' : undefined))}
        ?disabled=${this.nativeDisabled}
        tabindex=${this.disabled && this.disabledInteractive ? 0 : nothing}
        @click=${this.toggle}
      >
        <span class="handle" part="handle"
          >${this.icons
            ? html`<span
                class="handle-icon notranslate"
                part="icon"
                translate="no"
                lang="zxx"
                data-k3-icon=${this.selected ? 'check' : 'close'}
                aria-hidden="true"
              ></span>`
            : nothing}</span
        >
      </button>
      <span part="label" id="label"><slot @slotchange=${this.onLabelSlot}></slot></span>`;
  }
}
export default K3Switch;

if (!customElements.get('k3-switch')) {
  customElements.define('k3-switch', K3Switch);
}
