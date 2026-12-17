import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  stateLayerStyles,
  edgeScrollbarStyles,
  hasNamedSlot,
  waitForMotion,
  afterFrames,
  isRtl,
  elementTypeaheadLabel,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { markMenuItemEdges } from './menu-edges.js';
import {
  applyFlyoutPlace,
  clearFlyoutPlace,
  computeSubmenuFlyoutPlace,
  layoutBoundingRect,
  measureContentBox,
  MENU_MIN_H,
  MENU_MIN_W,
} from './menu-geometry.js';
import { menuItemStyles } from './menu-item.styles.js';
import {
  createMenuItemState,
  reduceMenuItem,
  type MenuItemEvent,
  type MenuItemState,
} from './menu-item.state.js';
import { collectOpenMenuFlyouts, isNodeInMenuSubtree } from './menu-subtree-hit.js';
import { canHoverOpen } from './menu.types.js';

/**
 * M3 menu item — leading icon, shortcut, supporting text, selected,
 * divider / gap separators, section headers, nested submenu flyout.
 *
 * ## Children (Compose DropdownMenu triad)
 * - Item (default) — actionable row with state layers
 * - Divider — 'divider' / 'divider=""' → 1dp hairline;
 *   'divider="gap"' → surface split (vertical only; baseline → line);
 *   boolean 'gap' kept for compat (prefer 'divider="gap"')
 * - Header — 'header' → non-interactive section label (no hover/selected)
 *   · Compose 'MenuDefaults.DropdownMenuGroupLabel'
 *
 * ## Submenu
 * Slot 'submenu' + optional 'has-submenu'. Open mode follows the root
 * 'k3-menu' 'open-on' (click vs hover). Flyout is 'position:fixed' on the
 * popover top-layer ('menu-geometry') so nested level-3+ escapes the parent
 * flyout containing block (transform / overflow) — otherwise it visually
 * disconnects and hover cannot bridge.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Menu.kt
 *   (DropdownMenuItem), tokens/MenuTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/menus/specs
 * Deviations: nested submenu slot; Compose-port layers: `menu-item.state.ts`
 *   (tokens via `menu.tokens.ts`).
 */
export class K3MenuItem extends K3Element {
  static override styles = [hostReset, stateLayerStyles, edgeScrollbarStyles, menuItemStyles];

  // ── Public API ────────────────────────────────────────────────────────────

  @property() value = '';
  @property() shortcut = '';
  @property({ type: Boolean, reflect: true }) selected = false;
  /**
   * Select / single-choice menus — show a leading 'check' when 'selected'.
   * Used by 'k3-select' (auto) or set manually on menu items.
   */
  @property({ type: Boolean, reflect: true }) checkable = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * Section title — Compose DropdownMenuGroupLabel.
   * Non-focusable, no state layer / hover / selected chrome.
   */
  @property({ type: Boolean, reflect: true }) header = false;

  /**
   * Separator: 'divider' / 'divider=""' → 1dp line · 'divider="gap"' → surface split.
   */
  @property({
    reflect: true,
    converter: {
      fromAttribute(value: string | null): boolean | 'gap' {
        if (value === null) return false;
        if (value === 'gap') return 'gap';
        return true;
      },
      toAttribute(value: boolean | 'gap'): string | null {
        if (value === false) return null;
        if (value === 'gap') return 'gap';
        return '';
      },
    },
  })
  divider: boolean | 'gap' = false;

  /** @deprecated Prefer 'divider="gap"'. */
  @property({ type: Boolean, reflect: true }) gap = false;

  /** Typeahead label from light-DOM text. */
  get typeaheadLabel(): string {
    return elementTypeaheadLabel(this);
  }

  /** Snapshot for the pure reducer (no DOM). */
  private itemSnapshot(): MenuItemState {
    return createMenuItemState({
      disabled: this.disabled,
      header: this.header,
      submenuOpen: this.submenuOpen,
      hasSubmenu: this.hasSubmenu || this._hasSubSlot,
    });
  }

  /**
   * Applies one press / submenu transition from {@link reduceMenuItem}.
   * @param e - Event for the reducer.
   */
  private applyItemEvent(e: MenuItemEvent): MenuItemState {
    return reduceMenuItem(this.itemSnapshot(), e);
  }

