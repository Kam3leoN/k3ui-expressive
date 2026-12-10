import { html, nothing, type PropertyValues } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element, hasNamedSlot } from '../../core/index.js';
import {
  SpringAnimatable,
  springPhysics,
  type MotionSchemeName,
  type Spring,
} from '../../motion/index.js';
import {
  appBarScrollState,
  collapsedFraction,
  isScrolledUnder,
  scrollAppBar,
  settleTarget,
  twoRowsFrame,
  withHeight,
  withHeightOffset,
  type AppBarScrollBehavior,
  type AppBarScrollState,
} from '../../motion/app-bar-scroll.js';
import { hostReset } from '../_shared.js';
import {
  TopAppBarSpecs,
  isTwoRowsVariant,
  sizeToVariant,
  variantToSize,
  type AppBarAlign,
  type AppBarSize,
  type TopAppBarScrollBehavior,
  type TopAppBarTitleAlign,
  type TopAppBarVariant,
} from './top-app-bar.specs.js';
import { topAppBarStyles } from './top-app-bar.styles.js';

export type {
  AppBarAlign,
  AppBarSize,
  TopAppBarScrollBehavior,
  TopAppBarTitleAlign,
  TopAppBarVariant,
} from './top-app-bar.specs.js';
export { TopAppBarSpecs } from './top-app-bar.specs.js';

export type TopAppBarScrollTarget = HTMLElement | Window | Document;

const OFFSET = '--k3-top-app-bar-offset';
const EXPANDED_ROW = '--k3-top-app-bar-expanded-row';
const COLLAPSED_ALPHA = '--k3-top-app-bar-collapsed-title-opacity';
const EXPANDED_ALPHA = '--k3-top-app-bar-expanded-title-opacity';
const COLOR_FRACTION = '--k3-top-app-bar-color-fraction';

let offsetPropertyRegistered = false;
function registerOffsetProperty(): void {
  if (offsetPropertyRegistered) return;
  offsetPropertyRegistered = true;
  try {
    if (typeof CSS === 'undefined' || !('registerProperty' in CSS)) return;
    CSS.registerProperty({
      name: OFFSET,
      syntax: '<length>',
      inherits: true,
      initialValue: '0px',
    });
  } catch {
    /* Already registered. */
  }
}

/**
 * Material 3 Expressive Top app bar — small · center-aligned · medium/large
 * flexible · two-rows, with Compose scroll behaviors + default-effects snap
 * spring (m3epg / COMPONENT_SPEC §11).
 *
 * ```html
 * <k3-top-app-bar variant="medium-flexible" scroll-behavior="exit-until-collapsed">
 *   <k3-icon-button slot="leading" label="Menu">…</k3-icon-button>
 *   <span slot="headline">Inbox</span>
 *   <k3-icon-button slot="trailing" label="Search">…</k3-icon-button>
 * </k3-top-app-bar>
 * ```
 *
 * @see https://m3.material.io/components/top-app-bar/overview
 * @see https://m3epg.kyralabs.dev/components/top-app-bar/
 * @csspart container - The header / bar surface.
 * @csspart leading - Navigation slot.
 * @csspart trailing - Actions slot.
 * @csspart titles - Collapsed / single-row headline.
 * @csspart headline - Title.
 * @csspart subtitle - Subtitle.
 * @csspart expanded - Two-rows expanded row.
 * @csspart search - Optional search row under the bar.
 */
export class K3TopAppBar extends K3Element {
  static override styles = [hostReset, ...topAppBarStyles];

  /**
   * Expressive variant (Compose TopAppBar / CenterAligned / MediumFlexible /
   * LargeFlexible / TwoRows).
   */
  @property({ reflect: true }) variant: TopAppBarVariant =
    TopAppBarSpecs.defaultVariant;

  /**
   * Legacy size API — maps to variant.
   * @deprecated Prefer `variant`.
   */
  @property({ attribute: 'size', noAccessor: true })
  get size(): AppBarSize {
    return variantToSize(this.variant);
  }
  set size(v: AppBarSize) {
    const next = sizeToVariant(v === 'medium' || v === 'large' || v === 'small' ? v : 'small');
    if (this.align === 'center' && next === 'small') {
      this.variant = 'center-aligned';
    } else if (this.variant !== next) {
      this.variant = next;
    }
  }

