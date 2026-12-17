import { html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  afterFrames,
  afterPaint,
  edgeScrollbarStyles,
  overlayStack,
  runOpenClose,
  waitForMotion,
  handleFocusNavKey,
  resolveFocusNavKey,
  haptic,
  TypeaheadBuffer,
  handleTypeaheadKeydown,
  observeResize,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import type { K3MenuItem } from './menu-item.js';
import { clearMenuTreeEdges, markMenuTreeEdges } from './menu-edges.js';
import { menuHasGroupSurfaces, normalizeMenuGaps } from './menu-gaps.js';
import { collectOpenMenuFlyouts, isNodeInMenuSubtree } from './menu-subtree-hit.js';
import {
  clearMenuPanelFit,
  fitMenuPanel,
  layoutBoundingRect,
  sideAnchorRect,
} from './menu-fit.js';
import { menuStyles } from './menu.styles.js';
import {
  createMenuState,
  reduceMenu,
  type MenuEvent,
  type MenuState,
} from './menu.state.js';
import {
  canHoverOpen,
  isSideMenuPosition,
  parseMenuDensity,
  parseMenuOpenOn,
  type MenuColor,
  type MenuDensity,
  type MenuOpenOn,
  type MenuPosition,
  type MenuVariant,
} from './menu.types.js';

export type {
  MenuColor,
  MenuDensity,
  MenuOpenOn,
  MenuPosition,
  MenuVariant,
} from './menu.types.js';

/** Swallow the opening key so it cannot also advance to item 2. */
const NAV_LOCK_MS = 100;
/**
 * Ignore document pointerdown right after open — opening clicks (rail / bar
 * hosts that call show() from click) must not dismiss in the same gesture.
 */
const POINTER_IGNORE_MS = 320;
/** Grace before hover-dismiss — covers the gap between trigger and panel. */
const HOVER_CLOSE_MS = 120;
/** Fit passes after open — gap elev / icons / first paint settle. */
const FIT_PASSES = 3;

/** Options for 'show' / 'hide' — 'fast' trims staging / exit wait. */
export type MenuMotionOptions = {
  /**
   * Skip enter staging (paint closed → open) and exit motion wait.
   * Prefer the default expressive path; use for rapid dest switches only.
   */
  fast?: boolean;
};

/**
 * M3 Menu — vertical Expressive (default) + baseline.
 *
 * ## Separators
 * - '<k3-menu-item divider>' → 1dp hairline (band 8 · baseline band 1px)
 * - '<k3-menu-item divider="gap">' → elevated surfaces (vertical only; not baseline)
 *
 * ## Keyboard
 * - Open: click · ↓ ↑ Enter Space on trigger → focus panel (no item highlight)
 * - Navigate: ↓ ↑ Tab Shift+Tab · Home End (wrap within level)
 * - Typeahead: letter keys jump to matching labels (prefix, ~500 ms buffer)
 * - Submenu: → / Enter opens + focuses first child · ← / Escape steps out
 *
 * ## Modules
 * - 'menu.styles.ts' — chrome / tokens
 * - 'menu-geometry.ts' — layout rects + submenu flyout place
 * - 'menu-fit.ts' — root panel viewport edge flip (LTR/RTL)
 * - 'menu-gaps.ts' — 'divider="gap"' → elev groups
 * - 'menu-edges.ts' — first/last hover radii
 * - 'menu-item.ts' / 'menu-group.ts' — children
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Menu.kt · DropdownMenu.kt,
 *   tokens/MenuTokens.kt · StandardMenuTokens.kt · VibrantMenuTokens.kt ·
 *   SegmentedMenuTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/menus/specs
 * Deviations: APG keyboard + `open-on` hover; Compose-port layers:
 *   `menu.state.ts` · `menu.tokens.ts`.
 */
export class K3Menu extends K3Element {
  static override styles = [hostReset, edgeScrollbarStyles, menuStyles];

  // ── Public API ────────────────────────────────────────────────────────────

  @property({ reflect: true }) variant: MenuVariant = 'vertical';
  @property({ reflect: true }) color: MenuColor = 'standard';
  @property({ reflect: true }) position: MenuPosition = 'bottom-start';
  /**
   * M3 density: '0' (default) · '-1' · '-2' · '-3'.
   * Shortens item height (padding) — label size stays label-large.
   */
  @property({
    reflect: true,
    converter: {
      fromAttribute: parseMenuDensity,
      toAttribute: (v: MenuDensity) => String(v),
    },
  })
  override density: MenuDensity = 0;
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: Boolean, attribute: 'close-on-select' }) closeOnSelect = true;
  /**
   * Stretch the panel to the trigger / positioningAnchor width (select field).
   * Noph-style exposed dropdown: menu flush with the field + elastic scaleY.
   */
  @property({ type: Boolean, reflect: true, attribute: 'match-width' }) matchWidth = false;
  /** Panel ARIA role — 'listbox' when hosting a select. */
  @property({ attribute: 'panel-role' }) panelRole: 'menu' | 'listbox' = 'menu';
  /** Join items into one continuous shape (0 gap) — single-surface menus. */
  @property({ type: Boolean, reflect: true }) connected = false;
  /**
   * Comma-separated selectors — pointerdown on these does not auto-dismiss.
   * Use for owner hosts that toggle the menu themselves (e.g. '#nav-rail,#nav-bar').
   */
  @property({ attribute: 'dismiss-ignore' }) dismissIgnore = '';
  /**
   * Trigger interaction: 'click' (default) or 'hover'.
   * Hover needs '(hover: hover) and (pointer: fine)' — else click fallback.
   */
  @property({
    reflect: true,
    attribute: 'open-on',
    converter: { fromAttribute: parseMenuOpenOn },
  })
  openOn: MenuOpenOn = 'click';

  /**
   * Live fit target when there is no slotted trigger (shell nav, context menus).
   * Re-read on every fit / resize — never snapshot a DOMRect at open time.
   */
  positioningAnchor: HTMLElement | null = null;
  /**
   * Side positions ('end-*' / 'start-*'): use this host’s content-facing edge as
   * the horizontal origin (e.g. '#nav-rail') while 'positioningAnchor' supplies
   * the vertical band. Avoids gaps when the pill is narrower than the rail.
   */
  positioningEdge: HTMLElement | null = null;

  /** True when open-on=hover is active for this pointer class. */
  get usesHoverOpen(): boolean {
    return this.openOn === 'hover' && canHoverOpen();
  }

  /** Snapshot for the pure reducer (no DOM). */
  private menuSnapshot(): MenuState {
    return createMenuState({
      phase: this.open || this.visible ? 'open' : 'closed',
    });
  }

  /**
   * Applies one open/close transition from {@link reduceMenu}.
   * @param e - Event for the reducer.
   */
  private applyMenuEvent(e: MenuEvent): MenuState {
    return reduceMenu(this.menuSnapshot(), e);
  }

  /** Extend outside-click ignore (call synchronously from the opening gesture). */
  armDismissGuard(ms = POINTER_IGNORE_MS): void {
    this._pointerIgnoreUntil = performance.now() + Math.max(0, ms);
    this._navLockedUntil = performance.now() + NAV_LOCK_MS;
  }

  /**
   * Re-run viewport fit after changing 'positioningAnchor' / 'positioningEdge'
   * while the menu stays open (e.g. nav-rail hover dest switches).
   */
  refit(): void {
    if (!this.visible && !this.open) return;
    /* Force RO rebind so a new anchor is observed */
    this.unbindFitListeners();
    void this.scheduleFit(1);
  }

  /** Panel rect for submenu anchoring (layout box — ignores visual transform). */
  getPanelRect(): DOMRect | null {
    const panel = this.panelEl();
    return panel ? layoutBoundingRect(panel) : null;
  }

  // ── Internal state ────────────────────────────────────────────────────────

  @state() private visible = false;
  private _motionGate: Promise<unknown> = Promise.resolve();
  private _enterLock = false;
  private _hoverCloseTimer = 0;
  private _normalizing = false;
  private _navLockedUntil = 0;
  private readonly _typeahead = new TypeaheadBuffer();
  private _pointerIgnoreUntil = 0;
  private _fitListening = false;
  private _unobserveFit: (() => void)[] = [];
  // ── DOM helpers ───────────────────────────────────────────────────────────

  private panelEl(): HTMLElement | null {
    return (this.shadowRoot?.querySelector('.panel') as HTMLElement | null) ?? null;
  }

  /**
   * Popover top-layer so the panel escapes overflow clipping (dialogs / sheets /
   * cards / stacked fields) — same pattern as tooltip. Positioning stays
   * 'position:fixed' + menu-fit top/left; UA popover inset is neutralized in CSS.
   */
  private syncPanelPopover(open: boolean): void {
    const panel = this.panelEl();
    if (!panel || typeof panel.showPopover !== 'function') return;
    if (panel.getAttribute('popover') !== 'manual') {
      panel.setAttribute('popover', 'manual');
    }
    try {
      if (open) {
        if (!panel.matches(':popover-open')) panel.showPopover();
      } else if (panel.matches(':popover-open')) {
        panel.hidePopover();
      }
    } catch {
      /* already open/closed */
    }
  }

  private onStackEscape = (): void => {
    void this.hide('escape');
  };

  /** Register / unregister on the shared Escape stack (non-modal). */
  private syncOverlayStack(open: boolean): void {
    if (open) overlayStack.push(this, this.onStackEscape, { modal: false });
    else overlayStack.remove(this);
  }

  private isRtl(): boolean {
    return (
      getComputedStyle(this).direction === 'rtl' ||
      document.documentElement.getAttribute('dir') === 'rtl'
    );
  }

  /** Serialize show/hide so overlapping calls cannot fight. */
  private enqueueMotion<T>(run: () => Promise<T>): Promise<T> {
    const next = this._motionGate.then(run, run);
    this._motionGate = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  // ── Item queries ──────────────────────────────────────────────────────────

  private itemFromPath(path: EventTarget[]): K3MenuItem | undefined {
    return path.find(
      (n): n is K3MenuItem => n instanceof HTMLElement && n.localName === 'k3-menu-item',
    );
  }

  /**
   * Light-DOM items, including those reprojected through a nested '<slot>'
   * (e.g. 'k3-select' → 'k3-menu' → items).
   */
  private assignedRootElements(): HTMLElement[] {
    const slot = this.shadowRoot?.querySelector('.list > slot') as HTMLSlotElement | null;
    const assigned = slot?.assignedElements({ flatten: true }) ?? [];
    if (assigned.length) {
      return assigned.filter((el): el is HTMLElement => el instanceof HTMLElement);
    }
    return [...this.children].filter(
      (c): c is HTMLElement => c instanceof HTMLElement && c.slot !== 'trigger',
    );
  }

  /**
   * Actionable root items — includes those wrapped in gap surfaces
   * ('[data-k3-menu-elev] > k3-menu-group') or author 'k3-menu-group'.
   * Skips dividers, gap markers, headers, disabled, and nested submenu items.
   */
  private rootActionableItems(): K3MenuItem[] {
    const out: K3MenuItem[] = [];
    const visit = (el: Element): void => {
      if (el.localName === 'k3-menu-item') {
        const item = el as K3MenuItem;
        if (item.isGapSep || item.isDividerLine || item.isHeader || item.disabled) return;
        /* Nested flyout items live under a parent k3-menu-item */
        if (item.parentElement?.localName === 'k3-menu-item') return;
        out.push(item);
        return;
      }
      if (
        el.localName === 'k3-menu-group' ||
        (el instanceof HTMLElement && el.hasAttribute('data-k3-menu-elev'))
      ) {
        for (const child of el.children) visit(child);
      }
    };
    for (const el of this.assignedRootElements()) visit(el);
    return out;
  }

  private levelItems(focused?: K3MenuItem): K3MenuItem[] {
    const parent = focused?.parentElement;
    if (parent instanceof HTMLElement && parent.localName === 'k3-menu-item') {
      return (parent as K3MenuItem).submenuActionableItems();
    }
    return this.rootActionableItems();
  }

  private openSubmenuItems(): K3MenuItem[] {
    return [...this.querySelectorAll<K3MenuItem>('k3-menu-item[submenu-open]')];
  }

  // ── Gap surfaces ──────────────────────────────────────────────────────────

  private syncGroups(): void {
    this.toggleAttribute('data-has-groups', menuHasGroupSurfaces(this));
    /* Connected joins use ::slotted radii — skip / clear data-menu-edge morph. */
    if (this.variant === 'baseline') {
      /* baseline: full-bleed, no edge morph */
    } else if (this.connected) {
      clearMenuTreeEdges(this);
    } else {
      markMenuTreeEdges(this);
    }
    this.querySelectorAll('k3-menu-item').forEach((el) => {
      const item = el as K3MenuItem;
      if (typeof item.syncSlots === 'function') item.syncSlots();
    });
  }

  private normalizeGaps(): void {
    normalizeMenuGaps(this, {
      variant: this.variant,
      isNormalizing: () => this._normalizing,
      setNormalizing: (v) => {
        this._normalizing = v;
      },
      onSync: () => this.syncGroups(),
    });
  }

  // ── Open / close ──────────────────────────────────────────────────────────

  /**
   * Open the menu. Focus goes to the panel (not an item) so nothing looks
   * hovered until the user presses ↑↓ / Tab.
   * Resolves after viewport fit settles (safe to open submenus afterwards).
   * @param focus - Whether to focus the panel after open.
   * @param opts - Optional motion shortcuts.
   */
  async show(
    focus: 'menu' | 'none' = 'menu',
    opts?: MenuMotionOptions,
  ): Promise<boolean> {
    this.applyMenuEvent({ type: 'open' });
    const fast = Boolean(opts?.fast);
    return this.enqueueMotion(async () => {
      const now = performance.now();
      this._navLockedUntil = now + NAV_LOCK_MS;
      this._pointerIgnoreUntil = now + POINTER_IGNORE_MS;
      return runOpenClose(
        this,
        'open',
        async () => {
          this.normalizeGaps();
          this.removeAttribute('data-closing');
          this.visible = true;
          if (fast) {
            /*
             * Fit while still closed, then open — otherwise the CSS fallback
             * (inset-inline-start: 100% + 0.5rem on a 0-width shell host ≈ 8px)
             * paints under the rail cursor, steals :hover, and hover-open
             * immediately self-closes (Démarrage first hover felt broken).
             * Hold _enterLock so open-on=hover cannot scheduleHoverClose during
             * the first paint / edge steal at a flush side dock.
             */
            this.open = false;
            await this.updateComplete;
            this._pointerIgnoreUntil = performance.now() + POINTER_IGNORE_MS;
            await this.scheduleFit(1);
            this._enterLock = true;
            try {
              this.open = true;
              await this.updateComplete;
              this.syncPanelPopover(true);
              this.fitPanel();
              this.syncOverlayStack(true);
              await afterPaint();
            } finally {
              this._enterLock = false;
            }
          } else {
            /*
             * Fit while closed → open → sync-refit before enter motion paints.
             * Pre-open measure alone can flip-above wrongly (hover flash high).
             */
            this.open = false;
            await this.updateComplete;
            await afterPaint();
            this._pointerIgnoreUntil = performance.now() + POINTER_IGNORE_MS;
            await this.scheduleFit(FIT_PASSES);
            this.open = true;
            await this.updateComplete;
            this.syncPanelPopover(true);
            this.fitPanel();
            this.syncOverlayStack(true);
            this._enterLock = true;
            try {
              await afterPaint();
              const panel = this.panelEl();
              if (panel) await waitForMotion(panel);
            } finally {
              this._enterLock = false;
            }
          }
          if (focus === 'menu') this.focusPanel();
        },
        { source: 'user' },
      );
    });
  }

  /**
   * Close the menu.
   * @param source - Who requested the close.
   * @param opts - Optional motion shortcuts.
   */
  async hide(
    source: 'user' | 'api' | 'escape' | 'auto' = 'api',
    opts?: MenuMotionOptions,
  ): Promise<boolean> {
    this.applyMenuEvent({ type: 'close' });
    const fast = Boolean(opts?.fast);
    return this.enqueueMotion(async () =>
      runOpenClose(
        this,
        'close',
        async () => {
          this._enterLock = false;
          this.removeAttribute('data-submenu-open');
          this.openSubmenuItems().forEach((i) => i.closeSubmenu());
          /*
           * Keep '.open' while data-closing so enterScaleY exit (spatial spring /
           * spring collapse) can play, then drop open/visible.
           */
          if (!fast && this.open) {
            this.setAttribute('data-closing', '');
            await this.updateComplete;
            await afterPaint();
            const panel = this.panelEl();
            if (panel) await waitForMotion(panel);
          }
          this.open = false;
          this.visible = false;
          this.removeAttribute('data-closing');
          await this.updateComplete;
          this.syncPanelPopover(false);
          this.syncOverlayStack(false);
          this.clearFit();
          this.positioningAnchor = null;
          this.positioningEdge = null;
          if (fast) return;
          this.focusableTrigger()?.focus?.();
        },
        { source },
      ),
    );
  }

  private toggle = (): void => {
    void (this.visible ? this.hide('user') : this.show('menu'));
  };

  private onTriggerClick = (): void => {
    if (this.usesHoverOpen) {
      if (!this.visible) void this.show('none');
      return;
    }
    this.toggle();
  };

  // ── Hover open ────────────────────────────────────────────────────────────

  private clearHoverClose(): void {
    if (!this._hoverCloseTimer) return;
    window.clearTimeout(this._hoverCloseTimer);
    this._hoverCloseTimer = 0;
  }

  private dismissIgnoreSelectors(): string[] {
    return this.dismissIgnore
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  /** True if node is (or is inside) a dismiss-ignore host — e.g. '#nav-rail'. */
  private isDismissIgnoreTarget(node: EventTarget | Node | null): boolean {
    const sels = this.dismissIgnoreSelectors();
    if (!sels.length || !(node instanceof Node)) return false;
    let el: Element | null = node instanceof Element ? node : node.parentElement;
    while (el) {
      for (const sel of sels) {
        try {
          if (el.matches(sel) || el.closest(sel)) return true;
        } catch {
          /* invalid selector */
        }
      }
      const root = el.getRootNode();
      if (root instanceof ShadowRoot) {
        el = root.host;
        continue;
      }
      el = el.parentElement;
    }
    return false;
  }

  /** Pointer still over the panel, a nested top-layer flyout, or dismiss-ignore. */
  private isHoverBridgeActive(): boolean {
    if (this.matches(':hover')) return true;
    for (const sel of this.dismissIgnoreSelectors()) {
      try {
        const host = document.querySelector(sel);
        if (host?.matches(':hover')) return true;
      } catch {
        /* invalid selector */
      }
    }
    /* Top-layer L3+ flyouts leave the host ':hover' — probe under the pointer. */
    if (this._lastPointer && typeof document.elementFromPoint === 'function') {
      const hit = document.elementFromPoint(this._lastPointer.x, this._lastPointer.y);
      if (this.isInMenuTree(hit)) return true;
    }
    return false;
  }

  private isInMenuTree(node: EventTarget | Node | null): boolean {
    return isNodeInMenuSubtree(this, node, collectOpenMenuFlyouts(this));
  }

  private _lastPointer: { x: number; y: number } | null = null;

  private scheduleHoverClose(from?: PointerEvent): void {
    if (from) this._lastPointer = { x: from.clientX, y: from.clientY };
    this.clearHoverClose();
    this._hoverCloseTimer = window.setTimeout(() => {
      this._hoverCloseTimer = 0;
      if (!this.usesHoverOpen || !this.visible) return;
      /* Gap between rail item and panel — stay open while either is hovered */
      if (this.isHoverBridgeActive()) return;
      if (this._lastPointer && typeof document.elementFromPoint === 'function') {
        const hit = document.elementFromPoint(this._lastPointer.x, this._lastPointer.y);
        if (this.isInMenuTree(hit)) return;
      }
      void this.hide('user');
    }, HOVER_CLOSE_MS);
  }

  /**
   * Shell / context menus: live 'positioningAnchor', no slotted trigger —
   * the host app owns open/close (rail pointerover). Menu-local hover leave
   * must not self-dismiss: a side panel painting on the rail edge clears
   * :hover without a mousemove and would kill the first open.
   */
  private isAppDrivenHover(): boolean {
    if (!this.positioningAnchor) return false;
    return !this.querySelector('[slot="trigger"]');
  }

  private onHostPointerEnter = (): void => {
    if (!this.usesHoverOpen) return;
    this.clearHoverClose();
    if (this.visible) return;
    /* App-driven shell menu — never auto-show from a 0×0 host enter */
    if (this.isAppDrivenHover()) return;
    void this.show('none');
  };

  private onHostPointerLeave = (e: PointerEvent): void => {
    if (!this.usesHoverOpen) return;
    if (this._enterLock || !this.visible) return;
    if (this.isAppDrivenHover()) return;
    if (this.isInMenuTree(e.relatedTarget)) return;
    /* Moving back onto the owner (nav-rail) must not dismiss */
    if (this.isDismissIgnoreTarget(e.relatedTarget)) return;
    this.scheduleHoverClose(e);
  };

  // ── Viewport fit ──────────────────────────────────────────────────────────

  private focusableTrigger(): HTMLElement | null {
    const slotted = this.querySelector<HTMLElement>('[slot="trigger"]');
    if (slotted) {
      return (
        slotted.shadowRoot?.querySelector<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? slotted
      );
    }
    return (this.shadowRoot?.querySelector('[part="trigger"]') as HTMLElement | null) ?? null;
  }

  private triggerAnchor(): HTMLElement {
    const slotted = this.querySelector<HTMLElement>('[slot="trigger"]');
    if (slotted) return slotted;
    const wrap = this.shadowRoot?.querySelector('[part="trigger"]') as HTMLElement | null;
    if (wrap) {
      const r = wrap.getBoundingClientRect();
      if (r.width >= 1 || r.height >= 1) return wrap;
    }
    return this;
  }

  /**
   * Geometry for fit — live positioningAnchor (+ optional edge for side menus),
   * else slotted / host trigger (app-bar menus).
   */
  private resolveFitTrigger(): HTMLElement | DOMRectReadOnly {
    const anchor = this.positioningAnchor;
    if (!anchor?.isConnected) return this.triggerAnchor();

    const item = layoutBoundingRect(anchor);
    const edge = this.positioningEdge;
    if (isSideMenuPosition(this.position) && edge?.isConnected) {
      return sideAnchorRect(item, layoutBoundingRect(edge), this.position, this.isRtl());
    }
    return item;
  }

  private fitPanel = (): void => {
    /*
     * Do not gate on _enterLock — show() must sync-refit after open=true while
     * the lock still holds hover-close at bay. Resize/scroll during enter also
     * need live coords (lock only blocks scheduleHoverClose).
     */
    if (!this.visible && !this.open) return;
    const panel = this.panelEl();
    if (!panel) return;
    void panel.offsetWidth;
    fitMenuPanel(panel, this.resolveFitTrigger(), this.position, this.isRtl(), {
      matchWidth: this.matchWidth,
    });
    this.openSubmenuItems().forEach((item) => item.repositionFlyout());
  };

  private async scheduleFit(passes = FIT_PASSES): Promise<void> {
    this.bindFitListeners();
    this.fitPanel();
    const n = Math.max(0, passes);
    for (let i = 0; i < n; i++) {
      await afterFrames(1);
      this.fitPanel();
    }
  }

  private bindFitListeners(): void {
    if (this._fitListening) return;
    this._fitListening = true;
    window.addEventListener('resize', this.fitPanel, { passive: true });
    window.addEventListener('scroll', this.fitPanel, true);
    for (const stop of this._unobserveFit) stop();
    this._unobserveFit = [];
    const onFit = (): void => this.fitPanel();
    const panel = this.panelEl();
    if (panel) this._unobserveFit.push(observeResize(panel, onFit));
    if (this.positioningAnchor?.isConnected) {
      this._unobserveFit.push(observeResize(this.positioningAnchor, onFit));
    }
    if (this.positioningEdge?.isConnected) {
      this._unobserveFit.push(observeResize(this.positioningEdge, onFit));
    }
    /* match-width: keep panel flush when the field / trigger resizes */
    const trigger = this.triggerAnchor();
    if (this.matchWidth && trigger?.isConnected) {
      this._unobserveFit.push(observeResize(trigger, onFit));
    }
  }

  private unbindFitListeners(): void {
    if (!this._fitListening) return;
    this._fitListening = false;
    window.removeEventListener('resize', this.fitPanel);
    window.removeEventListener('scroll', this.fitPanel, true);
    for (const stop of this._unobserveFit) stop();
    this._unobserveFit = [];
  }

  private clearFit(): void {
    this.unbindFitListeners();
    const panel = this.panelEl();
    if (panel) clearMenuPanelFit(panel);
  }

  private focusPanel(): void {
    const panel = this.panelEl();
    if (!panel) return;
    if (!panel.hasAttribute('tabindex')) panel.tabIndex = -1;
    try {
      panel.focus({ preventScroll: true });
    } catch {
      panel.focus();
    }
  }

  // ── Event bridges ─────────────────────────────────────────────────────────

  private onItemSelect = (_e: Event): void => {
    haptic.selection();
    if (this.closeOnSelect) void this.hide('user');
  };

  private onSubmenu = (e: Event): void => {
    const detail = (e as CustomEvent<{ open?: boolean }>).detail;
    if (detail?.open) this.setAttribute('data-submenu-open', '');
    else if (!this.openSubmenuItems().length) {
      this.removeAttribute('data-submenu-open');
    }
  };

  private onDocPointer = (e: MouseEvent): void => {
    if (!this.visible) return;
    if (performance.now() < this._pointerIgnoreUntil) return;
    const path = e.composedPath();
    if (path.includes(this)) return;
    if (this.matchesDismissIgnore(path)) return;
    void this.hide('user');
  };

  private matchesDismissIgnore(path: EventTarget[]): boolean {
    const sels = this.dismissIgnoreSelectors();
    if (!sels.length) return false;
    for (const n of path) {
      if (!(n instanceof Element)) continue;
      for (const sel of sels) {
        try {
          if (n.matches(sel) || n.closest(sel)) return true;
        } catch {
          /* invalid selector */
        }
      }
    }
    return false;
  }

  // ── Keyboard navigation ───────────────────────────────────────────────────

  private onKeydown = (e: KeyboardEvent): void => {
    if (!this.visible) return;
    const path = e.composedPath() as EventTarget[];
    const focused = this.itemFromPath(path);

    if (e.key === 'Escape') {
      /* Submenu step-out consumes Escape so a parent dialog does not close. */
      if (focused?.submenuOpen) {
        e.preventDefault();
        focused.closeSubmenu();
        focused.focusItem();
        return;
      }
      const parent = focused?.parentElement;
      if (parent instanceof HTMLElement && parent.localName === 'k3-menu-item') {
        e.preventDefault();
        (parent as K3MenuItem).closeSubmenu();
        (parent as K3MenuItem).focusItem();
        return;
      }
      /* Root close — only when this menu is the top Escape layer. */
      if (overlayStack.isTop(this)) {
        e.preventDefault();
        void this.hide('escape');
      }
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const closeKey = this.isRtl() ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === closeKey && focused) {
        const parent = focused.parentElement;
        if (parent instanceof HTMLElement && parent.localName === 'k3-menu-item') {
          e.preventDefault();
          (parent as K3MenuItem).closeSubmenu();
          (parent as K3MenuItem).focusItem();
          return;
        }
      }
    }

    const inSubmenu =
      focused?.parentElement instanceof HTMLElement &&
      focused.parentElement.localName === 'k3-menu-item';
    const list = this.levelItems(focused);
    if (!list.length) return;

    const focusedIdx = focused ? list.indexOf(focused) : -1;
    if (
      handleTypeaheadKeydown({
        e,
        buffer: this._typeahead,
        items: list,
        labelOf: (item) => item.typeaheadLabel,
        focusItem: (item) => item.focusItem(),
        focusedIndex: focusedIdx,
      })
    ) {
      return;
    }

    if (performance.now() < this._navLockedUntil) {
      e.preventDefault();
      return;
    }

    if (!inSubmenu) {
      const nav = handleFocusNavKey(e, list, {
        orientation: 'vertical',
        wrap: true,
        homeEnd: true,
        tab: true,
        trigger: this.focusableTrigger(),
        triggerPosition: 'end',
        focusItem: (el) => (el as K3MenuItem).focusItem(),
      });
      if (nav.handled) e.preventDefault();
      return;
    }

    const idx = focused ? list.indexOf(focused) : -1;
    const nav = resolveFocusNavKey(e, idx, list.length, {
      orientation: 'vertical',
      wrap: true,
      homeEnd: true,
      tab: true,
    });
    if (!nav.handled) return;
    e.preventDefault();
    (list[nav.nextIndex] as K3MenuItem | undefined)?.focusItem();
  };

  private onTriggerKeydown = (e: KeyboardEvent): void => {
    if (this.visible) return;
    if (
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      e.key === 'Enter' ||
      e.key === ' '
    ) {
      e.preventDefault();
      e.stopPropagation();
      void this.show('menu');
    }
  };

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('pointerdown', this.onDocPointer, true);
    this.addEventListener('keydown', this.onKeydown);
    this.addEventListener('k3-select', this.onItemSelect as EventListener);
    this.addEventListener('k3-submenu', this.onSubmenu as EventListener);
    this.addEventListener('pointerenter', this.onHostPointerEnter);
    this.addEventListener('pointerleave', this.onHostPointerLeave);
  }

  override disconnectedCallback(): void {
    this.syncOverlayStack(false);
    this.syncPanelPopover(false);
    super.disconnectedCallback();
    this._typeahead.dispose();
    this.clearHoverClose();
    this.clearFit();
    document.removeEventListener('pointerdown', this.onDocPointer, true);
    this.removeEventListener('keydown', this.onKeydown);
    this.removeEventListener('k3-select', this.onItemSelect as EventListener);
    this.removeEventListener('k3-submenu', this.onSubmenu as EventListener);
    this.removeEventListener('pointerenter', this.onHostPointerEnter);
    this.removeEventListener('pointerleave', this.onHostPointerLeave);
  }

  override firstUpdated(): void {
    this.normalizeGaps();
    const slot = this.shadowRoot?.querySelector('slot:not([name])') as HTMLSlotElement | null;
    slot?.addEventListener('slotchange', () => this.normalizeGaps());
  }

  override render() {
    return html`
      <span part="trigger" @click=${this.onTriggerClick} @keydown=${this.onTriggerKeydown}>
        <slot name="trigger"></slot>
      </span>
      <div
        class=${classMap({
          panel: true,
          open: this.open,
          [this.position]: true,
        })}
        part="menu"
        role=${this.panelRole === 'listbox' ? 'listbox' : 'menu'}
        tabindex="-1"
      >
        <div class="list k3-scroll" part="list">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

export default K3Menu;

if (!customElements.get('k3-menu')) {
  customElements.define('k3-menu', K3Menu);
}