  @property({ type: Boolean, reflect: true, attribute: 'has-submenu' }) hasSubmenu = false;
  @property({ type: Boolean, reflect: true, attribute: 'submenu-open' }) submenuOpen = false;

  // ── Internal ──────────────────────────────────────────────────────────────

  @state() private _hasSubSlot = false;
  @state() private hasIcon = false;
  @state() private hasSupporting = false;
  @state() private hasTrailingSlot = false;
  /** Skip updated() re-place when openSubmenu() already scheduled it. */
  private _placeScheduled = false;

  // ── Separator predicates ──────────────────────────────────────────────────

  private get inBaselineMenu(): boolean {
    return this.closest('k3-menu')?.getAttribute('variant') === 'baseline';
  }

  /** Surface-split separator — vertical only (ignored on baseline). */
  get isGapSep(): boolean {
    if (this.header) return false;
    if (this.inBaselineMenu) return false;
    return this.gap || this.divider === 'gap';
  }

  /** 1dp hairline separator (baseline maps divider="gap" → line). */
  get isDividerLine(): boolean {
    if (this.header) return false;
    if (this.divider === true) return true;
    if (this.inBaselineMenu && (this.gap || this.divider === 'gap')) return true;
    return false;
  }

  /** Non-interactive section label (Compose group label). */
  get isHeader(): boolean {
    return this.header;
  }

  private get showSub(): boolean {
    return !this.header && (this.hasSubmenu || this._hasSubSlot);
  }

  // ── Slot sync ─────────────────────────────────────────────────────────────

  /** Re-read slot flags (safe before first paint · after gap elev moves). */
  syncSlots(): void {
    this.hasIcon = hasNamedSlot(this, 'icon');
    this.hasSupporting = hasNamedSlot(this, 'supporting-text');
    this.hasTrailingSlot = hasNamedSlot(this, 'trailing');
    /* Drives taller 2-line layout (label + supporting-text) */
    this.toggleAttribute('data-supporting', this.hasSupporting);
    const hasSub = hasNamedSlot(this, 'submenu');
    if (hasSub !== this._hasSubSlot) this._hasSubSlot = hasSub;
    if (hasSub && !this.hasSubmenu) this.hasSubmenu = true;
  }

  // ── Focus helpers ─────────────────────────────────────────────────────────

  /** Focus this item's action button (keyboard roving). */
  focusItem(): void {
    const btn = this.shadowRoot?.querySelector<HTMLButtonElement>('button.item');
    if (!btn) return;
    try {
      btn.focus({ focusVisible: true } as FocusOptions);
    } catch {
      btn.focus();
    }
  }

  /** Direct actionable children in the submenu slot. */
  submenuActionableItems(): K3MenuItem[] {
    return [...this.querySelectorAll<K3MenuItem>(':scope > k3-menu-item')].filter(
      (i) => !i.isGapSep && !i.isDividerLine && !i.isHeader && !i.disabled,
    );
  }

  private focusFirstSubItem(): void {
    this.submenuActionableItems()[0]?.focusItem();
  }

  // ── Submenu hover tree ────────────────────────────────────────────────────

  private flyoutEl(): HTMLElement | null {
    return this.shadowRoot?.querySelector('.flyout') as HTMLElement | null;
  }

  /**
   * Top-layer popover so nested flyouts stay viewport-anchored.
   * Without this, a parent flyout's transform/overflow becomes the containing
   * block and level-3+ paints with a gap ("décroche") — hover cannot reach it.
   */
  private syncFlyoutPopover(open: boolean): void {
    const flyout = this.flyoutEl();
    if (!flyout) return;
    if (flyout.getAttribute('popover') !== 'manual') {
      flyout.setAttribute('popover', 'manual');
    }
    if (typeof flyout.showPopover !== 'function') return;
    try {
      if (open) {
        if (!flyout.matches(':popover-open')) flyout.showPopover();
      } else if (flyout.matches(':popover-open')) {
        flyout.hidePopover();
      }
    } catch {
      /* already open/closed */
    }
  }

