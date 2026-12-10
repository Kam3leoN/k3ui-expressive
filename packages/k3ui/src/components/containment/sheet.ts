import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  runOpenClose,
  afterPaint,
  haptic,
  edgeScrollbarStyles,
  isRtl as readRtl,
  waitForMotion,
  prefersReducedMotion,
  FocusTrap,
  attachOverlayInvokerCommands,
} from '../../core/index.js';
import {
  attachDrag,
  setAxisTranslate,
  animateAxisTranslate,
  clearAxisTranslate,
  shouldDismissDrag,
  resolveSheetAnchorSnap,
  resolveDismissThresholdPx,
  M3_DISMISS_POSITION_DP,
  M3_DISMISS_VELOCITY,
  type DragController,
  type DragDetail,
  type SheetDragAnchor,
} from '../../core/drag.js';
import { overlayStack } from '../../core/overlay-stack.js';
import { FluidEdgeCurve, isFluidMotionActive } from '../../motion/index.js';
import { i18n } from '../../i18n/index.js';
import { hostReset } from '../_shared.js';
import {
  registerSheetChromeHost,
  unregisterSheetChromeHost,
  recomputeSheetChromeShift,
  markSheetChromeOpening,
  clearSheetChromeOpening,
} from './sheet-chrome-shift.js';
import { sheetStyles } from './sheet.styles.js';

export type SheetPlacement = 'bottom' | 'side';
export type SheetSide = 'start' | 'end';
/**
 * Bottom sheet horizontal layout ([M3 specs](https://m3.material.io/components/bottom-sheets/specs)):
 * - 'standard' — full width up to **640dp**, then centered (56dp side margins grow)
 * - 'full' — always edge-to-edge (opt-in; not the M3 default)
 */
export type SheetWidth = 'standard' | 'full';
/** Bottom sheet height anchors (Compose / m3epg `value`). Side uses hidden ↔ expanded only. */
export type SheetValue = 'hidden' | 'partially-expanded' | 'expanded';

/**
 * M3 Sheet — bottom (modal, multi-height) · side (standard / modal / detached).
 * Drag via shared 'attachDrag' + haptic pulses on mobile.
 *
 * Bottom: 28dp top corners · drag handle · `value` hidden / partially-expanded /
 * expanded · 'width=standard' max 640dp · 'width=full' edge-to-edge.
 *
 * Open sheets elevate to 'document.body' so they stack above chrome
 * (nav-rail, app bar, …). Opt out with 'rail-attached' when the sheet
 * is a nav-rail extension (stays in place / under the rail).
 *
 * Header: title at **start**, close icon at **end** (flips with LTR/RTL).
 *
 * ```html
 * <k3-sheet placement="bottom" width="standard">
 *   <span slot="headline">Title</span>
 *   Content
 * </k3-sheet>
 * ```
 */
export class K3Sheet extends K3Element {
  static override styles: CSSResultGroup = [
    hostReset,
    edgeScrollbarStyles,
    sheetStyles,
  ];

  @property({ reflect: true }) placement: SheetPlacement = 'bottom';
  /** Side sheet edge (when placement=side) */
  @property({ reflect: true }) side: SheetSide = 'end';
  /**
   * Bottom sheet width — 'standard' = M3 max 640dp centered;
   * 'full' = always edge-to-edge. Ignored for side sheets.
   */
  @property({ reflect: true }) width: SheetWidth = 'standard';
  /** Modal shows scrim; standard side sheet can omit (still modal if true) */
  @property({ type: Boolean, reflect: true }) modal = true;
  /**
   * Modal only — 16dp inset from the docked edge(s) with all corners rounded
   * (m3epg detached side sheet / M3 floating bottom sheet).
   */
  @property({ type: Boolean, reflect: true }) detached = false;
  /** Trailing close icon (opposite the title — LTR end / RTL end). Default on. */
  @property({ type: Boolean, attribute: 'close-action' }) closeAction = true;
  /**
   * Height / visibility state. `open` mirrors `value !== 'hidden'`.
   * Bottom: hidden · partially-expanded · expanded. Side: hidden · expanded.
   */
  @property({ reflect: true }) value: SheetValue = 'hidden';
  /** Synced from `value` — prefer setting `value` or calling show()/hide(). */
  @property({ type: Boolean, reflect: true }) open = false;
  /**
   * Partial height in CSS px (dp). `0` = min(content, 50% viewport). Bottom only.
   */
  @property({ type: Number, attribute: 'peek-height' }) peekHeight = 0;
  /** Open directly to expanded (skip the half / peek stop). Bottom only. */
  @property({ type: Boolean, attribute: 'skip-partially-expanded', reflect: true })
  skipPartiallyExpanded = false;
  /** Keep at least partially expanded — no hidden anchor. Bottom only. */
  @property({ type: Boolean, attribute: 'skip-hidden-state', reflect: true })
  skipHiddenState = false;
  /**
   * Sheet is a nav-rail extension — stay in-tree (do not portal to body).
   * Playground shell sheet uses this so the rail stays on top of the sheet.
   */
  @property({ type: Boolean, reflect: true, attribute: 'rail-attached' })
  railAttached = false;
  /** Enable drag (bottom: between anchors · side: dismiss). Default on. */
  @property({ type: Boolean, reflect: true }) draggable = true;
  /**
   * Positional dismiss / next-anchor threshold in CSS px (M3 SheetDefaults = 56dp).
   * Values ≤ 1 are treated as a fraction of sheet size (legacy).
   */
  @property({ type: Number, attribute: 'dismiss-threshold' })
  dismissThreshold = M3_DISMISS_POSITION_DP;
  /** Fling velocity (px/ms) to next anchor — M3 = 125dp/s ≈ 0.125 */
  @property({ type: Number, attribute: 'dismiss-velocity' })
  dismissVelocity = M3_DISMISS_VELOCITY;

