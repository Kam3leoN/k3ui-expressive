import { html, nothing, type PropertyValues } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  runOpenClose,
  afterPaint,
  waitForMotion,
  FocusTrap,
  edgeScrollbarStyles,
  stateLayerStyles,
  hasNamedSlot,
  LayerPortal,
  haptic,
  attachOutsideDismiss,
  attachOverlayInvokerCommands,
  allowsExpressiveMotion,
  type OutsideDismissController,
} from '../../core/index.js';
import { overlayStack } from '../../core/overlay-stack.js';
import { canWebAnimate, spatialFastTiming } from '../../motion/morph.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import { dialogStyles } from './dialog.styles.js';
import { deriveDialogFooterChrome } from './dialog-chrome.js';
import {
  registerSheetChromeHost,
  unregisterSheetChromeHost,
  recomputeSheetChromeShift,
  markSheetChromeOpening,
  clearSheetChromeOpening,
} from './sheet-chrome-shift.js';

/**
 * Dialog variant — M3 anatomy.
 * - 'basic' — centered modal (size controls width)
 * - 'fullscreen' — edge-to-edge task surface; **compact only** when 'adaptive'
 *   (default). At ≥600dp the layout swaps to basic (M3 Adaptive design).
 *
 * @see https://m3.material.io/components/dialogs/guidelines
 * @see https://m3.material.io/components/dialogs/specs
 */
export type DialogVariant = 'basic' | 'fullscreen';

/**
 * Basic dialog width tier (ignored when resolved layout is fullscreen).
 * - 'standard' — M3 basic 280–560dp
 * - 'large' — up to ~840dp (multi-field / medium tasks)
 * - 'hub' — viewport-filling inset (~92vw × 88vh, 28dp corners); like a
 *   Personalize hub. With 'adaptive' (default), &lt;905dp → fullscreen.
 */
export type DialogSize = 'standard' | 'large' | 'hub';

/** Compact window — M3 width &lt; 600dp (fullscreen dialogs stay here). */
const COMPACT_MQ = '(max-width: 599.98px)';
/** Hub / medium window — &lt;905dp → hub becomes fullscreen (phone + tablet). */
const HUB_COMPACT_MQ = '(max-width: 904.98px)';

/**
 * Material 3 Dialog — basic + fullscreen (adaptive).
 *
 * Fixed **header** · scrollable **body** (edge scrollbar) · fixed **footer**.
 * Optional 1dp dividers appear when the body can scroll past the edges.
 *
 * Open dialogs elevate to 'document.body' so they stack above chrome
 * (nav-rail, app bar) — same pattern as 'k3-sheet'.
 *
 * ```html
 * <k3-dialog variant="basic">
 *   <span slot="headline">Title</span>
 *   Body
 *   <k3-button slot="actions" variant="text">OK</k3-button>
 * </k3-dialog>
 *
 * <k3-dialog variant="fullscreen">
 *   <span slot="headline">New event</span>
 *   <k3-button slot="header-actions" variant="text">Save</k3-button>
 *   Form fields…
 * </k3-dialog>
 * ```
 */
export class K3Dialog extends K3Element {
  static override styles = [hostReset, stateLayerStyles, edgeScrollbarStyles, dialogStyles];

  /** basic (default) · fullscreen */
  @property({ reflect: true }) variant: DialogVariant = 'basic';
  /**
   * Width tier for the centered (non-fullscreen) panel.
   * 'hub' unlocks viewport-scale dialogs (Personalize-style); override further
   * with '--k3-dialog-hub-max-width' / '--k3-dialog-hub-max-height'.
   */
  @property({ reflect: true }) size: DialogSize = 'standard';
  @property({ type: Boolean, reflect: true }) open = false;
  /**
   * When 'variant="fullscreen"' or 'size="hub"', swap to the large centered
   * surface past the adaptive breakpoint (600dp / 905dp for hub).
   * Set 'adaptive="false"' to force edge-to-edge on all breakpoints
   * (still elevates to body so the rail is covered — do not offset under it).
   */
  @property({ type: Boolean, reflect: true }) adaptive = true;
  /**
   * Append a text Close action in the footer (basic / adapted).
   * Resolved fullscreen uses the header X instead.
   */
  @property({ type: Boolean, attribute: 'close-action' }) closeAction = true;