  /**
   * Submenus mirror root 'k3-menu' open-on:
   * hover (+ fine pointer) → open/close on pointerenter/leave;
   * click → toggle on click only (no leave dismiss).
   */
  private submenuUsesHoverOpen(): boolean {
    const menu = this.closest('k3-menu') as
      | (HTMLElement & { usesHoverOpen?: boolean })
      | null;
    if (!menu) return canHoverOpen();
    return menu.usesHoverOpen === true;
  }

  /** True if node is in this item, its flyout, or any nested open flyout. */
  private isInSubmenuTree(node: EventTarget | Node | null): boolean {
    return isNodeInMenuSubtree(this, node, collectOpenMenuFlyouts(this));
  }

  /** Shared hover-dismiss — never close while the pointer is on a nested flyout. */
  private scheduleHoverClose = (e: PointerEvent): void => {
    if (!this.submenuOpen || !this.submenuUsesHoverOpen()) return;
    if (this.isInSubmenuTree(e.relatedTarget)) return;
    const x = e.clientX;
    const y = e.clientY;
    window.setTimeout(() => {
      if (!this.submenuOpen || !this.submenuUsesHoverOpen()) return;
      const hovered = document.elementFromPoint?.(x, y);
      if (this.isInSubmenuTree(hovered)) return;
      this.closeSubmenu();
    }, 80);
  };

  private onHostPointerLeave = (e: PointerEvent): void => {
    this.scheduleHoverClose(e);
  };

  private onFlyoutPointerLeave = (e: PointerEvent): void => {
    this.scheduleHoverClose(e);
  };

  // ── Flyout positioning ────────────────────────────────────────────────────

  /** Anchor surface: parent flyout (nested) · group · root menu panel. */
  private resolveAnchorRect(itemR: DOMRect): DOMRect {
    const parentItem = this.parentElement;
    if (parentItem instanceof HTMLElement && parentItem.localName === 'k3-menu-item') {
      const parentFlyout = (parentItem as K3MenuItem).flyoutEl();
      if (parentFlyout) {
        const r = layoutBoundingRect(parentFlyout);
        if (r.width > 0) return r;
      }
    }
    const group = this.closest('k3-menu-group') as HTMLElement | null;
    if (group) return layoutBoundingRect(group);
    const menu = this.closest('k3-menu') as
      | (HTMLElement & { getPanelRect?: () => DOMRect | null })
      | null;
    return menu?.getPanelRect?.() ?? itemR;
  }

  private submenuDepth(): number {
    let depth = 0;
    let el: Element | null = this.parentElement;
    while (el) {
      if (el.localName === 'k3-menu-item') depth++;
      el = el.parentElement;
    }
    return depth;
  }

  /** Resize / scroll / parent-fit — keep revealed; skip no-op to avoid mid-anim jumps. */
  repositionFlyout = (): void => {
    this.placeFlyout(true);
  };

  /**
   * Place open flyout.
   * @param reveal set data-placed (start enter motion). Measure-only keeps opacity 0.
   */
  private placeFlyout(reveal: boolean): void {
    if (!this.submenuOpen) return;
    const btn = this.shadowRoot?.querySelector('.item') as HTMLElement | null;
    const flyout = this.flyoutEl();
    if (!btn || !flyout) return;

    const itemR = layoutBoundingRect(btn);
    const panelR = this.resolveAnchorRect(itemR);
    const rtl = isRtl(this);
    const { w: flyoutW, h: flyoutH } = measureContentBox(flyout, {
      w: MENU_MIN_W,
      h: MENU_MIN_H,
    });

    applyFlyoutPlace(
      flyout,
      computeSubmenuFlyoutPlace({
        itemRect: itemR,
        panelRect: panelR,
        flyoutW,
        flyoutH,
        rtl,
        depth: this.submenuDepth(),
      }),
      reveal,
    );
  }

