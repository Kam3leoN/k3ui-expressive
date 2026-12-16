import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import {
  K3Element,
  emitLifecycle,
  stateLayerStyles,
  hasSlot,
  prefersReducedMotion,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  armNavActive,
  findMarkedNavIndex,
  navItemFromEvent,
  queryNavItems,
  queryNavItemsForLayout,
  type ArmNavHandle,
} from './nav-selection.js';
import { navRailStyles } from './nav-rail.styles.js';
import {
  createNavRailState,
  reduceNavRail,
  type NavRailEvent,
  type NavRailState,
} from './nav-rail.state.js';
/** Width / destination layout */
export type NavRailSize = 'compact' | 'large';
/**
 * Expanded chrome — M3 Expressive
 * (@see https://m3.material.io/components/navigation-rail/specs).
 * - 'modal' (default) — overlays surface + content + app bar (width spring, no
 *   grid push); flush start; end-side corners only
 * - 'standard' — beside content; no inset sheet (flush rail, no inner container radius)
 * - 'xr' — spatial / XR orbiter: floating pill, inset from the screen edge
 *   (@see https://m3.material.io/foundations/xr/components/nav-rail)
 */
export type NavRailLayout = 'standard' | 'modal' | 'xr';
/** @deprecated use 'layout' — includes legacy 'spatial' alias for 'xr'. */
export type NavRailAppearance = NavRailLayout | 'spatial';
/** Leading destinations group alignment */
export type NavRailPosition = 'start' | 'center' | 'bottom';
/**
 * FAB placement when 'layout="xr"'.
 * - 'contained' (default) — FAB inside the floating pill
 * - 'spatialized' — FAB floats above the pill (separate orbiter)
 */
export type NavRailFabPlacement = 'contained' | 'spatialized';
/** @deprecated use size / expanded */
export type NavRailMode = 'compact' | 'expanded';

/** Fallback if 'transitionend' is skipped (tab backgrounded / display:none). */
const WIDTH_SETTLE_FALLBACK_MS = 700;

/**
 * Navigation rail — mid/expanded windows (≥600dp).
 *
 * - **size** 'compact' (96dp Material 3 Expressive, icon above label) · 'large' (280dp rows, 220–360)
 * - **expanded** mirrors large — toggle via **collapsible** ('menu' / 'menu_open')
 * - **layout** 'modal' (default) · 'standard' · 'xr' (spatial floating pill)
 * - **fab-placement** 'contained' · 'spatialized' (XR only)
 * - **position** 'start' · 'center' · 'bottom' — leading destinations group
 * - Slots **leading** (or default) · **trailing** (bottom + divider) · **fab**
 *
 * Compact + expanded use elevation level 1 (no end border); XR uses surface
 * color + full pill corners (no 2D shadow — XR elevation is Z-depth / color).
 * Expand/collapse: dual-label crossfade + spatial width spring (modal on
 * overlay '.rail', standard/xr on host). Items stay 'layout=horizontal'
 * during collapse flight, then settle vertical. Extended FAB via
 * 'data-rail-collapsed' (modal defers pill until overlay release).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationRail.kt ·
 *   WideNavigationRailState.kt, tokens/NavigationRail*Tokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-rail/guidelines
 * @see https://bug-on-m3.vercel.app/components/navigation-rail
 * @see https://github.com/material-components/material-components-android/blob/master/lib/java/com/google/android/material/navigationrail/NavigationRailView.java
 */
export class K3NavRail extends K3Element {
  static override styles = [hostReset, stateLayerStyles, navRailStyles];

  @property({ type: Number }) active = 0;
  /** compact (96dp) · large (280dp expanded, clamped 220–360) */
  @property({ reflect: true }) size: NavRailSize = 'compact';
  /**
   * Collapsed only — use the narrow 80dp token instead of 96dp
   * ('md.comp.nav-rail.collapsed.narrow.container.width').
   */
  @property({ type: Boolean, reflect: true }) narrow = false;
  /**
   * Chrome: 'modal' (default) · 'standard' · 'xr' (spatial floating pill).
   * Alias attribute value 'spatial' maps to 'xr'.
   */
  @property({ reflect: true }) layout: NavRailLayout = 'modal';
  /**
   * @deprecated use 'layout' — attribute 'appearance' still accepted (maps to layout).
   */
  @property({ attribute: 'appearance' }) appearance: NavRailAppearance | null = null;
  /** Leading destinations alignment: start · center · bottom */
  @property({ reflect: true }) position: NavRailPosition = 'start';
  /**
   * XR only — FAB inside the pill ('contained') or floating above ('spatialized').
   */
  @property({ reflect: true, attribute: 'fab-placement' })
  fabPlacement: NavRailFabPlacement = 'contained';
  /**
   * Expanded rail (large destinations + extended FAB).
   * Synced with 'size="large"' / deprecated 'mode="expanded"'.
   */
  @property({ type: Boolean, reflect: true }) expanded = false;
  /** Show menu / menu_open toggle above the FAB. */
  @property({ type: Boolean, reflect: true }) collapsible = false;
  /** @deprecated alias of size — expanded → large */
  @property({ reflect: true }) mode: NavRailMode = 'compact';

