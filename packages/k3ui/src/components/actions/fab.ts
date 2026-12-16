import { html, css, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  stateLayerStyles,
  focusRingStyles,
  forcedColorsInteractiveStyles,
  emitLifecycle,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { fabHide, fabShow, fabVisibilityCss } from './fab-visibility.js';
import {
  createFabState,
  reduceFab,
  type FabEvent,
  type FabState,
} from './fab.state.js';

/**
 * FAB — M3 Expressive sizes: default 56 / medium 80 / large 96.
 * 'small' (40) is deprecated and no longer recommended.
 *
 * Visibility: {@link show} / {@link hide} (scale + fade, like Android FAB).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — FloatingActionButton.kt
 *   tokens/FabBaselineTokens.kt · FabPrimaryContainerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/floating-action-button/overview
 * Deviations: `round` morph for FAB-menu close trigger; show/hide via CSS
 *   (`fab-visibility`) rather than Compose AnimatedVisibility.
 */
export class K3Fab extends K3Element {
  static override styles = [
    hostReset,
    stateLayerStyles,
    focusRingStyles,
    forcedColorsInteractiveStyles,
    unsafeCSS(fabVisibilityCss),
    css`
      :host {
        /* default FAB — 56 dp · corner 16 dp (M3 squircle, not a circle) */
        --k3-fab-size: 3.5rem;
        --k3-fab-icon: 1.5rem;
        --k3-fab-radius: 1rem; /* 16 */
        /*
         * Compose FAB has no press shape morph (FloatingActionButton.kt) —
         * pressed = resting corner. Set --k3-fab-radius-pressed on the element
         * to opt back into a morph.
         */
        --k3-fab-radius-pressed: var(--k3-fab-radius);
        display: inline-flex;
        vertical-align: middle;
        user-select: none;
        -webkit-user-select: none;
        cursor: pointer;
        /* Elevation on host — never clipped by child overflow */
        border-radius: var(--k3-fab-radius);
        box-shadow: var(--k3-sys-elevation-level3);
        transition:
          box-shadow var(--k3-sys-motion-duration-short4)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
          /* No spatial overshoot — undershoot leaves a white crescent beside .fab */
          border-radius var(--k3-sys-motion-duration-short4, 200ms)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
          opacity var(--k3-sys-motion-duration-short4, 200ms)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
          transform var(--k3-sys-motion-duration-short4, 200ms)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
          visibility var(--k3-sys-motion-duration-short4, 200ms)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1));
      }
      /*
       * Elevation — FloatingActionButtonDefaults.elevation(): level 3 at rest,
       * focused and pressed; level 4 on hover (pointer devices only).
       */
      @media (hover: hover) {
        :host(:hover:not([data-pressed])) {
          box-shadow: var(--k3-sys-elevation-level4);
        }
      }
      :host([data-pressed]) {
        border-radius: var(--k3-fab-radius-pressed);
        box-shadow: var(--k3-sys-elevation-level3);
      }
      :host([size='default']) {
        --k3-fab-size: 3.5rem;
        --k3-fab-icon: 1.5rem;
        --k3-fab-radius: 1rem;
      }
      /* @deprecated prefer default / medium / large */
      :host([size='small']) {
        --k3-fab-size: 2.5rem;
        --k3-fab-icon: 1.25rem;
        --k3-fab-radius: 0.75rem; /* 12 */
      }
      :host([size='medium']) {
        --k3-fab-size: 5rem;
        --k3-fab-icon: 1.75rem;
        --k3-fab-radius: 1.25rem; /* 20 */
      }
      :host([size='large']) {
        --k3-fab-size: 6rem;
        --k3-fab-icon: 2.25rem;
        --k3-fab-radius: 1.75rem; /* 28 */
      }
      :host([disabled]) {
        opacity: 0.38;
        pointer-events: none;
      }
      /* Soft → circle while menu open; spring via [data-spring] (open + close) */
      :host([round]) {
        --k3-fab-radius: 50%;
        border-radius: 50%;
      }
      :host([round][data-pressed]) {
        border-radius: 50%;
      }

      .fab {
        display: grid;
        place-items: center;
        place-content: center;
        box-sizing: border-box;
        width: var(--k3-fab-size);
        height: var(--k3-fab-size);
        padding: 0;
        margin: 0;
        border: 0;
        line-height: 0;
        border-radius: inherit;
        background: var(--k3-sys-color-primary-container);
        color: var(--k3-sys-color-on-primary-container);
        box-shadow: none;
        outline: none;
        /* Visible — overflow:hidden clipped the trigger glyph late during morph. */
        overflow: visible;
        /*
         * Size / radius: effects easing (no overshoot). Spatial on width/height
         * undershoots and flashes page chrome through soft→circle gaps.
         */
        transition:
          width var(--k3-sys-motion-duration-short4, 200ms)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
          height var(--k3-sys-motion-duration-short4, 200ms)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
          border-radius var(--k3-sys-motion-duration-short4, 200ms)
            var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1));
      }
      /* Soft pulse — uniform scale only (no squash). */
      :host([data-spring]) .fab {
        animation: k3-fab-round-spring var(--k3-sys-motion-duration-spatial-fast)
          var(--k3-sys-motion-easing-spatial-fast, var(--k3-sys-motion-easing-expressive-spatial))
          forwards;
      }
      :host([data-spring='close']) .fab {
        animation-duration: var(--k3-sys-motion-duration-short4, 200ms);
      }
      @keyframes k3-fab-round-spring {
        0% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.06);
        }
        100% {
          transform: scale(1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-spring]) .fab {
          animation: none;
        }
      }
      /* Overridable via --k3-fab-bg / --k3-fab-fg (FAB menu sets solid role colors) */
      .fab.primary {
        background: var(--k3-fab-bg, var(--k3-sys-color-primary));
        color: var(--k3-fab-fg, var(--k3-sys-color-on-primary));
      }
      .fab.secondary {
        background: var(--k3-fab-bg, var(--k3-sys-color-secondary-container));
        color: var(--k3-fab-fg, var(--k3-sys-color-on-secondary-container));
      }
      .fab.tertiary {
        background: var(--k3-fab-bg, var(--k3-sys-color-tertiary-container));
        color: var(--k3-fab-fg, var(--k3-sys-color-on-tertiary-container));
      }
      .fab.surface {
        background: var(--k3-fab-bg, var(--k3-sys-color-surface-container-high));
        color: var(--k3-fab-fg, var(--k3-sys-color-primary));
      }

      /* @deprecated labeled FABs — prefer k3-extended-fab */
      .fab.extended {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        width: auto;
        min-width: var(--k3-fab-size);
        padding-inline: 1rem 1.25rem;
        line-height: 1;
        border-radius: 1rem; /* match M3 FAB squircle — not pill */
      }

      :host([data-pressed]) .fab,
      .fab:active {
        border-radius: inherit;
      }
      :host([data-pressed]) .fab.extended {
        border-radius: inherit;
      }

      .icon {
        display: grid;
        place-items: center;
        place-content: center;
        box-sizing: border-box;
        width: var(--k3-fab-icon);
        height: var(--k3-fab-icon);
        margin: 0;
        padding: 0;
        line-height: 0;
        /* Visible — hidden clipped slotted SVGs (GitHub mark) at the icon box edge. */
        overflow: visible;
      }

      /* Slotted Material Symbol / svg — forced optical center */
      ::slotted([slot='icon']) {
        display: grid !important;
        place-items: center !important;
        place-content: center !important;
        box-sizing: border-box !important;
        width: var(--k3-fab-icon) !important;
        height: var(--k3-fab-icon) !important;
        margin: 0 !important;
        padding: 0 !important;
        font-size: var(--k3-fab-icon) !important;
        line-height: 1 !important;
        letter-spacing: normal !important;
        text-align: center !important;
        font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif !important;
        font-weight: normal !important;
        font-style: normal !important;
        font-variation-settings:
          'FILL' 0,
          'wght' 400,
          'GRAD' 0,
          'opsz' 24;
        -webkit-font-smoothing: antialiased;
      }
      ::slotted(svg[slot='icon']) {
        width: var(--k3-fab-icon) !important;
        height: var(--k3-fab-icon) !important;
        fill: currentColor;
      }

      .label:not(.has) {
        display: none;
      }
      .label.has {
        font-size: var(--k3-sys-typescale-label-large-size);
        font-weight: var(--k3-sys-typescale-label-large-weight);
        line-height: 1;
      }
    `,
  ];

  /** Material 3 Expressive: 'default' 56 · 'medium' 80 · 'large' 96 ('small' 40 deprecated). */
  @property({ reflect: true }) size: 'default' | 'small' | 'medium' | 'large' = 'default';
  @property({ reflect: true }) variant: 'primary' | 'surface' | 'secondary' | 'tertiary' =
    'primary';
  /** @deprecated Prefer 'k3-extended-fab' for labeled FABs. */
  @property({ type: Boolean, reflect: true }) extended = false;
  /** Soft → circle spring morph (FAB menu open). */
  @property({ type: Boolean, reflect: true }) round = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  private visibilityGen = 0;

  private fabSnapshot(): FabState {
    return createFabState({
      phase: this.hasAttribute('data-pressed') ? 'pressed' : 'idle',
      visibility: this.hasAttribute('hidden') ? 'hidden' : 'shown',
      disabled: this.disabled,
      round: this.round,
    });
  }

  /**
   * Applies one FAB state transition.
   * @param e - Event for the reducer.
   */
  private applyFabEvent(e: FabEvent): FabState {
    const next = reduceFab(this.fabSnapshot(), e);
    if (next.phase === 'pressed') this.setAttribute('data-pressed', '');
    else this.removeAttribute('data-pressed');
    return next;
  }

  /** Animate in (M3 FAB show). */
  async show(): Promise<boolean> {
    const gen = ++this.visibilityGen;
    await fabShow(this);
    this.applyFabEvent({ type: 'show' });
    return gen === this.visibilityGen;
  }

  /** Animate out then 'hidden' (M3 FAB hide). */
  async hide(): Promise<boolean> {
    const gen = ++this.visibilityGen;
    await fabHide(this);
    this.applyFabEvent({ type: 'hide' });
    return gen === this.visibilityGen;
  }

  override render() {
    const name = this.forwardedAria('aria-label') || this.ariaLabel || undefined;
    const hostDisabled = this.forwardedAria('aria-disabled');
    return html`
      <button
        part="container"
        class=${classMap({
          fab: true,
          'k3-state-layer': true,
          'k3-focus-ring': true,
          [this.variant]: true,
          extended: this.extended,
        })}
        ?disabled=${this.disabled}
        type="button"
        aria-label=${ifDefined(name)}
        aria-labelledby=${ifDefined(this.forwardedAria('aria-labelledby'))}
        aria-describedby=${ifDefined(this.forwardedAria('aria-describedby'))}
        aria-expanded=${ifDefined(this.forwardedAria('aria-expanded'))}
        aria-haspopup=${ifDefined(this.forwardedAria('aria-haspopup'))}
        aria-controls=${ifDefined(this.forwardedAria('aria-controls'))}
        aria-current=${ifDefined(this.forwardedAria('aria-current'))}
        aria-busy=${ifDefined(this.forwardedAria('aria-busy'))}
        aria-disabled=${ifDefined(hostDisabled ?? (this.disabled ? 'true' : undefined))}
        @pointerdown=${() => {
          const next = this.applyFabEvent({ type: 'press-start' });
          if (next.phase !== 'pressed') return;
          emitLifecycle(this, 'press-start', { source: 'user' });
        }}
        @pointerup=${() => {
          this.applyFabEvent({ type: 'press-end' });
          emitLifecycle(this, 'press-end', { source: 'user' });
        }}
        @pointerleave=${() => this.applyFabEvent({ type: 'press-end' })}
        @click=${() => this.emit('k3-click')}
      >
        <span part="icon" class="icon"><slot name="icon"></slot></span>
        <span part="label" class="label ${this.extended ? 'has' : ''}"><slot></slot></span>
      </button>
    `;
  }
}

export default K3Fab;

if (!customElements.get('k3-fab')) {
  customElements.define('k3-fab', K3Fab);
}