  /**
   * Legacy title alignment — `center` forces center-aligned on small bars.
   * @deprecated Prefer `variant="center-aligned"` or `title-align`.
   */
  @property({ reflect: true }) align: AppBarAlign = 'start';

  /** Title horizontal alignment (any variant; center-aligned is always centered). */
  @property({ attribute: 'title-align', reflect: true })
  titleAlign: TopAppBarTitleAlign = TopAppBarSpecs.defaultTitleAlign;

  @property({ type: Boolean, reflect: true }) elevated = false;
  @property({ type: Boolean, reflect: true }) sticky = false;
  /**
   * Translucent surface + backdrop blur (HTML attribute: 'blur').
   * Named 'blurred' so it does not override 'HTMLElement.blur()'.
   */
  @property({ type: Boolean, reflect: true, attribute: 'blur' })
  blurred = false;

  /** Optional subtitle (all variants — small / center-aligned / flexible). */
  @property() subtitle = '';

  /**
   * Elevated / scrolled surface after content moves under the bar.
   * Driven by scroll behavior (pinned / single-row) — also settable manually.
   */
  @property({ type: Boolean, reflect: true }) scrolled = false;

  /**
   * Compose scroll behavior. Default `pinned`. Use `none` / `off` to disable.
   */
  @property({ attribute: 'scroll-behavior', reflect: true })
  scrollBehavior: TopAppBarScrollBehavior = TopAppBarSpecs.defaultScrollBehavior;

  /**
   * Scrollport for behaviors.
   * - 'auto' (default) — nearest scrollable ancestor, else window
   * - CSS selector / id — explicit target
   * - 'off' / 'manual' / 'none' — do not listen
   * - assign an `HTMLElement` | `Window` via the property
   */
  @property({ attribute: 'scroll-target' }) scrollTarget: string | TopAppBarScrollTarget =
    'auto';

  @state() private hasSearch = false;
  @state() private expandedTitle = '';
  @state() private expandedSubtitle = '';

  @query('.expanded') private expandedEl!: HTMLElement | null;
  @query('.bar > .headline') private collapsedHeadlineEl!: HTMLElement | null;
  @query('.expanded > .headline') private expandedHeadlineEl!: HTMLElement | null;

  private scrollEl: EventTarget | null = null;
  private lastScrollTop = 0;
  private scrollState: AppBarScrollState = appBarScrollState(64);
  private snapAnim = new SpringAnimatable(0, 1);
  private snapRaf = 0;
  private snapTarget: number | null = null;
  private resizeObs: ResizeObserver | null = null;
  private ariaHiddenCollapsed: boolean | null = null;
  /**
   * Flexible Collapsed/Expanded chip preview — drives heightOffset with the
   * snap spring without requiring a live scroll delta. Cleared on real scroll.
   */
  private collapsedPreview = false;
  /** Frozen expanded-row height for two-rows (avoid ResizeObserver collapse feedback). */
  private expandedRowHeight = 0;
  /** Frozen single-row bar height (same — shrink must not rewrite the limit). */
  private singleRowHeight = 0;

  private get twoRows(): boolean {
    return isTwoRowsVariant(this.variant);
  }

  private get effectiveBehavior(): AppBarScrollBehavior | 'none' {
    const raw = (this.scrollBehavior || 'pinned').trim().toLowerCase();
    if (raw === 'none' || raw === 'off' || raw === 'manual') return 'none';
    if (raw === 'enter-always' || raw === 'exit-until-collapsed' || raw === 'pinned') {
      return raw;
    }
    return 'pinned';
  }

  private get centerTitle(): boolean {
    return (
      this.variant === 'center-aligned' ||
      this.align === 'center' ||
      this.titleAlign === 'center'
    );
  }