  @state() private visible = false;
  /** True while window width is compact (&lt;600dp). */
  @state() private compact = true;
  /** True while window width is &lt;905dp (hub → fullscreen). */
  @state() private hubCompact = true;
  @state() private headerElevated = false;
  @state() private footerElevated = false;
  @state() private hasIcon = false;
  @state() private hasHeaderActions = false;
  @state() private hasFooterActions = false;
  /** True while FLIP morph from an origin control is active. */
  @state() private morphing = false;

  @query('.panel') private panelEl!: HTMLElement;
  @query('.body') private bodyEl!: HTMLElement;

  private trap = new FocusTrap();
  /** Modal behaviours (focus trap, Escape, scroll lock) are live. */
  private modalActive = false;
  private compactMq: MediaQueryList | null = null;
  private hubCompactMq: MediaQueryList | null = null;
  private readonly portal = new LayerPortal();
  /** In-flight enter — shared by show() and 'open' attribute. */
  private enterPromise: Promise<void> | null = null;
  /** Scrim / outside pointer — closes basic dialog (panel is the “inside”). */
  private _outsideDismiss: OutsideDismissController | null = null;
  /** Invoker Commands (--show / --hide / --toggle) disposer. */
  private _invokerDispose: (() => void) | null = null;
  /** Optional origin for open morph (gear / FAB / etc.). */
  private morphOriginEl: HTMLElement | null = null;
  private morphFromRect: DOMRect | null = null;

  /** Effective fullscreen after adaptive swap. */
  private isFullscreen(): boolean {
    if (this.variant === 'fullscreen') {
      if (!this.adaptive) return true;
      return this.compact;
    }
    if (this.size === 'hub' && this.adaptive) return this.hubCompact;
    return false;
  }

  private onCompactChange = (): void => {
    this.compact = this.compactMq?.matches ?? true;
    this.hubCompact = this.hubCompactMq?.matches ?? true;
    this.syncSlots();
  };

  private elevateLayer(): void {
    this.portal.elevate(this);
  }

  private restoreLayer(): void {
    this.portal.restore(this);
  }

  /**
   * Paint closed state first, then flip '.open' — required after portal /
   * first open so fade / Y-slide actually runs (no sudden pop-in).
   * Basic = scaleY + spatial-fast overshoot (menus); fullscreen = translateY + fade.
   * With an origin rect → FLIP morph from that control into the panel.
   */
  private playEnter(): Promise<void> {
    if (this.visible) return Promise.resolve();
    if (this.enterPromise) return this.enterPromise;
    this.enterPromise = (async () => {
      this.elevateLayer();
      this.visible = false;
      this.morphing = false;
      await this.updateComplete;
      void this.panelEl?.offsetWidth; /* commit closed transform */
      await afterPaint();
      const from = this.morphFromRect;
      this.morphFromRect = null;
      const useMorph =
        !!from &&
        !this.isFullscreen() &&
        allowsExpressiveMotion() &&
        !!this.panelEl &&
        canWebAnimate(this.panelEl);
      if (useMorph) this.morphing = true;
      this.visible = true;
      await this.updateComplete;
      if (useMorph && from) await this.playMorphFromOrigin(from);
      this.morphing = false;
    })().finally(() => {
      this.enterPromise = null;
      this.morphing = false;
    });
    return this.enterPromise;
  }