  @state() private visible = false;
  @state() private dragging = false;
  /** True while animating snap-back / slide-off after pointer up. */
  @state() private settling = false;

  @query('.sheet', true) private sheetEl!: HTMLElement;
  @query('.handle', true) private handleEl!: HTMLElement;
  @query('.header', true) private headerEl!: HTMLElement;
  @query('.backdrop', true) private backdropEl!: HTMLElement | null;
  @query('.content', true) private contentEl!: HTMLElement;

  private drag: DragController | null = null;
  private crossedThreshold = false;
  private dragOffset = 0;
  /** Absolute Y offset from expanded rest while bottom multi-height is active. */
  private anchorOffset = 0;
  private dragStartOffset = 0;
  /** True once the pointer passed the drag threshold — suppresses handle activate. */
  private handleGestureDragged = false;
  /** Pointer-down started on the drag handle (click-toggle if no drag). */
  private handlePointerOnHandle = false;
  /** Set when pointerup already toggled — swallow the trailing click. */
  private handleTapHandled = false;
  /** Light-DOM home when elevated to 'document.body'. */
  private homeParent: Node | null = null;
  private homeNext: ChildNode | null = null;
  /** True while reparenting to body — skip home clear in disconnectedCallback. */
  private elevating = false;
  /** In-flight enter — shared by show() and 'open' attribute. */
  private enterPromise: Promise<void> | null = null;
  /** Guard against open ↔ value feedback loops while assigning props. */
  private syncingOpenValue = false;
  /**
   * True while show/hide/setValue drives the panel — blocks `updated()` from
   * starting a second open/close (the bottom-sheet glitch).
   */
  private lifecycleBusy = false;
  /** Bumped to cancel an in-flight enter when a close starts (and vice versa). */
  private lifeToken = 0;
  /** Ignore focus→expand right after open (focus trap must not bump height). */
  private suppressFocusExpandUntil = 0;
  private readonly trap = new FocusTrap();
  /** Modal behaviours (focus trap, Escape stack, scroll lock) are live. */
  private modalActive = false;
  private _invokerDispose: (() => void) | null = null;
  /** Fluid: free-edge curve during slide enter/exit (nav-rail recipe). */
  private curve: FluidEdgeCurve | null = null;

  private curveEdge(): 'block-start' | 'inline-end' | 'inline-start' {
    if (this.placement === 'bottom') return 'block-start';
    /* Side: free edge faces the page (opposite the docked screen edge). */
    return this.side === 'start' ? 'inline-end' : 'inline-start';
  }

  private startCurve(ms = 600): void {
    if (!isFluidMotionActive()) return;
    this.stopCurve();
    this.curve = new FluidEdgeCurve(this, () => this.sheetEl ?? null, {
      measure: 'rect',
      edge: this.curveEdge(),
    });
    this.curve.start(ms);
  }

  private stopCurve(): void {
    this.curve?.stop();
    this.curve = null;
  }

  /**
   * Modal sheet: focus enters the panel, Tab cycles inside it (slotted
   * controls included) and only the top-most modal answers Escape.
   * Standard (non-modal) sheets keep page focus untouched.
   */
  private activateModal(): void {
    if (this.modalActive || !this.modal || !this.sheetEl) return;
    this.modalActive = true;
    this.trap.activate(this.sheetEl);
    overlayStack.push(this, () => void this.onEscapeRequest());
  }

  private deactivateModal(restore: boolean): void {
    overlayStack.remove(this);
    if (!this.modalActive) return;
    this.modalActive = false;
    this.trap.deactivate({ restore });
  }

  /**
   * Escape ancestor stacking contexts (e.g. scrollport z-index:0) so the
   * sheet paints above nav-rail / app bar. Skipped when 'rail-attached'.
   */
  private elevateLayer(): void {
    if (this.railAttached) return;
    if (this.parentNode === document.body) return;
    this.homeParent = this.parentNode;
    this.homeNext = this.nextSibling;
    this.elevating = true;
    try {
      document.body.appendChild(this);
    } finally {
      this.elevating = false;
    }
  }

  private restoreLayer(): void {
    if (!this.homeParent) return;
    this.homeParent.insertBefore(this, this.homeNext);
    this.homeParent = null;
    this.homeNext = null;
  }

  private defaultOpenValue(): SheetValue {
    if (this.placement !== 'bottom' || this.skipPartiallyExpanded) return 'expanded';
    return 'partially-expanded';
  }

  /** Effective open anchor — never `hidden` (falls back to default). */
  private currentOpenValue(): SheetValue {
    return this.value === 'hidden' ? this.defaultOpenValue() : this.value;
  }