  private ready = false;
  private arm: ArmNavHandle | null = null;
  /** True while collapse width spring is in flight ('data-collapsing' reflected). */
  private collapsing = false;
  /** True while expand width spring is in flight ('data-morphing=in'). */
  private expanding = false;
  private collapseTimer = 0;
  /** Slot 'fab' content — tracked via slotchange (hasSlot is false on first paint). */
  @state() private hasFab = false;
  /** Slot 'trailing' / deprecated 'foot'. */
  @state() private hasTrailing = false;

  private navRailSnapshot(count: number): NavRailState {
    return createNavRailState({
      width: this.isExpanded() ? 'expanded' : 'collapsed',
      animating: this.expanding || this.collapsing,
      active: this.active,
      count,
      collapsible: this.collapsible,
      disabled: false,
    });
  }

  /**
   * Applies one nav-rail width / selection transition.
   * @param e - Event for the reducer.
   * @param count - Destination count.
   */
  private applyNavRailEvent(e: NavRailEvent, count: number): NavRailState {
    return reduceNavRail(this.navRailSnapshot(count), e);
  }

  /** Width spring ms for the active motion scheme (+ buffer). */
  private morphSettleMs(): number {
    const raw = getComputedStyle(this).getPropertyValue('--k3-nav-rail-motion').trim();
    const ms = Number.parseFloat(raw);
    if (Number.isFinite(ms) && ms > 0) return Math.ceil(ms + 120);
    return WIDTH_SETTLE_FALLBACK_MS;
  }

  /** Layout width — 'size' (+ deprecated 'mode') is the source of truth. */
  private resolvedSize(): NavRailSize {
    return this.mode === 'expanded' || this.size === 'large' ? 'large' : 'compact';
  }

  private isExpanded(): boolean {
    return this.resolvedSize() === 'large';
  }

  private resolvedLayout(): NavRailLayout {
    const raw = (this.layout || 'modal') as string;
    if (raw === 'standard') return 'standard';
    if (raw === 'xr' || raw === 'spatial') return 'xr';
    return 'modal';
  }

  private isModalLayout(): boolean {
    return this.resolvedLayout() === 'modal';
  }

  /** Element painting the rail surface — '.xr-shell' when spatialized, else '.rail'. */
  private railSurface(): HTMLElement | null {
    const spatialized =
      this.resolvedLayout() === 'xr' && this.fabPlacement === 'spatialized';
    return this.renderRoot.querySelector<HTMLElement>(spatialized ? '.xr-shell' : '.rail');
  }

  /** Width that springs on expand/collapse — overlay '.rail' when modal. */
  private morphWidthSurface(): HTMLElement {
    return (this.isModalLayout() ? this.railSurface() : null) ?? this;
  }

  private clearCollapseTimer(): void {
    if (!this.collapseTimer) return;
    window.clearTimeout(this.collapseTimer);
    this.collapseTimer = 0;
  }

  /** Clear expand/collapse flight flags (+ optional width listener). */
  private clearMorphFlags(opts?: { keepCollapsing?: boolean }): void {
    if (!opts?.keepCollapsing) {
      this.collapsing = false;
      this.removeAttribute('data-collapsing');
    }
    this.expanding = false;
    this.removeAttribute('data-stack-in');
    this.removeAttribute('data-expanding');
    this.removeAttribute('data-morphing');
    this.removeEventListener('transitionend', this.onWidthTransitionEnd);
    this.clearCollapseTimer();
    this.syncItemMorphFlags();
  }

  private clearCollapseArm(): void {
    this.clearMorphFlags();
  }