  /** FLIP: expand panel from origin control bounds into the settled dialog. */
  private async playMorphFromOrigin(from: DOMRect): Promise<void> {
    const panel = this.panelEl;
    if (!panel) return;
    await afterPaint();
    const to = panel.getBoundingClientRect();
    if (to.width < 8 || to.height < 8) return;

    const scaleX = Math.max(0.06, from.width / to.width);
    const scaleY = Math.max(0.06, from.height / to.height);
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const { duration, easing } = spatialFastTiming(panel);

    panel.style.animation = 'none';
    try {
      await panel
        .animate(
          [
            {
              opacity: 0.55,
              transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`,
              borderRadius: '50%',
            },
            {
              opacity: 1,
              transform: 'translate(-50%, -50%) scale(1, 1)',
              borderRadius: '1.75rem',
            },
          ],
          { duration: Math.max(duration, 280), easing, fill: 'both' },
        )
        .finished;
    } catch {
      /* cancelled */
    } finally {
      panel.style.removeProperty('animation');
      panel.style.removeProperty('transform');
      panel.style.removeProperty('opacity');
      panel.style.removeProperty('border-radius');
    }
  }

  /** Dialogs always act as modal overlays for floating chrome. */
  get modal(): boolean {
    return true;
  }

  /** Used by sheet-chrome-shift. */
  isSheetVisible(): boolean {
    return this.visible || this.open;
  }

  /** Dialog panel bounds — FAB perimeter conceal. */
  getOverlayZone(): DOMRectReadOnly | null {
    const el = this.panelEl;
    if (!el || !(this.visible || this.open)) return null;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1 ? r : null;
  }

  /** Centered basic panel estimate while opening (not full viewport). */
  getOpeningOverlayZone(): DOMRectReadOnly | null {
    if (typeof window === 'undefined') return null;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    if (this.isFullscreen()) {
      return new DOMRect(0, 0, w, h);
    }
    const inset = 3 * 16;
    let pw: number;
    let ph: number;
    if (this.size === 'hub') {
      pw = Math.min(76 * 16, w - inset);
      ph = Math.min(h * 0.88, h - inset);
    } else if (this.size === 'large') {
      pw = Math.min(52.5 * 16, w - inset); /* ~840dp */
      ph = Math.min(h * 0.85, 48 * 16);
    } else {
      pw = Math.min(35 * 16, w - inset); /* max 560 · 24dp*2 */
      ph = Math.min(h * 0.8, 40 * 16);
    }
    return new DOMRect((w - pw) / 2, (h - ph) / 2, pw, ph);
  }

  /**
   * Open the dialog. Pass an origin control to FLIP-morph the panel from that
   * element's bounds (e.g. settings gear → hub). Ignored when reduced-motion
   * or when the resolved layout is fullscreen.
   */
  async show(origin?: HTMLElement | null): Promise<boolean> {
    /* Scrim already up — do not open another dialog beside it (nested from inside OK). */
    if (overlayStack.wouldOpenBeside(this, document.activeElement as HTMLElement | null)) {
      return false;
    }
    this.morphOriginEl = origin ?? null;
    this.morphFromRect = origin?.getBoundingClientRect?.() ?? null;
    const ok = await runOpenClose(
      this,
      'open',
      async () => {
        this.syncSlots();
        this.open = true;
        /* Kick FAB/STT hide before enter — fades during elevate/paint (no await). */
        markSheetChromeOpening(this);
        await this.playEnter();
        requestAnimationFrame(() => this.syncScrollEdges());
        this.activateModal();
        /* Surface open — same light tick as sheet / FAB menus */
        haptic.light();
      },
      { source: 'api' },
    );
    if (ok) {
      requestAnimationFrame(() => recomputeSheetChromeShift());
    } else {
      clearSheetChromeOpening(this);
      recomputeSheetChromeShift();
    }
    return ok;
  }

  async hide(source: 'user' | 'api' | 'escape' | 'backdrop' = 'api'): Promise<boolean> {
    clearSheetChromeOpening(this);
    const ok = await runOpenClose(
      this,
      'close',
      async () => {
        this.visible = false;
        this.open = false;
        this.deactivateModal(true);
        haptic.light();
        /* Host is 'display:contents' — spring runs on '.panel', not the host. */
        if (this.panelEl) await waitForMotion(this.panelEl, 500);
      },
      { source },
    );
    if (ok) this.restoreLayer();
    recomputeSheetChromeShift();
    return ok;
  }

  /**
   * Focus moves into the panel (first tabbable, else the panel), Tab cycles
   * inside it — slotted controls included — and only the top-most modal
   * reacts to Escape. Shared by 'show()' and the 'open' attribute path.
   */
  private activateModal(): void {
    if (this.modalActive || !this.panelEl) return;
    this.modalActive = true;
    this.trap.activate(this.panelEl);
    overlayStack.push(this, () => void this.hide('escape'));
    this.bindOutsideDismiss();
  }

  /** @param restore — return focus to the element focused before opening. */
  private deactivateModal(restore: boolean): void {
    this.unbindOutsideDismiss();
    overlayStack.remove(this);
    if (!this.modalActive) return;
    this.modalActive = false;
    this.trap.deactivate({ restore });
  }

  /** Close on pointer outside the panel (scrim / page under fullscreen chrome). */
  private bindOutsideDismiss(): void {
    this.unbindOutsideDismiss();
    if (!this.panelEl || this.isFullscreen()) return;
    queueMicrotask(() => {
      if (!this.panelEl || !this.modalActive) return;
      this._outsideDismiss = attachOutsideDismiss(this.panelEl, {
        isActive: () => this.visible && this.open && !this.isFullscreen(),
        onDismiss: (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
          void this.hide('backdrop');
        },
      });
    });
  }

  private unbindOutsideDismiss(): void {
    this._outsideDismiss?.detach();
    this._outsideDismiss = null;
  }

  /** Scrim click — same source as outside-dismiss ('backdrop'). */
  private onBackdropPointer = (e: Event): void => {
    e.preventDefault();
    e.stopPropagation();
    void this.hide('backdrop');
  };

  private syncSlots = (): void => {
    this.hasIcon = hasNamedSlot(this, 'icon');
    this.hasHeaderActions = hasNamedSlot(this, 'header-actions');
    const chrome = deriveDialogFooterChrome({
      fullscreen: this.isFullscreen(),
      closeAction: this.closeAction,
      hasHeaderActions: this.hasHeaderActions,
      hasActionsSlot: hasNamedSlot(this, 'actions'),
    });
    this.hasFooterActions = chrome.hasFooterActions;
  };

  private syncScrollEdges = (): void => {
    const el = this.bodyEl;
    if (!el) {
      this.headerElevated = false;
      this.footerElevated = false;
      return;
    }
    const { scrollTop, scrollHeight, clientHeight } = el;
    const max = scrollHeight - clientHeight;
    this.headerElevated = scrollTop > 1;
    this.footerElevated = max > 1 && scrollTop < max - 1;
  };

  private onBodyScroll = (): void => {
    this.syncScrollEdges();
  };

  private renderHeaderActions() {
    return html`
      <div
        class=${classMap({ 'header-actions': true, has: this.hasHeaderActions })}
        part="header-actions"
      >
        <slot name="header-actions" @slotchange=${this.syncSlots}></slot>
      </div>
    `;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    registerSheetChromeHost(this);
    this._invokerDispose?.();
    this._invokerDispose = attachOverlayInvokerCommands(this);
    if (typeof matchMedia === 'function') {
      this.compactMq = matchMedia(COMPACT_MQ);
      this.hubCompactMq = matchMedia(HUB_COMPACT_MQ);
      this.compact = this.compactMq.matches;
      this.hubCompact = this.hubCompactMq.matches;
      this.compactMq.addEventListener('change', this.onCompactChange);
      this.hubCompactMq.addEventListener('change', this.onCompactChange);
    }
  }

  override firstUpdated(): void {
    this.syncSlots();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    /* Attribute 'open' without show() — enter path only (no 2nd open-start) */
    if (changed.has('open')) {
      if (this.open && !this.visible) {
        markSheetChromeOpening(this);
        void this.playEnter().then(() => {
          if (this.open && this.isConnected) this.activateModal();
          requestAnimationFrame(() => recomputeSheetChromeShift());
        });
      } else if (!this.open && !this.visible) {
        this.deactivateModal(true);
        clearSheetChromeOpening(this);
        this.restoreLayer();
        recomputeSheetChromeShift();
      }
    }
    if (changed.has('visible') && this.visible) {
      requestAnimationFrame(() => recomputeSheetChromeShift());
    }
    if (
      changed.has('variant') ||
      changed.has('size') ||
      changed.has('closeAction') ||
      changed.has('adaptive') ||
      changed.has('compact') ||
      changed.has('hubCompact')
    ) {
      /* Defer past this update cycle — avoid Lit change-in-update */
      queueMicrotask(() => this.syncSlots());
    }
  }

  override disconnectedCallback(): void {
    /* Reparenting to body (portal) is not a teardown — keep the modal state. */
    if (!this.portal.isElevating) this.deactivateModal(true);
    this.compactMq?.removeEventListener('change', this.onCompactChange);
    this.hubCompactMq?.removeEventListener('change', this.onCompactChange);
    this.compactMq = null;
    this.hubCompactMq = null;
    /* Reparent to body fires disconnect — keep home markers for restore */
    if (!this.portal.isElevating) {
      unregisterSheetChromeHost(this);
      this.portal.clearHome();
      this._invokerDispose?.();
      this._invokerDispose = null;
    }
    super.disconnectedCallback();
  }

  override render() {
    const fullscreen = this.isFullscreen();
    const role = fullscreen ? 'dialog' : 'alertdialog';
    const { headerInFooter, showDefaultClose } = deriveDialogFooterChrome({
      fullscreen,
      closeAction: this.closeAction,
      hasHeaderActions: this.hasHeaderActions,
      hasActionsSlot: hasNamedSlot(this, 'actions'),
    });

    return html`
      <div
        class=${classMap({ backdrop: true, open: this.visible })}
        part="backdrop"
        @pointerdown=${this.onBackdropPointer}
      ></div>
      <div
        class=${classMap({
      panel: true,
      open: this.visible,
      basic: !fullscreen,
      fullscreen,
      morphing: this.morphing,
      'size-standard': !fullscreen && this.size === 'standard',
      'size-large': !fullscreen && this.size === 'large',
      'size-hub': !fullscreen && this.size === 'hub',
      'has-icon': this.hasIcon && !fullscreen,
    })}
        part="container"
        role=${role}
        aria-modal="true"
        aria-labelledby="headline"
        ?inert=${!this.visible}
      >
        <header class="header" part="header">
          <button
            type="button"
            class="close k3-state-layer"
            part="close"
            aria-label=${i18n.t('dialog.close')}
            @click=${() => this.hide('user')}
          >
            <span
              class="close-glyph notranslate"
              translate="no"
              lang="zxx"
              data-k3-icon="close"
              aria-hidden="true"
            ></span>
          </button>
          <div class="header-main">
            <span class="icon" part="icon"><slot name="icon" @slotchange=${this.syncSlots}></slot></span>
            <div class="titles">
              <div class="headline" id="headline" part="headline">
                <slot name="headline"></slot>
              </div>
            </div>
          </div>
          ${fullscreen ? this.renderHeaderActions() : nothing}
        </header>

        <div
          class=${classMap({ divider: true, on: this.headerElevated })}
          part="header-divider"
          aria-hidden="true"
        ></div>

        <div class="body k3-scroll" part="content" @scroll=${this.onBodyScroll}>
          <div class="body-inner">
            <slot @slotchange=${this.syncSlots}></slot>
            <slot name="content" @slotchange=${this.syncSlots}></slot>
          </div>
        </div>

        <div
          class=${classMap({ divider: true, on: this.footerElevated && this.hasFooterActions })}
          part="footer-divider"
          aria-hidden="true"
        ></div>

        <footer
          class=${classMap({ footer: true, has: this.hasFooterActions })}
          part="footer"
        >
          ${headerInFooter ? this.renderHeaderActions() : nothing}
          <slot name="actions" @slotchange=${this.syncSlots}></slot>
          ${showDefaultClose
        ? html`<k3-button variant="text" @k3-click=${() => this.hide('user')}
                >${i18n.t('dialog.close')}</k3-button
              >`
        : nothing}
        </footer>
      </div>
    `;
  }
}
export default K3Dialog;

if (!customElements.get('k3-dialog')) {
  customElements.define('k3-dialog', K3Dialog);
}