  /**
   * Wait for parent panel motion, measure once hidden, reveal once at final coords.
   * No multi-pass “jump into place” after the flyout is visible.
   */
  private scheduleFlyoutPlace(opts?: { focusFirst?: boolean }): void {
    const focusFirst = opts?.focusFirst === true;
    void (async () => {
      const menu = this.closest('k3-menu');
      const panel = menu?.shadowRoot?.querySelector('.panel') as HTMLElement | null;
      if (panel) await waitForMotion(panel);
      await this.updateComplete;
      await afterFrames(1);
      if (!this.submenuOpen) return;
      this.placeFlyout(false);
      const flyout = this.flyoutEl();
      if (flyout) void flyout.offsetWidth;
      await afterFrames(1);
      if (!this.submenuOpen) return;
      this.placeFlyout(true);
      if (focusFirst) this.focusFirstSubItem();
    })();
  }

  // ── Submenu open / close ──────────────────────────────────────────────────

  /**
   * Open the nested submenu flyout.
   * @param opts - Optional focus-first after open.
   */
  openSubmenu(opts?: { focusFirst?: boolean }): void {
    if (!this.showSub) return;
    this.applyItemEvent({ type: 'open-submenu' });
    const parent = this.parentElement;
    if (parent) {
      for (const el of parent.querySelectorAll<K3MenuItem>(':scope > k3-menu-item[submenu-open]')) {
        if (el !== this) el.closeSubmenu();
      }
    }
    this.removeAttribute('data-closing');
    this._placeScheduled = true;
    this.submenuOpen = true;
    markMenuItemEdges(this);
    /* Top-layer before measure — nested coords must be viewport-relative. */
    this.syncFlyoutPopover(true);
    this.emit('k3-submenu', { value: this.value, open: true });
    this.scheduleFlyoutPlace(opts);
  }

  /** Close nested submenu and any deeper open children. */
  closeSubmenu(): void {
    if (!this.submenuOpen || this.hasAttribute('data-closing')) return;
    this.applyItemEvent({ type: 'close-submenu' });
    this.querySelectorAll<K3MenuItem>(':scope > k3-menu-item[submenu-open]').forEach((el) => {
      el.closeSubmenu();
    });
    this._placeScheduled = false;
    /*
     * Keep 'submenu-open' while 'data-closing' so flyout stays visible and
     * enterScaleY exit (:host([data-closing]) .flyout[data-placed]) can play —
     * dropping submenu-open immediately forced visibility:hidden mid-spring.
     */
    this.setAttribute('data-closing', '');
    this.emit('k3-submenu', { value: this.value, open: false });
    const flyout = this.flyoutEl();
    void (async () => {
      await afterFrames(1);
      if (!this.hasAttribute('data-closing')) return;
      if (flyout) await waitForMotion(flyout);
      if (!this.hasAttribute('data-closing')) return;
      this.submenuOpen = false;
      if (flyout) clearFlyoutPlace(flyout);
      this.syncFlyoutPopover(false);
      this.removeAttribute('data-closing');
    })();
  }

  // ── Interaction ───────────────────────────────────────────────────────────

  private onClick = (e: Event): void => {
    if (this.disabled || this.isGapSep || this.isDividerLine || this.isHeader) return;
    if (this.showSub) {
      e.stopPropagation();
      if (this.submenuOpen) this.closeSubmenu();
      else this.openSubmenu();
      return;
    }
    this.emit('k3-select', { value: this.value });
  };

  private onItemKeydown = (e: KeyboardEvent): void => {
    const rtl = isRtl(this);
    const openKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const closeKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (this.showSub && (e.key === openKey || e.key === 'Enter')) {
      e.preventDefault();
      e.stopPropagation();
      this.openSubmenu({ focusFirst: true });
    } else if (e.key === closeKey && this.submenuOpen) {
      e.preventDefault();
      e.stopPropagation();
      this.closeSubmenu();
      this.focusItem();
    }
  };

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncSlots();
    queueMicrotask(() => this.syncSlots());
    this.addEventListener('pointerleave', this.onHostPointerLeave);
    window.addEventListener('resize', this.repositionFlyout, { passive: true });
    window.addEventListener('scroll', this.repositionFlyout, true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('pointerleave', this.onHostPointerLeave);
    window.removeEventListener('resize', this.repositionFlyout);
    window.removeEventListener('scroll', this.repositionFlyout, true);
    this.syncFlyoutPopover(false);
  }