  /** Apply `--k3-sheet-y` for the current bottom open value (no-op for side). */
  private syncBottomRestAnchor(): void {
    if (!this.usesBottomAnchors()) {
      this.clearRestAnchor();
      return;
    }
    this.applyRestAnchor(this.offsetForValue(this.currentOpenValue()));
  }

  private normalizeValue(next: SheetValue): SheetValue {
    if (this.placement !== 'bottom') {
      return next === 'hidden' ? 'hidden' : 'expanded';
    }
    if (next === 'partially-expanded' && this.skipPartiallyExpanded) return 'expanded';
    if (next === 'hidden' && this.skipHiddenState) return 'partially-expanded';
    return next;
  }

  /**
   * Request a value change — emits cancelable `k3-value-change`, then syncs `open`
   * and runs enter/exit when crossing hidden.
   */
  async setValue(
    next: SheetValue,
    source: 'user' | 'api' | 'backdrop' | 'escape' | 'drag' | 'focus' = 'api',
  ): Promise<boolean> {
    const target = this.normalizeValue(next);
    if (target === this.value) {
      /* Repair desync (value already set, panel not matching). */
      if (this.lifecycleBusy) return true;
      if (target === 'hidden' && this.visible) {
        this.lifecycleBusy = true;
        try {
          return await this.hideInternal(source);
        } finally {
          this.lifecycleBusy = false;
        }
      }
      if (target !== 'hidden' && !this.visible) {
        this.lifecycleBusy = true;
        try {
          return await this.showInternal(source);
        } finally {
          this.lifecycleBusy = false;
        }
      }
      if (target !== 'hidden' && this.visible) {
        await this.settleToValue(target, false);
      }
      return true;
    }
    const allowed = this.emit('k3-value-change', { value: target, source }, true);
    if (!allowed) return false;

    const wasHidden = this.value === 'hidden';
    const willHide = target === 'hidden';

    this.lifecycleBusy = true;
    this.syncingOpenValue = true;
    this.value = target;
    this.open = target !== 'hidden';
    this.syncingOpenValue = false;

    try {
      if (willHide) {
        return await this.hideInternal(source);
      }
      if (wasHidden) {
        return await this.showInternal(source);
      }
      await this.settleToValue(target, !prefersReducedMotion());
      return true;
    } finally {
      this.lifecycleBusy = false;
    }
  }

  /** Mirror :root reduce-motion onto the host (shadow CSS cannot see :root attrs). */
  private syncReduceMotionAttr(): void {
    this.toggleAttribute('data-k3-reduce-motion', prefersReducedMotion());
  }

  /**
   * Paint closed transform first, then flip '.open' — required after portal /
   * first open so the slide actually runs (no sudden pop-in).
   * Bottom multi-height: pre-set `--k3-sheet-y` so enter lands at partial/peek.
   * Reduced motion: skip the closed→open dance — instant appear at rest.
   */
  private playEnter(token: number): Promise<void> {
    if (this.visible) return Promise.resolve();
    if (this.enterPromise) return this.enterPromise;
    this.enterPromise = (async () => {
      this.syncReduceMotionAttr();
      this.elevateLayer();
      this.syncBottomRestAnchor();
      if (prefersReducedMotion()) {
        this.clearInlineDragTransform();
        this.visible = true;
        await this.updateComplete;
        return;
      }
      this.visible = false;
      this.clearInlineDragTransform();
      await this.updateComplete;
      if (token !== this.lifeToken) return;
      /* Re-apply anchor after closed paint (cleared above with inline reset) */
      this.syncBottomRestAnchor();
      void this.sheetEl?.offsetWidth; /* commit closed transform + anchor */
      await afterPaint();
      if (token !== this.lifeToken) return;
      this.visible = true;
      await this.updateComplete;
      if (token !== this.lifeToken) {
        this.visible = false;
        return;
      }
      /* Curve with the slide — must start the same frame .open paints */
      this.startCurve(620);
    })().finally(() => {
      this.enterPromise = null;
    });
    return this.enterPromise;
  }

  /** Used by sheet-chrome-shift (visible surface, not just 'open' attr). */
  isSheetVisible(): boolean {
    return this.visible;
  }

  /** Sheet panel bounds — FAB perimeter conceal (not the scrim). */
  getOverlayZone(): DOMRectReadOnly | null {
    const el = this.sheetEl;
    if (!el || !this.visible) return null;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1 ? r : null;
  }

  /**
   * Placement trajectory before the panel paints — side/end strip or bottom
   * band only (never the full viewport, so nav-rail FABs stay put).
   */
  getOpeningOverlayZone(): DOMRectReadOnly | null {
    if (typeof window === 'undefined') return null;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    if (this.placement === 'bottom') {
      const band = Math.min(h, Math.max(h * 0.55, 20 * 16));
      return new DOMRect(0, h - band, w, band);
    }
    /* Side — match default '.sheet.side' width (min(22rem, 100vw)). */
    const strip = Math.min(22 * 16, w);
    const fromInlineEnd = this.side === 'end' !== this.isRtl();
    return fromInlineEnd
      ? new DOMRect(w - strip, 0, strip, h)
      : new DOMRect(0, 0, strip, h);
  }