  /** Modal settles on overlay '.rail' width; standard/xr on host width. */
  private onWidthTransitionEnd = (e: TransitionEvent): void => {
    if (e.propertyName !== 'width') return;
    const surface = this.morphWidthSurface();
    if (e.target !== surface && e.target !== this) return;
    if (this.collapsing) this.settleCollapse();
    else if (this.expanding) this.settleExpand();
  };

  /** End expand flight — drop morph flags after width spring. */
  private settleExpand(): void {
    if (!this.expanding) return;
    this.removeEventListener('transitionend', this.onWidthTransitionEnd);
    this.clearCollapseTimer();
    this.expanding = false;
    this.removeAttribute('data-morphing');
    this.removeAttribute('data-expanding');
    this.syncItemMorphFlags();
  }

  private async waitNavItemsPainted(): Promise<void> {
    await this.updateComplete;
    await Promise.all(
      queryNavItemsForLayout(this).map((el) =>
        'updateComplete' in el
          ? (el as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete
          : Promise.resolve(),
      ),
    );
  }

  /**
   * Finish collapse: drop morph flags + flip to vertical in one synchronous
   * turn (force 'layout' attribute for CSS). No await between steps — an
   * intermediate paint of vertical + modal destinations min-width (overlay)
   * recentered icons outside the compact clip, then snapped back (micro
   * retract). Item CSS keeps compact-track inset in both layouts so the flip
   * is a no-op geometrically.
   */
  private settleCollapse(): void {
    if (!this.collapsing) return;
    this.removeEventListener('transitionend', this.onWidthTransitionEnd);
    this.clearCollapseTimer();
    this.finishCollapseLayout();
  }

  private finishCollapseLayout(): void {
    if (this.isExpanded()) return;
    this.collapsing = false;
    this.removeAttribute('data-collapsing');
    this.removeAttribute('data-stack-in');
    this.removeAttribute('data-morphing');
    /* Sync layout attr before yield — Lit reflect is async; CSS needs it now. */
    for (const el of queryNavItemsForLayout(this)) {
      el.layout = 'vertical';
      el.setAttribute('layout', 'vertical');
      el.toggleAttribute('data-rail', true);
    }
    this.syncItemMorphFlags();
  }

  /**
   * Collapse flight — keep items horizontal for dual-label crossfade
   * (Android: fade expanded → fade collapsed, then ChangeBounds).
   * 'data-stack-in' releases the stack-label rise after one tucked paint.
   */
  private armCollapseSettle(): void {
    if (prefersReducedMotion()) {
      this.clearMorphFlags();
      this.syncItemLayout();
      return;
    }
    this.setAttribute('data-morphing', 'out');
    this.removeEventListener('transitionend', this.onWidthTransitionEnd);
    this.addEventListener('transitionend', this.onWidthTransitionEnd);
    this.clearCollapseTimer();
    this.collapseTimer = window.setTimeout(
      () => this.settleCollapse(),
      this.morphSettleMs(),
    );
    this.removeAttribute('data-stack-in');
    this.syncItemMorphFlags();
    void this.offsetWidth;
    requestAnimationFrame(() => {
      if (this.collapsing) {
        this.setAttribute('data-stack-in', '');
        this.syncItemMorphFlags();
      }
    });
  }

  /**
   * Expand flight — one continuum width spring + label crossfade.
   * Modal: overlay '.rail' width compact → overlay (host stays compact).
   * Standard/xr: host width spring. Do not await item paint before release.
   */
  private async armExpandMorph(): Promise<void> {
    this.clearMorphFlags();
    this.expanding = true;
    this.setAttribute('data-morphing', 'in');
    this.setAttribute('data-expanding', '');
    this.size = 'large';
    this.expanded = true;
    this.syncItemLayout();
    const modal = this.isModalLayout();
    if (prefersReducedMotion()) {
      this.syncFabMorph(false, false);
      this.settleExpand();
      return;
    }
    /* Modal: keep FAB square until overlay release (pill needs measured width). */
    this.syncFabMorph(!modal, modal);
    await this.updateComplete;
    void this.morphWidthSurface().offsetWidth;
    this.removeEventListener('transitionend', this.onWidthTransitionEnd);
    this.addEventListener('transitionend', this.onWidthTransitionEnd);
    this.clearCollapseTimer();
    this.collapseTimer = window.setTimeout(
      () => this.settleExpand(),
      this.morphSettleMs(),
    );
    requestAnimationFrame(() => {
      if (!this.isExpanded()) return;
      this.removeAttribute('data-expanding');
      this.syncItemMorphFlags();
      if (modal) this.syncFabMorph(true, false);
    });
    void this.waitNavItemsPainted();
  }

  /** Flip collapsed ↔ expanded (collapsible toggle). */
  private setExpanded(next: boolean): void {
    if (this.isExpanded() === next) return;
    if (!emitLifecycle(this, 'change-start', { source: 'user', expanded: next })) return;
    /* Authoritative expand/collapse — reducer tracks width after lifecycle OK. */
    this.applyNavRailEvent(
      next ? { type: 'expand' } : { type: 'collapse' },
      queryNavItems(this).length,
    );
    if (next) {
      void this.armExpandMorph();
    } else {
      /* Arm collapsing before size change so updated() skips vertical sync. */
      this.expanding = false;
      this.collapsing = true;
      this.removeAttribute('data-stack-in');
      this.removeAttribute('data-expanding');
      this.removeAttribute('data-morphing');
      /* Commit expanded paint, then flight to compact (continuous close). */
      void this.morphWidthSurface().offsetWidth;
      this.setAttribute('data-collapsing', '');
      /* Lock FAB from the still-expanded paint, then shrink the rail. */
      this.syncFabMorph(true, true);
      this.size = 'compact';
      this.expanded = false;
      if (this.mode === 'expanded') this.mode = 'compact';
      this.armCollapseSettle();
    }
    emitLifecycle(this, 'change-end', { source: 'user', expanded: next });
    this.emit('k3-expand', { expanded: next });
  }

  /** Reflect 'expanded' from resolved size (size/mode win). */
  private syncExpandedAttr(): void {
    const next = this.isExpanded();
    if (this.expanded !== next) this.expanded = next;
  }

  /** Mirror morph flags onto items (shadow CSS — no :host-context). */
  private syncItemMorphFlags(): void {
    const expanding = this.hasAttribute('data-expanding');
    const collapsing = this.hasAttribute('data-collapsing');
    const stackIn = this.hasAttribute('data-stack-in');
    for (const el of queryNavItemsForLayout(this)) {
      el.toggleAttribute('data-rail', true);
      el.toggleAttribute('data-expanding', expanding);
      el.toggleAttribute('data-collapsing', collapsing);
      el.toggleAttribute('data-stack-in', stackIn);
    }
  }

  private syncItemLayout(): void {
    const layout = this.resolvedSize() === 'large' ? 'horizontal' : 'vertical';
    /* Include data-nav-aux — excluded from selection, not from layout */
    for (const el of queryNavItemsForLayout(this)) {
      el.layout = layout;
      el.toggleAttribute('data-rail', true);
    }
    this.syncItemMorphFlags();
  }

  private applyActive(animate: boolean): void {
    this.arm?.cancel();
    this.arm = armNavActive(queryNavItems(this), this.active, animate);
  }

  private onClick = (e: Event): void => {
    const t = navItemFromEvent(e, this);
    if (!t) return;
    if (!emitLifecycle(this, 'change-start', { source: 'user' })) return;
    const items = queryNavItems(this);
    const idx = items.indexOf(t);
    if (idx < 0) return;
    const next = this.applyNavRailEvent({ type: 'select', index: idx }, items.length);
    if (next.active === this.active) return;
    this.active = next.active;
    emitLifecycle(this, 'change-end', { source: 'user', index: this.active });
    this.emit('k3-change', { index: this.active });
  };

  private onToggle = (e: Event): void => {
    e.stopPropagation();
    e.preventDefault();
    this.setExpanded(!this.isExpanded());
  };

  private syncFabSlot = (): void => {
    this.hasFab = hasSlot(this, 'fab');
    /* Animate only after boot — first paint must be instant compact/expanded */
    this.syncFabMorph(this.ready);
  };

  private syncTrailingSlot = (): void => {
    this.hasTrailing = hasSlot(this, 'trailing') || hasSlot(this, 'foot');
  };

  /** True for the extended FAB that owns the rail pill↔square morph. */
  private isRailMorphFab(el: HTMLElement): boolean {
    return el.localName === 'k3-extended-fab' || el.classList.contains('rail-fab-extended');
  }

  /**
   * Drive extended-FAB rail morph (pill ↔ square) via setRailCollapsed.
   * @param animate false on first paint so compact boot isn’t a flash morph
   * @param collapsed override — pass explicitly during expand/collapse flight
   *   before 'size' flips (FAB must measure while still painted expanded)
   */
  private syncFabMorph(animate = true, collapsed = !this.isExpanded()): void {
    for (const el of this.querySelectorAll<HTMLElement>(':scope > [slot="fab"]')) {
      if (!this.isRailMorphFab(el)) continue;
      const fab = el as HTMLElement & {
        setRailCollapsed?: (c: boolean, a?: boolean) => void;
      };
      if (typeof fab.setRailCollapsed === 'function') {
        fab.setRailCollapsed(collapsed, animate);
      } else {
        el.toggleAttribute('data-rail-collapsed', collapsed);
      }
    }
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('expanded') && !changed.has('size') && this.mode !== 'expanded') {
      this.size = this.expanded ? 'large' : 'compact';
    }
    if (changed.has('appearance') && !changed.has('layout') && this.appearance) {
      this.layout = this.appearance === 'spatial' ? 'xr' : this.appearance;
    }
    /* Accept layout="spatial" as an XR alias. */
    if (changed.has('layout') && (this.layout as string) === 'spatial') {
      this.layout = 'xr';
    }
  }