  override firstUpdated(): void {
    this.syncSlots();
    this.shadowRoot?.querySelectorAll('slot').forEach((slot) => {
      slot.addEventListener('slotchange', () => {
        this.syncSlots();
        markMenuItemEdges(this);
      });
    });
    markMenuItemEdges(this);
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!changed.has('submenuOpen') || !this.submenuOpen) return;
    if (this._placeScheduled) {
      this._placeScheduled = false;
      return;
    }
    /* Attribute / external submenu-open without openSubmenu() */
    this.scheduleFlyoutPlace();
  }

  // ── Render ────────────────────────────────────────────────────────────────

  override render() {
    if (this.isGapSep) {
      return html`<div class="gap" part="gap" role="separator" aria-hidden="true"></div>`;
    }
    if (this.isDividerLine) {
      return html`<hr class="divider" part="divider" role="separator" />`;
    }
    if (this.isHeader) {
      return html`<div class="header" part="header" role="presentation">
        <slot></slot>
      </div>`;
    }

    const showSub = this.showSub;
    const hasTrailing = this.hasTrailingSlot || !!this.shortcut || showSub;
    /* Direct child of k3-select: its panel is a listbox, so items are options (ARIA parent/child roles) */
    const asOption = this.parentElement?.localName === 'k3-select';
    const showCheck = this.checkable && this.selected;
    const showIcon = showCheck || this.hasIcon;
    const fwd = this.forwardedAriaBindings(['aria-expanded', 'aria-haspopup']);

    return html`
      <button
        type="button"
        class=${classMap({ item: true, 'k3-state-layer': true })}
        part="container"
        role=${asOption ? 'option' : this.checkable ? 'menuitemradio' : 'menuitem'}
        ?disabled=${this.disabled}
        aria-disabled=${this.disabled ? 'true' : 'false'}
        aria-label=${fwd.ariaLabel ?? nothing}
        aria-labelledby=${fwd.ariaLabelledby ?? nothing}
        aria-describedby=${fwd.ariaDescribedby ?? nothing}
        aria-current=${fwd.ariaCurrent ?? nothing}
        aria-haspopup=${showSub ? 'menu' : (fwd.ariaHaspopup ?? nothing)}
        aria-expanded=${showSub ? String(this.submenuOpen) : (fwd.ariaExpanded ?? nothing)}
        aria-checked=${!asOption && this.checkable ? (this.selected ? 'true' : 'false') : nothing}
        aria-selected=${asOption ? (this.selected ? 'true' : 'false') : nothing}
        @click=${this.onClick}
        @pointerenter=${() => {
          if (showSub && this.submenuUsesHoverOpen()) this.openSubmenu();
        }}
        @keydown=${this.onItemKeydown}
      >
        <span class="icon ${showIcon ? 'has' : ''}" part="icon"
          >${showCheck
        ? html`<span
                class="check notranslate"
                translate="no"
                lang="zxx"
                data-k3-icon="check"
                aria-hidden="true"
              ></span>`
        : html`<slot name="icon"></slot>`}</span
        >
        <span class="label" part="label">
          <span><slot></slot></span>
          <span class="supporting ${this.hasSupporting ? 'has' : ''}" part="supporting-text">
            <slot name="supporting-text"></slot>
          </span>
        </span>
        <span class="trailing ${hasTrailing ? 'has' : ''}" part="trailing">
          ${this.shortcut
        ? html`<span class="shortcut" part="shortcut">${this.shortcut}</span>`
        : nothing}
          <slot name="trailing"></slot>
          ${showSub
        ? html`<span
                class="chevron notranslate"
                translate="no"
                lang="zxx"
                data-k3-icon="chevron_right"
                aria-hidden="true"
              ></span>`
        : nothing}
        </span>
      </button>
      <div
        class="flyout"
        part="submenu"
        role="menu"
        @pointerenter=${() => {
          if (this.submenuUsesHoverOpen()) this.openSubmenu();
        }}
        @pointerleave=${this.onFlyoutPointerLeave}
      >
        <slot name="submenu"></slot>
      </div>
    `;
  }
}

export default K3MenuItem;

if (!customElements.get('k3-menu-item')) {
  customElements.define('k3-menu-item', K3MenuItem);
}