  private reduceMotionActive(): boolean {
    if (typeof document === 'undefined') return false;
    if (document.documentElement.hasAttribute('data-k3-reduce-motion')) return true;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /** TopAppBarDefaults.snapAnimationSpec — default effects spring. */
  private snapSpringSpec(): Spring | null {
    if (this.reduceMotionActive()) return null;
    const raw =
      (typeof document !== 'undefined' &&
        document.documentElement.getAttribute('data-k3-motion')) ||
      'expressive';
    const scheme = (raw in springPhysics ? raw : 'expressive') as MotionSchemeName;
    return springPhysics[scheme].effects.default;
  }

  private collapsibleEl(): HTMLElement {
    return (this.twoRows ? this.expandedEl : this.renderRoot.querySelector('.bar')) as HTMLElement;
  }

  /** Fixée + two-rows: collapse expanded row, keep 64dp sticky. */
  private get pinnedCollapse(): boolean {
    return this.effectiveBehavior === 'pinned' && this.twoRows;
  }

  /** Expanded-row px (two-rows) — Flexible / Fixée / Non fixée collapse target. */
  private measureExpandedRowHeight(): number {
    const el = this.expandedEl;
    /* Sample only while fully expanded — shrink layout must not zero the limit. */
    if (el && this.scrollState.heightOffset === 0) {
      const h = el.offsetHeight;
      if (h > 8) this.expandedRowHeight = h;
    }
    if (this.expandedRowHeight > 8) {
      this.style.setProperty(EXPANDED_ROW, `${this.expandedRowHeight}px`);
      return this.expandedRowHeight;
    }
    const withSub = this.hasAttribute('data-subtitle');
    const expanded =
      this.variant === 'large-flexible'
        ? withSub
          ? TopAppBarSpecs.largeFlexibleWithSubtitleDp
          : TopAppBarSpecs.largeFlexibleExpandedDp
        : withSub
          ? TopAppBarSpecs.mediumFlexibleWithSubtitleDp
          : TopAppBarSpecs.mediumFlexibleExpandedDp;
    const fallback = Math.max(8, expanded - TopAppBarSpecs.collapsedHeightDp);
    this.style.setProperty(EXPANDED_ROW, `${fallback}px`);
    return fallback;
  }

  /**
   * Scroll heightOffsetLimit — single-row whole bar, or two-rows expanded row.
   * Révélé (enter-always) two-rows continues through the 64dp small bar.
   */
  private measureCollapsibleHeight(): number {
    if (this.twoRows) {
      const row = this.measureExpandedRowHeight();
      return this.effectiveBehavior === 'enter-always'
        ? row + TopAppBarSpecs.collapsedHeightDp
        : row;
    }
    this.style.removeProperty(EXPANDED_ROW);
    if (this.scrollState.heightOffset === 0) {
      const h = this.renderRoot.querySelector('.bar')?.offsetHeight || 0;
      if (h > 8) this.singleRowHeight = h;
    }
    if (this.singleRowHeight > 8) return this.singleRowHeight;
    return TopAppBarSpecs.collapsedHeightDp;
  }

  /** Height offset drives layout (collapse / hide), including Fixée two-rows. */
  private heightMoves(): boolean {
    if (this.collapsedPreview) return true;
    const b = this.effectiveBehavior;
    if (b === 'none') return false;
    if (b === 'pinned') return this.twoRows;
    return true;
  }

  /**
   * Map Compose behavior → CSS data-scroll-behavior.
   * Fixée two-rows + Flexible preview reuse exit-until-collapsed grid shrink.
   */
  private syncScrollPaintAttr(): void {
    const b = this.effectiveBehavior;
    if (this.collapsedPreview) {
      if (b === 'enter-always' || b === 'exit-until-collapsed') {
        this.setAttribute('data-scroll-behavior', b);
      } else {
        this.setAttribute('data-scroll-behavior', 'exit-until-collapsed');
      }
      return;
    }
    if (b === 'none') {
      this.removeAttribute('data-scroll-behavior');
      return;
    }
    if (this.pinnedCollapse) {
      this.setAttribute('data-scroll-behavior', 'exit-until-collapsed');
      return;
    }
    this.setAttribute('data-scroll-behavior', b);
  }

  /** 0 = expanded · 1 = small-bar collapsed (title crossfade). */
  private twoRowsCollapsedFraction(): number {
    if (!this.heightMoves() && this.effectiveBehavior !== 'pinned') return 0;
    if (this.effectiveBehavior === 'enter-always') {
      const row = this.expandedRowHeight > 8 ? this.expandedRowHeight : 1;
      return Math.min(1, Math.max(0, -this.scrollState.heightOffset / row));
    }
    return collapsedFraction(this.scrollState);
  }

  private paintScrollVars(): void {
    const moves = this.heightMoves();
    const under = isScrolledUnder(this.scrollState);
    this.toggleAttribute('data-scrolled', under);
    if (!this.elevated && under !== this.scrolled) {
      this.scrolled = under;
    }
    if (moves) {
      this.style.setProperty(OFFSET, `${this.scrollState.heightOffset}px`);
    } else {
      this.style.removeProperty(OFFSET);
    }
    if (this.twoRows) {
      const frame = twoRowsFrame(this.twoRowsCollapsedFraction());
      this.style.setProperty(COLLAPSED_ALPHA, String(frame.collapsedTitleAlpha));
      this.style.setProperty(EXPANDED_ALPHA, String(frame.expandedTitleAlpha));
      this.style.setProperty(COLOR_FRACTION, String(frame.containerColorFraction));
      this.syncAriaHidden(frame.collapsedTitleHidden);
    } else {
      this.style.removeProperty(COLLAPSED_ALPHA);
      this.style.removeProperty(EXPANDED_ALPHA);
      this.style.removeProperty(COLOR_FRACTION);
    }
  }

  private paintStaticTwoRows(): void {
    if (!this.twoRows) return;
    const frame = twoRowsFrame(0);
    this.style.setProperty(COLLAPSED_ALPHA, String(frame.collapsedTitleAlpha));
    this.style.setProperty(EXPANDED_ALPHA, String(frame.expandedTitleAlpha));
    this.style.setProperty(COLOR_FRACTION, String(frame.containerColorFraction));
    this.syncAriaHidden(frame.collapsedTitleHidden);
  }

  /** Hand Flexible preview back to live scroll (Non fixée / Révélé). */
  private releaseCollapsedPreview(): void {
    if (!this.collapsedPreview) return;
    this.collapsedPreview = false;
    this.scrollState = withHeight(this.scrollState, this.measureCollapsibleHeight());
    this.syncScrollPaintAttr();
  }

  private syncAriaHidden(collapsedHidden: boolean): void {
    if (this.ariaHiddenCollapsed === collapsedHidden) return;
    this.ariaHiddenCollapsed = collapsedHidden;
    const collapsed = this.collapsedHeadlineEl;
    const expanded = this.expandedHeadlineEl;
    if (!collapsed || !expanded) return;
    if (collapsedHidden) {
      expanded.removeAttribute('aria-hidden');
      collapsed.setAttribute('aria-hidden', 'true');
    } else {
      collapsed.removeAttribute('aria-hidden');
      expanded.setAttribute('aria-hidden', 'true');
    }
  }

  private stopSnap(): void {
    if (this.snapRaf) {
      cancelAnimationFrame(this.snapRaf);
      this.snapRaf = 0;
    }
    this.snapTarget = null;
  }

  private snapTo(to: number): void {
    this.stopSnap();
    const from = this.scrollState.heightOffset;
    const spec = this.snapSpringSpec();
    if (spec === null || from === to) {
      this.scrollState = withHeightOffset(this.scrollState, to);
      this.snapAnim.snapTo(to);
      this.paintScrollVars();
      return;
    }
    this.snapTarget = to;
    /* Sample with performance.now() — jsdom rAF timestamps do not share that origin. */
    this.snapAnim.animateTo(to, spec, performance.now());
    const tick = (): void => {
      const value = this.snapAnim.sample(performance.now());
      this.scrollState = withHeightOffset(this.scrollState, value);
      this.paintScrollVars();
      if (this.snapAnim.isRunning) {
        this.snapRaf = requestAnimationFrame(tick);
      } else {
        this.snapRaf = 0;
        this.snapTarget = null;
        this.scrollState = withHeightOffset(this.scrollState, to);
        this.paintScrollVars();
      }
    };
    this.snapRaf = requestAnimationFrame(tick);
  }

  private settle(): void {
    const moves = this.heightMoves() && !this.collapsedPreview;
    if (!moves || this.snapTarget !== null) return;
    const to = settleTarget(this.scrollState);
    if (to !== null) this.snapTo(to);
  }

  private settleTimer = 0;
  private scheduleSettle(): void {
    if (this.settleTimer) window.clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(() => {
      this.settleTimer = 0;
      this.settle();
    }, 80);
  }

  private readScrollTop(): number {
    const el = this.scrollEl;
    if (!el) return 0;
    if (el === window || el === document || el === document.documentElement || el === document.body) {
      return window.scrollY || document.documentElement.scrollTop || 0;
    }
    return (el as HTMLElement).scrollTop || 0;
  }

  private onScroll = (): void => {
    const behavior = this.effectiveBehavior;
    if (behavior === 'none') return;
    const top = this.readScrollTop();
    const delta = this.lastScrollTop - top;
    this.lastScrollTop = top;

    if (delta !== 0) this.releaseCollapsedPreview();

    const opts = { pinnedCollapse: this.pinnedCollapse };
    if (this.snapTarget === 0 && delta >= 0) {
      this.scrollState = scrollAppBar(this.scrollState, 'pinned', top, delta, opts);
    } else {
      this.stopSnap();
      this.scrollState = scrollAppBar(this.scrollState, behavior, top, delta, opts);
    }
    this.paintScrollVars();
    if (behavior !== 'pinned' || this.pinnedCollapse) this.scheduleSettle();
  };

  private findScrollParent(): Element | Window {
    let node: Element | null = this.parentElement;
    while (node) {
      const style = getComputedStyle(node);
      const oy = style.overflowY;
      if (
        (oy === 'auto' || oy === 'scroll' || oy === 'overlay') &&
        node.scrollHeight > node.clientHeight + 1
      ) {
        return node;
      }
      node = node.parentElement;
    }
    return window;
  }

  private resolveScrollTarget(): EventTarget | null {
    const raw = this.scrollTarget;
    if (raw && typeof raw !== 'string') return raw;
    const s = (typeof raw === 'string' ? raw : 'auto').trim();
    if (!s || s === 'off' || s === 'manual' || s === 'none') return null;
    if (s === 'auto' || s === 'document' || s === 'window') {
      return s === 'document' || s === 'window' ? window : this.findScrollParent();
    }
    try {
      return document.getElementById(s) || document.querySelector(s);
    } catch {
      return null;
    }
  }

  private detachScrollListeners(): void {
    this.scrollEl?.removeEventListener('scroll', this.onScroll);
    this.scrollEl = null;
    this.stopSnap();
    if (this.settleTimer) {
      window.clearTimeout(this.settleTimer);
      this.settleTimer = 0;
    }
    this.resizeObs?.disconnect();
    this.resizeObs = null;
  }

  private bindScroll(): void {
    /* Preserve offset across remount (subtitle / variant) so the spring survives. */
    const prevOffset = this.scrollState.heightOffset;
    const keepPreview = this.collapsedPreview;
    this.detachScrollListeners();
    this.collapsedPreview = keepPreview;
    const behavior = this.effectiveBehavior;

    if (behavior === 'none') {
      if (!keepPreview) {
        this.syncScrollPaintAttr();
        this.paintStaticTwoRows();
      }
      return;
    }

    const target = this.resolveScrollTarget();
    if (!target) {
      if (!keepPreview) this.syncScrollPaintAttr();
      return;
    }

    this.scrollEl = target;
    this.syncScrollPaintAttr();
    this.lastScrollTop = this.readScrollTop();
    /* Keep frozen metrics mid-preview so remount does not clip the spring. */
    if (!keepPreview) {
      this.expandedRowHeight = 0;
      this.singleRowHeight = 0;
    }
    const height = this.measureCollapsibleHeight();
    this.scrollState = withHeightOffset(
      appBarScrollState(height),
      keepPreview ? prevOffset : 0,
    );
    this.scrollState = scrollAppBar(this.scrollState, behavior, this.lastScrollTop, 0, {
      pinnedCollapse: this.pinnedCollapse,
    });
    target.addEventListener('scroll', this.onScroll, { passive: true });
    this.paintScrollVars();

    if (typeof ResizeObserver !== 'undefined') {
      const collapsible = this.collapsibleEl();
      this.resizeObs = new ResizeObserver(() => {
        const next = this.measureCollapsibleHeight();
        if (next > 8) {
          this.scrollState = withHeight(this.scrollState, next);
          this.paintScrollVars();
        }
      });
      if (collapsible) this.resizeObs.observe(collapsible);
    }
  }

  private unbindScroll(): void {
    this.detachScrollListeners();
    this.collapsedPreview = false;
    this.removeAttribute('data-scroll-behavior');
    this.removeAttribute('data-scrolled');
    for (const p of [OFFSET, EXPANDED_ROW, COLLAPSED_ALPHA, EXPANDED_ALPHA, COLOR_FRACTION]) {
      this.style.removeProperty(p);
    }
  }

  private onFocusIn = (e: FocusEvent): void => {
    if (!this.heightMoves() || this.scrollState.heightOffset === 0) return;
    const expanded = this.expandedEl;
    const inside = !expanded || expanded.contains(e.target as Node);
    if (inside) this.snapTo(0);
  };

  private syncSlots = (): void => {
    this.hasSearch = hasNamedSlot(this, 'search');
    /* Compose / m3epg: nav + action icons are standard — coerce unset variants. */
    for (const btn of this.querySelectorAll(':scope > k3-icon-button')) {
      if (!btn.hasAttribute('variant')) btn.setAttribute('variant', 'standard');
    }
    this.syncExpandedCopy();
  };

  /**
   * Re-read slotted headline / subtitle into the expanded row.
   * Call after mutating slotted text (textContent alone does not fire slotchange).
   */
  refreshTitles(): void {
    this.syncExpandedCopy();
    /* Title / subtitle text can change metrics — remasure on next collapse paint. */
    this.expandedRowHeight = 0;
  }

  /**
   * Programmatic collapse / expand (Flexible chips) with
   * TopAppBarDefaults.snapAnimationSpec. Targets the small-bar state — never
   * the fully-hidden Révélé end. Live scroll clears the preview on delta.
   */
  setCollapsed(collapsed: boolean, opts?: { animate?: boolean }): void {
    if (!this.twoRows) {
      this.clearCollapsedPreview();
      return;
    }

    const from = this.scrollState.heightOffset;
    /* Remasure only while fully expanded — collapsed clip freezes a short row. */
    if (from === 0) {
      this.expandedRowHeight = 0;
      this.style.removeProperty(EXPANDED_ROW);
    }

    this.collapsedPreview = true;
    const row = this.measureExpandedRowHeight();
    this.scrollState = withHeight(
      { ...this.scrollState, heightOffset: from },
      this.measureCollapsibleHeight(),
    );
    this.snapAnim.snapTo(from);
    this.syncScrollPaintAttr();
    this.paintScrollVars();

    const to = collapsed ? -row : 0;
    if (opts?.animate === false || from === to) {
      this.stopSnap();
      this.scrollState = withHeightOffset(this.scrollState, to);
      this.snapAnim.snapTo(to);
      this.paintScrollVars();
      return;
    }
    this.snapTo(to);
  }

  /** Clear Flexible preview and restore expanded (or live scroll) paint. */
  clearCollapsedPreview(): void {
    this.stopSnap();
    this.collapsedPreview = false;
    this.scrollState = withHeightOffset(this.scrollState, 0);
    this.snapAnim.snapTo(0);
    this.syncScrollPaintAttr();
    if (this.twoRows && this.effectiveBehavior === 'none') {
      this.style.removeProperty(OFFSET);
      this.paintStaticTwoRows();
      return;
    }
    if (this.scrollEl && this.effectiveBehavior !== 'none') {
      this.scrollState = withHeight(this.scrollState, this.measureCollapsibleHeight());
      this.scrollState = scrollAppBar(
        this.scrollState,
        this.effectiveBehavior,
        this.readScrollTop(),
        0,
        { pinnedCollapse: this.pinnedCollapse },
      );
    }
    this.paintScrollVars();
  }

  /** Mirror headline / subtitle into the expanded row (Compose title(expanded)). */
  private syncExpandedCopy(): void {
    let title = '';
    let sub = '';
    if (this.twoRows) {
      if (!hasNamedSlot(this, 'expanded-headline')) {
        const nodes = [
          ...this.querySelectorAll(':scope > [slot="headline"]'),
          ...[...this.childNodes].filter(
            (n) =>
              n.nodeType === Node.TEXT_NODE ||
              (n instanceof HTMLElement && !n.hasAttribute('slot')),
          ),
        ];
        title = nodes
          .map((n) => n.textContent || '')
          .join('')
          .trim();
      }
      if (!hasNamedSlot(this, 'expanded-subtitle')) {
        if (this.subtitle) sub = this.subtitle;
        else if (hasNamedSlot(this, 'subtitle')) {
          sub = (this.querySelector(':scope > [slot="subtitle"]')?.textContent || '').trim();
        }
      }
    }
    if (title !== this.expandedTitle) this.expandedTitle = title;
    if (sub !== this.expandedSubtitle) this.expandedSubtitle = sub;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    registerOffsetProperty();
    this.addEventListener('slotchange', this.syncSlots, true);
    this.addEventListener('focusin', this.onFocusIn);
    queueMicrotask(() => {
      this.syncSlots();
      this.bindScroll();
    });
  }

  override disconnectedCallback(): void {
    this.removeEventListener('slotchange', this.syncSlots, true);
    this.removeEventListener('focusin', this.onFocusIn);
    this.unbindScroll();
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    this.syncSlots();
    this.bindScroll();
    if (this.twoRows) {
      this.collapsedHeadlineEl?.setAttribute('aria-hidden', 'true');
    }
  }

  override willUpdate(changed: PropertyValues): void {
    const hasSubtitle = !!this.subtitle || this.hasSlot('subtitle');
    this.toggleAttribute('data-subtitle', hasSubtitle);
    this.toggleAttribute('data-two-rows', this.twoRows);
    if (changed.has('align') && this.align === 'center' && this.variant === 'small') {
      this.variant = 'center-aligned';
    }
    /* Single host flag for CSS — survives align / title-align / variant center-aligned. */
    this.setAttribute('data-title-align', this.centerTitle ? 'center' : 'start');
    if (changed.has('variant') || changed.has('subtitle')) {
      this.syncExpandedCopy();
    }
  }

  override updated(changed: PropertyValues): void {
    if (
      changed.has('scrollTarget') ||
      changed.has('scrollBehavior') ||
      changed.has('variant') ||
      changed.has('subtitle')
    ) {
      /* Subtitle toggles Compose expandedHeight (112↔136 / 120↔152) — remount scroll. */
      if (changed.has('subtitle') || changed.has('variant')) {
        this.expandedRowHeight = 0;
      }
      /* Defer so property writes from paintScrollVars are not mid-update. */
      queueMicrotask(() => this.bindScroll());
    }
  }

  override render() {
    const hasSubtitle = !!this.subtitle || this.hasSlot('subtitle');
    const two = this.twoRows;
    const center = this.centerTitle;
    return html`
      <header
        class=${classMap({
          bar: true,
          'bar--center': center,
          'bar--two-rows': two,
        })}
        part="container"
      >
        <div class="navigation" part="leading">
          <slot name="leading" @slotchange=${this.syncSlots}></slot>
        </div>
        <div
          class="headline"
          part="titles"
          aria-hidden=${two ? 'true' : nothing}
        >
          <div class="title" part="headline">
            <slot name="headline" @slotchange=${this.syncSlots}></slot>
            <slot @slotchange=${this.syncSlots}></slot>
          </div>
          <div class=${classMap({ subtitle: true, has: hasSubtitle })} part="subtitle">
            ${this.subtitle || nothing}<slot name="subtitle" @slotchange=${this.syncSlots}></slot>
          </div>
        </div>
        <div class="actions" part="trailing">
          <slot name="trailing" @slotchange=${this.syncSlots}></slot>
        </div>
        ${two
          ? html`<div class="expanded" part="expanded">
              <div class="headline">
                <div class="title">
                  ${hasNamedSlot(this, 'expanded-headline')
                    ? html`<slot name="expanded-headline"></slot>`
                    : html`<span class="title-text">${this.expandedTitle}</span>`}
                </div>
                <div
                  class=${classMap({
                    subtitle: true,
                    has: !!(
                      this.expandedSubtitle || hasNamedSlot(this, 'expanded-subtitle')
                    ),
                  })}
                >
                  ${hasNamedSlot(this, 'expanded-subtitle')
                    ? html`<slot name="expanded-subtitle"></slot>`
                    : this.expandedSubtitle
                      ? html`<span class="subtitle-text">${this.expandedSubtitle}</span>`
                      : nothing}
                </div>
              </div>
            </div>`
          : nothing}
      </header>
      <div class=${classMap({ search: true, has: this.hasSearch })} part="search">
        <slot name="search" @slotchange=${this.syncSlots}></slot>
      </div>
    `;
  }
}
export default K3TopAppBar;

if (!customElements.get('k3-top-app-bar')) {
  customElements.define('k3-top-app-bar', K3TopAppBar);
}