  override firstUpdated(): void {
    const marked = findMarkedNavIndex(queryNavItems(this));
    if (marked >= 0) this.active = marked;
    this.syncFabSlot();
    this.syncTrailingSlot();
    this.syncExpandedAttr();
    this.syncFabMorph(false);
    this.syncItemLayout();
    this.applyActive(true);
    this.ready = true;
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.ready) return;
    const sizeChanged =
      changed.has('size') || changed.has('mode') || changed.has('expanded');
    if (sizeChanged) {
      this.syncExpandedAttr();
      this.syncFabMorph();
      /* During collapse flight, keep horizontal so dual-label morph can run. */
      if (this.isExpanded() || !this.collapsing) this.syncItemLayout();
    }
    if (sizeChanged || changed.has('active')) {
      this.applyActive(changed.has('active'));
    }
  }

  override disconnectedCallback(): void {
    this.arm?.cancel();
    this.clearCollapseArm();
    super.disconnectedCallback();
  }

  override render() {
    const large = this.isExpanded();
    const chrome = this.resolvedLayout();
    const xr = chrome === 'xr';
    const fabPlacement = xr ? this.fabPlacement : 'contained';
    const spatialized = xr && fabPlacement === 'spatialized';
    const toggleLabel = large ? 'Collapse navigation' : 'Expand navigation';
    const toggle = this.collapsible
      ? html`<button
          type="button"
          class="toggle k3-state-layer"
          part="toggle"
          aria-label=${toggleLabel}
          aria-expanded=${large ? 'true' : 'false'}
          @click=${this.onToggle}
        >
          <span
            class="toggle-icon notranslate"
            translate="no"
            lang="zxx"
            data-k3-icon="menu_open"
            aria-hidden="true"
          ></span>
        </button>`
      : nothing;
    const destinations = html`
      <div
        class="destinations"
        part="destinations"
        data-position=${this.position}
      >
        <slot name="leading"></slot>
        <slot></slot>
      </div>
      <div
        class="trailing ${this.hasTrailing ? 'has' : ''}"
        part="trailing"
      >
        <slot name="trailing" @slotchange=${this.syncTrailingSlot}></slot>
        <slot name="foot" @slotchange=${this.syncTrailingSlot}></slot>
      </div>
    `;
    const fab = html`
      <div class="fab ${this.hasFab ? 'has' : ''}" part="fab">
        <slot name="fab" @slotchange=${this.syncFabSlot}></slot>
      </div>
    `;
    /* Spatialized: FAB orbiter above the pill; toggle stays inside the shell. */
    const body = spatialized
      ? html`${fab}<div class="xr-shell" part="xr-shell">${toggle}${destinations}</div>`
      : xr
        ? html`${toggle}${fab}<div class="xr-shell" part="xr-shell">${destinations}</div>`
        : html`${toggle}${fab}${destinations}`;
    return html`<nav
      class="rail"
      part="container"
      data-size=${this.resolvedSize()}
      data-layout=${chrome}
      data-appearance=${chrome}
      data-position=${this.position}
      data-fab-placement=${xr ? fabPlacement : nothing}
      @click=${this.onClick}
    >
      ${body}
    </nav>`;
  }
}
export default K3NavRail;

if (!customElements.get('k3-nav-rail')) {
  customElements.define('k3-nav-rail', K3NavRail);
}