  private async showInternal(
    source: 'user' | 'api' | 'backdrop' | 'escape' | 'drag' | 'focus',
  ): Promise<boolean> {
    const token = ++this.lifeToken;
    const ok = await runOpenClose(
      this,
      'open',
      async () => {
        if (token !== this.lifeToken) return;
        this.syncingOpenValue = true;
        if (this.value === 'hidden') this.value = this.defaultOpenValue();
        this.open = true;
        this.syncingOpenValue = false;
        /* Kick FAB/STT hide before enter — fades during elevate/paint (no await). */
        markSheetChromeOpening(this);
        await this.playEnter(token);
        if (token !== this.lifeToken) return;
        if (this.sheetEl) {
          await waitForMotion(this.sheetEl, 620);
        }
        if (token !== this.lifeToken) return;
        this.stopCurve();
        this.activateModal();
        /* Rest anchor already applied in playEnter — keep it, no post-drop. */
        this.syncBottomRestAnchor();
        /* Focus trap may land on clipped controls — don't auto-expand yet. */
        this.suppressFocusExpandUntil =
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 750;
      },
      { source },
    );
    if (token !== this.lifeToken) {
      clearSheetChromeOpening(this);
      return false;
    }
    if (ok) {
      requestAnimationFrame(() => recomputeSheetChromeShift());
    } else {
      clearSheetChromeOpening(this);
      recomputeSheetChromeShift();
    }
    return ok;
  }

  private async hideInternal(
    source: 'user' | 'api' | 'backdrop' | 'escape' | 'drag' | 'focus',
  ): Promise<boolean> {
    /* Invalidates any in-flight enter */
    const token = ++this.lifeToken;
    this.enterPromise = null;
    clearSheetChromeOpening(this);
    this.syncReduceMotionAttr();
    const reduced = prefersReducedMotion();
    const ok = await runOpenClose(
      this,
      'close',
      async () => {
        if (token !== this.lifeToken) return;
        this.dragging = false;
        this.settling = false;
        this.deactivateModal(true);
        if (source === 'drag') haptic.light();
        this.syncingOpenValue = true;
        this.value = 'hidden';
        this.open = false;
        this.syncingOpenValue = false;
        if (source === 'drag' || reduced) {
          /* Drag: already off-screen. Reduced: instant hide — no exit slide. */
          this.visible = false;
          await this.updateComplete;
          this.teardownPanelMotion();
          return;
        }
        /*
         * Slide off: rest CSS (--k3-sheet-y / edge) → off-screen translate.
         * Clear leftover inline drag so one CSS transition owns exit.
         */
        this.clearInlineDragTransform();
        this.visible = false;
        await this.updateComplete;
        if (token !== this.lifeToken) return;
        if (this.sheetEl) {
          if (isFluidMotionActive()) this.startCurve(620);
          await waitForMotion(this.sheetEl, 620);
        }
        if (token !== this.lifeToken) return;
        this.teardownPanelMotion();
      },
      { source },
    );
    if (token !== this.lifeToken) return false;
    if (ok) this.restoreLayer();
    recomputeSheetChromeShift();
    return ok;
  }

  async show(): Promise<boolean> {
    if (this.value !== 'hidden' && this.visible && !this.lifecycleBusy) return true;
    return this.setValue(this.defaultOpenValue(), 'api');
  }

  async hide(
    source: 'user' | 'api' | 'backdrop' | 'escape' | 'drag' = 'api',
  ): Promise<boolean> {
    return this.setValue('hidden', source);
  }

  /** Escape: expanded → partial → hidden (m3epg). */
  private async onEscapeRequest(): Promise<void> {
    if (this.placement === 'bottom' && this.value === 'expanded' && !this.skipPartiallyExpanded) {
      await this.setValue('partially-expanded', 'escape');
      return;
    }
    await this.hide('escape');
  }

  /** Standard (non-modal) sheets — modal ones go through the overlay stack. */
  private onKey = (e: KeyboardEvent): void => {
    if (!this.visible || this.modalActive || e.defaultPrevented) return;
    if (e.key === 'Escape') void this.onEscapeRequest();
  };

  /** Focus under a partial sheet expands it (WCAG 2.4.11 / m3epg D21). */
  private onFocusIn = (e: FocusEvent): void => {
    if (this.placement !== 'bottom' || this.value !== 'partially-expanded') return;
    if (!this.visible || this.settling || this.dragging || this.lifecycleBusy) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now < this.suppressFocusExpandUntil) return;
    const t = e.target;
    if (!(t instanceof Element) || !this.sheetEl?.contains(t)) return;
    if (this.handleEl?.contains(t) || this.headerEl?.contains(t)) return;
    const sheetRect = this.sheetEl.getBoundingClientRect();
    const focusRect = t.getBoundingClientRect();
    const visibleH = Math.max(0, sheetRect.height - this.anchorOffset);
    if (focusRect.top >= sheetRect.top + visibleH - 1) {
      void this.setValue('expanded', 'focus');
    }
  };

  private isRtl(): boolean {
    return readRtl(this);
  }

  /** Dismiss direction in CSS pixels (positive = away from rest) */
  private dismissSign(): number {
    if (this.placement === 'bottom') return 1; // down
    const rtl = this.isRtl();
    if (this.side === 'end') return rtl ? -1 : 1;
    return rtl ? 1 : -1;
  }

  private usesBottomAnchors(): boolean {
    return this.placement === 'bottom';
  }

  private measureExpandedHeight(): number {
    const el = this.sheetEl;
    if (!el) return 0;
    const prev = el.style.transform;
    el.style.transform = 'none';
    const h = el.offsetHeight;
    el.style.transform = prev;
    return Math.max(1, h);
  }

  private measurePartialHeight(expandedH: number): number {
    if (this.peekHeight > 0) return Math.min(expandedH, this.peekHeight);
    const half = typeof window !== 'undefined' ? window.innerHeight * 0.5 : expandedH;
    return Math.min(expandedH, Math.max(1, half));
  }

  private bottomAnchors(): SheetDragAnchor<SheetValue>[] {
    const expandedH = this.measureExpandedHeight();
    const partialH = this.measurePartialHeight(expandedH);
    const partialOffset = Math.max(0, expandedH - partialH);
    const anchors: SheetDragAnchor<SheetValue>[] = [{ value: 'expanded', offset: 0 }];
    if (!this.skipPartiallyExpanded && partialOffset > 1) {
      anchors.push({ value: 'partially-expanded', offset: partialOffset });
    }
    if (!this.skipHiddenState) {
      anchors.push({ value: 'hidden', offset: expandedH });
    }
    return anchors;
  }

  private offsetForValue(v: SheetValue): number {
    if (!this.usesBottomAnchors()) return 0;
    const a = this.bottomAnchors().find((x) => x.value === v);
    return a?.offset ?? 0;
  }

  /** Drop inline backdrop opacity/transition so CSS `.backdrop.open` owns fade. */
  private clearBackdropInline(): void {
    if (!this.backdropEl) return;
    this.backdropEl.style.opacity = '';
    this.backdropEl.style.removeProperty('transition');
  }

  /** Stop fluid curve + reset rest/inline transforms after close. */
  private teardownPanelMotion(): void {
    this.stopCurve();
    this.clearRestAnchor();
    this.clearInlineDragTransform();
  }

  /** Resting multi-height offset via CSS var (immediate; may clear inline). */
  private applyRestAnchor(offset: number): void {
    this.anchorOffset = offset;
    this.dragOffset = offset;
    if (!this.sheetEl) return;
    this.sheetEl.style.setProperty('--k3-sheet-y', `${offset}px`);
    this.clearInlineDragTransform();
    if (this.visible) this.clearBackdropInline();
  }

  /**
   * Hand off inline settle translate → CSS `--k3-sheet-y` without a jump.
   * Dropping inline while `.settling` (no CSS transform) used to flash expanded
   * then snap to the rest offset — looked like a second animation.
   */
  private async commitRestAnchor(offset: number): Promise<void> {
    this.anchorOffset = offset;
    this.dragOffset = offset;
    if (!this.sheetEl) {
      this.settling = false;
      return;
    }
    this.sheetEl.style.setProperty('--k3-sheet-y', `${offset}px`);
    this.settling = false;
    this.dragging = false;
    await this.updateComplete;
    /* CSS now owns translateY(var(--k3-sheet-y)) at the same visual offset */
    this.clearInlineDragTransform();
    if (this.visible) this.clearBackdropInline();
  }

  private clearRestAnchor(): void {
    this.anchorOffset = 0;
    this.dragOffset = 0;
    this.sheetEl?.style.setProperty('--k3-sheet-y', '0px');
  }

  private clearInlineDragTransform(): void {
    if (this.sheetEl) clearAxisTranslate(this.sheetEl);
    this.crossedThreshold = false;
    this.settling = false;
  }

  private applyAnchorOffset(offset: number): void {
    if (!this.sheetEl) return;
    this.anchorOffset = offset;
    this.dragOffset = offset;
    setAxisTranslate(this.sheetEl, 'y', offset, 1);
    const size = this.measureExpandedHeight();
    this.syncBackdrop(offset, size);
  }

  private async settleToValue(v: SheetValue, animate: boolean): Promise<void> {
    if (!this.usesBottomAnchors() || !this.sheetEl) {
      this.clearInlineDragTransform();
      this.clearRestAnchor();
      return;
    }
    const target = this.offsetForValue(v);
    if (!animate || Math.abs(target - this.anchorOffset) < 1) {
      await this.commitRestAnchor(target);
      return;
    }
    this.dragging = false;
    this.settling = true;
    await this.updateComplete;
    const size = this.measureExpandedHeight();
    if (this.backdropEl) {
      this.backdropEl.style.transition = `opacity var(--k3-sys-motion-duration-effects-fast, 150ms)
        var(--k3-sys-motion-easing-effects, var(--k3-sys-motion-easing-expressive-effects))`;
    }
    this.syncBackdrop(target, size);
    /* Inline translate during settle (CSS rest rule suppressed by .settling) */
    await animateAxisTranslate(this.sheetEl, 'y', target, 'snap', 1);
    await this.commitRestAnchor(target);
  }

  private bindDrag(): void {
    this.drag?.destroy();
    this.drag = null;
    if (!this.draggable || !this.sheetEl) return;

    const isBottom = this.placement === 'bottom';
    const surface = this.sheetEl;
    if (!surface) return;

    this.drag = attachDrag(surface, {
      axis: isBottom ? 'y' : 'x',
      threshold: 6,
      preventScroll: true,
      /* Keep CSS touch-action so content can still scroll */
      touchAction: null,
      disabled: () => (!this.visible && !this.open) || this.settling,
      minY: isBottom
        ? () => -this.anchorOffset
        : undefined,
      maxY: isBottom
        ? () => {
            const expandedH = this.measureExpandedHeight();
            return Math.max(0, expandedH - this.anchorOffset);
          }
        : undefined,
      canStart: (e) => this.canStartDrag(e, isBottom),
      onStart: (d) => {
        this.crossedThreshold = false;
        this.handleGestureDragged = false;
        this.handlePointerOnHandle = this.isEventOnHandle(d.event);
        this.dragStartOffset = this.anchorOffset;
        this.dragOffset = this.anchorOffset;
      },
      onActivate: () => {
        this.handleGestureDragged = true;
        this.handlePointerOnHandle = false;
        this.dragging = true;
        this.applyDragTransform(this.anchorOffset);
        haptic.selection();
        this.emit('k3-drag-start', { placement: this.placement });
      },
      onMove: (d) => this.onDragMove(d, isBottom),
      onEnd: (d) => void this.onDragEnd(d, isBottom),
    });
  }

  private isEventOnHandle(e: Event): boolean {
    if (!this.handleEl) return false;
    const path = e.composedPath();
    return path.includes(this.handleEl);
  }

  private canStartDrag(e: PointerEvent, isBottom: boolean): boolean {
    if (!this.draggable || this.settling) return false;
    if (!(this.visible || this.open)) return false;
    const path = e.composedPath();
    /* Never steal clicks from links / buttons / form controls / disclosures.
     * Drag handle is role=button — allow it explicitly. */
    for (const n of path) {
      if (!(n instanceof Element)) continue;
      if (this.handleEl && (n === this.handleEl || this.handleEl.contains(n))) {
        return true;
      }
      if (
        n.closest(
          'a, button, input, textarea, select, label, summary, details, [href], [role="link"], [role="button"]',
        )
      ) {
        return false;
      }
    }
    if (isBottom) {
      if (this.handleEl && path.includes(this.handleEl)) return true;
      if (this.headerEl && path.includes(this.headerEl)) return true;
      const content = this.contentEl;
      if (content && path.includes(content)) {
        return content.scrollTop <= 0;
      }
      return true;
    }
    /* Side: prefer chrome; allow content only if not mid-scroll */
    if (this.headerEl && path.includes(this.headerEl)) return true;
    const content = this.contentEl;
    if (content && path.includes(content) && content.scrollHeight > content.clientHeight) {
      return false;
    }
    return true;
  }

  private dragAxis(): 'x' | 'y' {
    return this.placement === 'bottom' ? 'y' : 'x';
  }

  private applyDragTransform(offset: number): void {
    if (!this.sheetEl) return;
    this.dragOffset = offset;
    if (this.usesBottomAnchors()) {
      this.anchorOffset = offset;
      setAxisTranslate(this.sheetEl, 'y', offset, 1);
      return;
    }
    setAxisTranslate(this.sheetEl, this.dragAxis(), offset, this.dismissSign());
  }

  private syncBackdrop(offset: number, size: number): void {
    if (!this.backdropEl) return;
    const progress = size > 0 ? Math.min(1, offset / size) : 0;
    this.backdropEl.style.opacity = String(Math.max(0, 1 - progress));
  }

  /** Settle via shared {@link animateAxisTranslate} (snap / dismiss). */
  private async animateDragTo(
    offset: number,
    mode: 'snap' | 'dismiss',
  ): Promise<void> {
    if (!this.sheetEl) return;
    this.dragging = false;
    this.settling = true;
    await this.updateComplete;

    const el = this.sheetEl;
    const size = this.placement === 'bottom' ? el.offsetHeight : el.offsetWidth;
    if (this.backdropEl) {
      this.backdropEl.style.transition = `opacity var(--k3-sys-motion-duration-effects-fast, 150ms)
        var(--k3-sys-motion-easing-effects, var(--k3-sys-motion-easing-expressive-effects))`;
    }
    this.dragOffset = offset;
    this.syncBackdrop(offset, size || 1);
    await animateAxisTranslate(el, this.dragAxis(), offset, mode, this.dismissSign());
  }

  private onDragMove(d: DragDetail, isBottom: boolean): void {
    if (!d.active || !this.sheetEl) return;

    if (isBottom && this.usesBottomAnchors()) {
      const expandedH = this.measureExpandedHeight();
      const offset = Math.min(expandedH, Math.max(0, this.dragStartOffset + d.dy));
      this.applyDragTransform(offset);
      this.syncBackdrop(offset, expandedH);
      const delta = Math.abs(offset - this.dragStartOffset);
      const posPx = resolveDismissThresholdPx(this.dismissThreshold, expandedH);
      if (!this.crossedThreshold && delta >= posPx) {
        this.crossedThreshold = true;
        haptic.medium();
      } else if (this.crossedThreshold && delta < posPx * 0.85) {
        this.crossedThreshold = false;
      }
      this.emit('k3-drag', {
        placement: this.placement,
        offset,
        progress: expandedH > 0 ? Math.min(1, offset / expandedH) : 0,
      });
      return;
    }

    const sign = this.dismissSign();
    const raw = isBottom ? d.dy : d.dx;
    const offset = Math.max(0, raw * sign);
    this.applyDragTransform(offset);

    const size = isBottom ? this.sheetEl.offsetHeight : this.sheetEl.offsetWidth;
    this.syncBackdrop(offset, size);

    const posPx = resolveDismissThresholdPx(this.dismissThreshold, size);
    if (!this.crossedThreshold && offset >= posPx) {
      this.crossedThreshold = true;
      haptic.medium();
    } else if (this.crossedThreshold && offset < posPx * 0.85) {
      this.crossedThreshold = false;
    }

    this.emit('k3-drag', {
      placement: this.placement,
      offset,
      progress: size > 0 ? Math.min(1, offset / size) : 0,
    });
  }

  private async onDragEnd(d: DragDetail, isBottom: boolean): Promise<void> {
    const wasDragging = this.dragging;
    /*
     * m3epg: tap on handle toggles height. Pointer-capture on the sheet often
     * swallows the synthetic click — fire toggle from pointerup instead.
     */
    const handleTap =
      isBottom &&
      this.handlePointerOnHandle &&
      !this.handleGestureDragged &&
      !d.active &&
      !wasDragging;
    this.handlePointerOnHandle = false;

    if (!wasDragging && !d.active) {
      this.dragging = false;
      if (this.usesBottomAnchors() && this.value !== 'hidden') {
        this.applyRestAnchor(this.offsetForValue(this.value));
      } else {
        this.clearDragTransform();
      }
      if (handleTap) {
        this.handleTapHandled = true;
        this.activateHandleToggle();
        queueMicrotask(() => {
          this.handleTapHandled = false;
        });
      }
      return;
    }

    if (isBottom && this.usesBottomAnchors()) {
      const offset = this.dragOffset;
      const velocity = d.velocityY;
      const anchors = this.bottomAnchors();
      const next = resolveSheetAnchorSnap({
        startOffset: this.dragStartOffset,
        offset,
        velocity,
        anchors,
        positionalThreshold: this.dismissThreshold,
        velocityThreshold: this.dismissVelocity,
      });
      this.emit('k3-drag-end', {
        placement: this.placement,
        offset,
        velocity,
        value: next,
        dismiss: next === 'hidden',
      });
      if (next === 'hidden') {
        /*
         * One dismiss fling off-screen, then tear down — never clear inline
         * back to rest + CSS exit (that was the double-animation bug).
         */
        const h = Math.max(
          this.sheetEl?.offsetHeight ?? 0,
          this.measureExpandedHeight(),
          offset,
        );
        await this.animateDragTo(h, 'dismiss');
        await this.setValue('hidden', 'drag');
        haptic.light();
        return;
      }
      /* Keep .settling before dropping .dragging so CSS rest cannot flash */
      this.settling = true;
      this.dragging = false;
      await this.setValue(next, 'drag');
      haptic.light();
      return;
    }

    const offset = this.dragOffset;
    const size = isBottom
      ? (this.sheetEl?.offsetHeight ?? 1)
      : (this.sheetEl?.offsetWidth ?? 1);
    const sign = this.dismissSign();
    const velocity = isBottom ? d.velocityY * sign : d.velocityX * sign;
    const dismiss = shouldDismissDrag({
      offset,
      size,
      velocity,
      positionalThreshold: this.dismissThreshold,
      velocityThreshold: this.dismissVelocity,
    });

    this.emit('k3-drag-end', {
      placement: this.placement,
      offset,
      velocity,
      dismiss,
    });

    if (dismiss) {
      /* M3: continue fling off-screen, then tear down */
      await this.animateDragTo(size, 'dismiss');
      await this.hide('drag');
      return;
    }

    await this.animateDragTo(0, 'snap');
    this.clearDragTransform();
    haptic.light();
  }

  private clearDragTransform(): void {
    this.clearInlineDragTransform();
    this.clearRestAnchor();
    this.clearBackdropInline();
  }

  /**
   * m3epg handle activate (click / Enter / Space):
   * partially-expanded → expanded · expanded → dismiss (hide).
   */
  private activateHandleToggle(): void {
    if (!this.visible || this.settling || this.lifecycleBusy) return;
    if (!this.usesBottomAnchors()) {
      void this.hide('user');
      return;
    }
    if (this.value === 'partially-expanded') {
      void this.setValue('expanded', 'user');
      return;
    }
    if (this.value === 'expanded') {
      void this.hide('user');
    }
  }

  /**
   * Handle activate via click. Pointer-capture often skips click after drag
   * attach — primary path is pointerup in {@link onDragEnd}; this covers
   * keyboard-generated clicks and cases without a drag gesture.
   */
  private onHandleClick(e: Event): void {
    if (this.handleTapHandled || this.handleGestureDragged) {
      this.handleGestureDragged = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    e.preventDefault();
    this.activateHandleToggle();
  }

  private onHandleKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.activateHandleToggle();
      return;
    }
    if (!this.usesBottomAnchors()) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      void this.setValue('expanded', 'user');
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.value === 'expanded' && !this.skipPartiallyExpanded) {
        void this.setValue('partially-expanded', 'user');
      } else {
        void this.hide('user');
      }
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncReduceMotionAttr();
    document.addEventListener('keydown', this.onKey);
    this.addEventListener('focusin', this.onFocusIn);
    registerSheetChromeHost(this);
    this._invokerDispose?.();
    this._invokerDispose = attachOverlayInvokerCommands(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.onKey);
    this.removeEventListener('focusin', this.onFocusIn);
    this.drag?.destroy();
    this.drag = null;
    /* Reparent to body fires disconnect — keep host + home markers */
    if (!this.elevating) {
      this.stopCurve();
      this.deactivateModal(true);
      unregisterSheetChromeHost(this);
      this.homeParent = null;
      this.homeNext = null;
      this._invokerDispose?.();
      this._invokerDispose = null;
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);

    /*
     * External attr/prop only — setValue/show/hide already own the lifecycle.
     * Re-entering show/settle from here caused bottom open→jump / stuck close.
     */
    if (!this.syncingOpenValue && !this.lifecycleBusy) {
      if (changed.has('value')) {
        const v = this.normalizeValue(this.value);
        if (v !== this.value) {
          this.syncingOpenValue = true;
          this.value = v;
          this.syncingOpenValue = false;
        }
        const wantOpen = this.value !== 'hidden';
        if (wantOpen !== this.open) {
          this.syncingOpenValue = true;
          this.open = wantOpen;
          this.syncingOpenValue = false;
        }
        const prev = changed.get('value') as SheetValue | undefined;
        const now = this.value;
        if (prev !== undefined && prev !== now) {
          queueMicrotask(async () => {
            if (this.lifecycleBusy || this.syncingOpenValue) return;
            this.lifecycleBusy = true;
            try {
              if (now === 'hidden') {
                if (this.visible) await this.hideInternal('api');
              } else if (prev === 'hidden' || !this.visible) {
                await this.showInternal('api');
              } else {
                await this.settleToValue(now, true);
              }
            } finally {
              this.lifecycleBusy = false;
            }
          });
        }
      } else if (changed.has('open')) {
        const openNow = this.open;
        queueMicrotask(() => {
          if (this.lifecycleBusy || this.syncingOpenValue) return;
          if (openNow && this.value === 'hidden') {
            void this.setValue(this.defaultOpenValue(), 'api');
          } else if (!openNow && this.value !== 'hidden') {
            void this.setValue('hidden', 'api');
          }
        });
      }
    }

    if (changed.has('visible') && this.visible) {
      requestAnimationFrame(() => recomputeSheetChromeShift());
    }
    if (
      changed.has('draggable') ||
      changed.has('placement') ||
      changed.has('side') ||
      changed.has('open') ||
      changed.has('visible') ||
      changed.has('value') ||
      changed.has('peekHeight') ||
      changed.has('skipPartiallyExpanded') ||
      changed.has('skipHiddenState')
    ) {
      requestAnimationFrame(() => {
        if (!this.lifecycleBusy) this.bindDrag();
        else requestAnimationFrame(() => this.bindDrag());
      });
    }
  }

  override firstUpdated(): void {
    this.bindDrag();
  }

  override render() {
    /* Only 'visible' drives .open — 'open' alone must not skip the enter slide */
    const open = this.visible;
    const isBottom = this.placement === 'bottom';
    return html`
      ${this.modal
        ? html`<div
            class=${classMap({ backdrop: true, open, dragging: this.dragging })}
            part="backdrop"
            @click=${() => {
              if (!this.dragging) void this.hide('backdrop');
            }}
          ></div>`
        : null}
      <div
        class=${classMap({
          sheet: true,
          open,
          dragging: this.dragging,
          settling: this.settling,
          bottom: isBottom,
          side: !isBottom,
          start: !isBottom && this.side === 'start',
          end: !isBottom && this.side === 'end',
          'width-full': isBottom && this.width === 'full',
        })}
        part="container"
        role="dialog"
        aria-modal=${this.modal ? 'true' : 'false'}
        aria-labelledby="headline"
        ?inert=${!this.visible}
        data-draggable=${this.draggable ? 'true' : 'false'}
        data-value=${this.value}
      >
        <span class="edge" aria-hidden="true"></span>
        ${isBottom && this.draggable
          ? html`<button
              type="button"
              class="handle"
              part="handle"
              aria-label=${i18n.t('sheet.dragHandle')}
              aria-keyshortcuts="Enter Space ArrowUp ArrowDown"
              @click=${(e: Event) => this.onHandleClick(e)}
              @keydown=${(e: KeyboardEvent) => this.onHandleKey(e)}
            ></button>`
          : html`<div class="handle" part="handle" aria-hidden="true"></div>`}
        <div class="header" part="header">
          <div class="headline" id="headline" part="headline"><slot name="headline"></slot></div>
          ${this.closeAction
            ? html`<button
                type="button"
                class="close"
                part="close"
                aria-label=${i18n.t('sheet.close')}
                @click=${() => void this.hide('user')}
              >
                <span
                  class="close-glyph notranslate"
                  translate="no"
                  lang="zxx"
                  data-k3-icon="close"
                  aria-hidden="true"
                ></span>
              </button>`
            : null}
        </div>
        <div
          class=${classMap({ content: true, 'k3-scroll': !isBottom })}
          part="content"
        >
          <slot></slot>
        </div>
        <div class="actions ${this.hasSlot('actions') ? 'has' : ''}" part="actions">
          <slot name="actions"></slot>
        </div>
      </div>
    `;
  }
}
export default K3Sheet;

if (!customElements.get('k3-sheet')) {
  customElements.define('k3-sheet', K3Sheet);
}
