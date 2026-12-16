import { html, nothing, type PropertyValues } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element, hasNamedSlot, observeResize } from '../../core/index.js';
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
import {
  createTopAppBarState,
  reduceTopAppBar,
  type TopAppBarEvent,
  type TopAppBarState,
} from './top-app-bar.state.js';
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
const TITLE_GAP = '--k3-top-app-bar-title-gap';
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

/** The page itself scrolls (window / document / root / body as scroll target). */
function isDocumentScroller(el: EventTarget): boolean {
  return (
    el === window || el === document || el === document.documentElement || el === document.body
  );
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
 * Compose-port layers: `top-app-bar.state.ts` · `top-app-bar.tokens.ts`
 * (androidx @ a5e8974a91cf — AppBar.kt / AppBar*Tokens).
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
 * @cssprop --k3-shell-chrome-inset-start — permanent drawer / explicit start chrome on the bar row
 * @cssprop --k3-shell-rail-inline-size — collapsed rail width (≥600); not merged with pad-inline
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

  /**
   * Material 3 Expressive option: the container stays transparent on scroll
   * and the icon buttons take a container fill so they float above the
   * content (`--k3-top-app-bar-floating-button-container` / `-color`).
   */
  @property({ type: Boolean, reflect: true }) transparent = false;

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
  /** Tied settle near the top: scrolls the content with the bar (see settleByScrolling). */
  private scrollSnapAnim = new SpringAnimatable(0, 1);
  private scrollSnapRaf = 0;
  /**
   * A finger / primary mouse button is down on the scroller. Compose settles
   * in onPostFling — after the drag is released and its fling has ended —
   * so the settle waits for the release (touchend / pointerup).
   */
  private touchActive = false;
  private mouseActive = false;
  private unobserveRo: (() => void) | null = null;
  /** Two-rows: observes the expanded headline's natural size (wrapping, fonts, text). */
  private unobserveLayout: (() => void) | null = null;
  private observedHeadline: HTMLElement | null = null;
  private ariaHiddenCollapsed: boolean | null = null;
  /**
   * Flexible Collapsed/Expanded chip preview — drives heightOffset with the
   * snap spring without requiring a live scroll delta. Cleared on real scroll.
   */
  private collapsedPreview = false;
  /** Last measured expanded-row height (two-rows). */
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

  private topAppBarSnapshot(
    behavior: AppBarScrollBehavior = 'pinned',
  ): TopAppBarState {
    return createTopAppBarState(64, {
      scroll: this.scrollState,
      behavior,
      pinnedCollapse: false,
    });
  }

  /**
   * Applies one scroll / settle transition from {@link reduceTopAppBar}.
   * @param e - Event for the reducer.
   * @param behavior - Active scroll behavior.
   */
  private applyTopAppBarEvent(
    e: TopAppBarEvent,
    behavior: AppBarScrollBehavior = 'pinned',
  ): TopAppBarState {
    const next = reduceTopAppBar(this.topAppBarSnapshot(behavior), e);
    this.scrollState = next.scroll;
    return next;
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
    return (
      this.twoRows ? this.expandedHeadlineEl : this.renderRoot.querySelector('.bar')
    ) as HTMLElement;
  }

  /** Spec row + title bottom padding resolved from the CSS tokens (px); null without layout. */
  private specMetrics(): { row: number; padding: number } | null {
    const metrics = this.renderRoot.querySelector<HTMLElement>('.metrics');
    if (!metrics) return null;
    const row = metrics.offsetHeight;
    if (!(row > 0)) return null;
    return { row, padding: metrics.offsetWidth };
  }

  /** Compose expandedHeight − collapsedHeight when layout is unavailable (SSR / tests). */
  private specRowFallback(): number {
    const withSub = this.hasAttribute('data-subtitle');
    const expanded =
      this.variant === 'large-flexible'
        ? withSub
          ? TopAppBarSpecs.largeFlexibleWithSubtitleDp
          : TopAppBarSpecs.largeFlexibleExpandedDp
        : withSub
          ? TopAppBarSpecs.mediumFlexibleWithSubtitleDp
          : TopAppBarSpecs.mediumFlexibleExpandedDp;
    return Math.max(8, expanded - TopAppBarSpecs.collapsedHeightDp);
  }

  /** Baseline marker of the last visible expanded line (subtitle, else title). */
  private lastBaselineProbe(): HTMLElement | null {
    const root = this.renderRoot;
    return (root.querySelector('.expanded .subtitle.has .baseline-probe') ??
      root.querySelector('.expanded .title .baseline-probe')) as HTMLElement | null;
  }

  /**
   * Expanded-row height + bottom title gap — Compose TopAppBarLayout with
   * Arrangement.Bottom: the row is max(spec row, headline) so wrapped titles
   * grow the bar, and the last baseline sits titleBottomPadding above the
   * bottom when it fits (less when it does not, never below the row).
   * Measured from the headline's natural size — never from the row itself —
   * so a previous measurement cannot feed back (subtitle / size changes).
   */
  private measureExpandedRowHeight(): number {
    const headline = this.expandedHeadlineEl;
    const spec = this.specMetrics();
    const content = headline?.offsetHeight ?? 0;
    if (!headline || !spec || !(content > 0)) {
      /* No layout (detached, display:none, jsdom): spec row, CSS gap fallback. */
      const fallback = this.specRowFallback();
      this.expandedRowHeight = fallback;
      this.style.setProperty(EXPANDED_ROW, `${fallback}px`);
      this.style.removeProperty(TITLE_GAP);
      return fallback;
    }
    const rect = headline.getBoundingClientRect();
    /* Rects are transformed (scaled previews, zoom) — bring them back to layout px. */
    const scale = rect.height > 0 ? rect.height / content : 1;
    const probe = this.lastBaselineProbe();
    const baseline = probe ? (probe.getBoundingClientRect().top - rect.top) / scale : content;
    const row = Math.max(spec.row, content);
    const gap =
      spec.padding > 0
        ? Math.max(0, Math.min(row - content, spec.padding - (content - baseline)))
        : 0;
    this.expandedRowHeight = row;
    this.style.setProperty(EXPANDED_ROW, `${row}px`);
    this.style.setProperty(TITLE_GAP, `${gap}px`);
    return row;
  }

  /**
   * Scroll heightOffsetLimit — single-row whole 64dp row, or the two-rows
   * expanded row (the small bar always stays, Compose TwoRowsTopAppBar).
   */
  private measureCollapsibleHeight(): number {
    if (this.twoRows) return this.measureExpandedRowHeight();
    this.style.removeProperty(EXPANDED_ROW);
    this.style.removeProperty(TITLE_GAP);
    if (this.scrollState.heightOffset === 0) {
      const bar = this.renderRoot.querySelector<HTMLElement>('.bar');
      if (bar) {
        /* The top window inset is not collapsible (Compose pads it outside). */
        const inset = parseFloat(getComputedStyle(bar).paddingTop) || 0;
        const h = bar.offsetHeight - inset;
        if (h > 8) this.singleRowHeight = h;
      }
    }
    if (this.singleRowHeight > 8) return this.singleRowHeight;
    return TopAppBarSpecs.collapsedHeightDp;
  }

  /** Height offset drives layout (collapse / hide); pinned never moves (Compose). */
  private heightMoves(): boolean {
    if (this.collapsedPreview) return true;
    const b = this.effectiveBehavior;
    return b === 'enter-always' || b === 'exit-until-collapsed';
  }

  /**
   * Map Compose behavior → CSS data-scroll-behavior.
   * Flexible Collapsed/Expanded preview reuses the exit-until-collapsed shrink.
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
    this.setAttribute('data-scroll-behavior', b);
  }

  /** 0 = expanded · 1 = small-bar collapsed (title crossfade). */
  private twoRowsCollapsedFraction(): number {
    return this.heightMoves() ? collapsedFraction(this.scrollState) : 0;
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
      /*
       * Collapsing bars lerp with the collapsed fraction (Compose); a pinned
       * flexible bar stays expanded and fills once content is under it, like
       * every app bar (Material 3 scroll state: flat → surface container).
       */
      const color = moves ? frame.containerColorFraction : under ? 1 : 0;
      this.style.setProperty(COLOR_FRACTION, String(color));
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
    /* Still dragging (finger / scrollbar thumb held): the release settles. */
    if (this.touchActive || this.mouseActive) return;
    const moves = this.heightMoves() && !this.collapsedPreview;
    if (!moves || this.snapTarget !== null || this.scrollSnapRaf) return;
    const to = settleTarget(this.scrollState);
    if (to === null) return;
    if (this.settleByScrolling(to)) return;
    this.snapTo(to);
  }

  private stopScrollSnap(): void {
    if (this.scrollSnapRaf) {
      cancelAnimationFrame(this.scrollSnapRaf);
      this.scrollSnapRaf = 0;
    }
  }

  private maxScrollTop(): number {
    const el = this.scrollEl;
    if (!el) return 0;
    if (isDocumentScroller(el)) {
      const root = document.scrollingElement || document.documentElement;
      return Math.max(0, root.scrollHeight - window.innerHeight);
    }
    const node = el as HTMLElement;
    return Math.max(0, node.scrollHeight - node.clientHeight);
  }

  private scrollContentTo(top: number): void {
    const el = this.scrollEl;
    if (!el) return;
    const opts: ScrollToOptions = { top, behavior: 'instant' };
    if (isDocumentScroller(el)) {
      window.scrollTo(opts);
      return;
    }
    const node = el as HTMLElement;
    if (typeof node.scrollTo === 'function') node.scrollTo(opts);
    else node.scrollTop = top;
  }

  /**
   * Near the top the collapse is tied to the content offset (always for
   * exit-until-collapsed, until the first upward scroll for enter-always),
   * so the bar cannot settle on its own without the content drifting under
   * it. Settle by scrolling the content to the matching end (top → expanded,
   * collapse distance → collapsed) with the same default-effects spring: the
   * content follows the bar like Compose's nested scroll. The user taking
   * over the scroll cancels it. Untied (enter-always mid-list) → bar snap.
   */
  private settleByScrolling(to: number): boolean {
    if (!this.scrollEl) return false;
    const top = this.readScrollTop();
    const limit = -this.scrollState.heightOffsetLimit;
    if (!(limit > 0) || !(top > 0 && top < limit)) return false;
    /* Only while tied (bar offset == −content offset). */
    if (Math.abs(top + this.scrollState.heightOffset) > 1) return false;
    const target = to === 0 ? 0 : limit;
    /* Content too short to collapse fully: stay tied where it is (no jump, no loop). */
    if (target > this.maxScrollTop() + 0.5) return true;
    const spec = this.snapSpringSpec();
    this.stopScrollSnap();
    if (spec === null) {
      this.scrollContentTo(target);
      return true;
    }
    this.scrollSnapAnim.snapTo(top);
    this.scrollSnapAnim.animateTo(target, spec, performance.now());
    let expected = top;
    const tick = (): void => {
      if (Math.abs(this.readScrollTop() - expected) > 1.5) {
        this.scrollSnapRaf = 0;
        return;
      }
      const value = this.scrollSnapAnim.sample(performance.now());
      const running = this.scrollSnapAnim.isRunning;
      expected = running ? value : target;
      this.scrollContentTo(expected);
      this.scrollSnapRaf = running ? requestAnimationFrame(tick) : 0;
    };
    this.scrollSnapRaf = requestAnimationFrame(tick);
    return true;
  }

  private settleTimer = 0;
  private scheduleSettle(): void {
    if (this.settleTimer) window.clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(() => {
      this.settleTimer = 0;
      this.settle();
    }, 80);
  }

  /**
   * Content offset clamped to the scrollable range. Elastic overscroll
   * (iOS / macOS rubber-banding reports < 0 at the top, > max at the bottom)
   * is not content movement — Compose's nested scroll never receives
   * overscroll — so the bounce must not tint the bar (scrolled-under) nor
   * collapse / reveal it. The upper bound needs a laid-out scroller.
   */
  private readScrollTop(): number {
    const el = this.scrollEl;
    if (!el) return 0;
    let top: number;
    let laidOut: boolean;
    if (isDocumentScroller(el)) {
      top = window.scrollY || document.documentElement.scrollTop || 0;
      laidOut = (document.scrollingElement || document.documentElement).scrollHeight > 0;
    } else {
      top = (el as HTMLElement).scrollTop || 0;
      laidOut = (el as HTMLElement).scrollHeight > 0;
    }
    if (!(top > 0)) return 0;
    if (laidOut) return Math.min(top, this.maxScrollTop());
    return top;
  }

  private onTouchStart = (): void => {
    this.touchActive = true;
    /* A new drag takes over: stop the content settle (Compose cancels the snap). */
    this.stopScrollSnap();
  };

  private onTouchEnd = (e: TouchEvent): void => {
    this.touchActive = (e.touches?.length ?? 0) > 0;
    /* Momentum scroll events that follow push the settle back again. */
    if (!this.touchActive) this.scheduleSettle();
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    this.mouseActive = true;
    this.stopScrollSnap();
    window.addEventListener('pointerup', this.onPointerRelease, true);
    window.addEventListener('pointercancel', this.onPointerRelease, true);
  };

  private onPointerRelease = (): void => {
    window.removeEventListener('pointerup', this.onPointerRelease, true);
    window.removeEventListener('pointercancel', this.onPointerRelease, true);
    if (!this.mouseActive) return;
    this.mouseActive = false;
    this.scheduleSettle();
  };

  private onScroll = (): void => {
    const behavior = this.effectiveBehavior;
    if (behavior === 'none') return;
    const top = this.readScrollTop();
    const delta = this.lastScrollTop - top;
    this.lastScrollTop = top;

    /* Pinned has no scroll-driven height: a Flexible preview survives scrolling. */
    if (delta !== 0 && behavior !== 'pinned') this.releaseCollapsedPreview();

    if (this.snapTarget === 0 && delta >= 0) {
      this.applyTopAppBarEvent(
        { type: 'scroll', scrollTop: top, delta },
        'pinned',
      );
    } else {
      this.stopSnap();
      this.applyTopAppBarEvent(
        { type: 'scroll', scrollTop: top, delta },
        behavior,
      );
    }
    this.paintScrollVars();
    if (behavior !== 'pinned') this.scheduleSettle();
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
    const el = this.scrollEl;
    el?.removeEventListener('scroll', this.onScroll);
    el?.removeEventListener('touchstart', this.onTouchStart);
    el?.removeEventListener('touchend', this.onTouchEnd as EventListener);
    el?.removeEventListener('touchcancel', this.onTouchEnd as EventListener);
    el?.removeEventListener('pointerdown', this.onPointerDown as EventListener);
    window.removeEventListener('pointerup', this.onPointerRelease, true);
    window.removeEventListener('pointercancel', this.onPointerRelease, true);
    this.touchActive = false;
    this.mouseActive = false;
    this.scrollEl = null;
    this.stopSnap();
    this.stopScrollSnap();
    if (this.settleTimer) {
      window.clearTimeout(this.settleTimer);
      this.settleTimer = 0;
    }
    this.unobserveRo?.();
    this.unobserveRo = null;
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
    this.scrollState = scrollAppBar(this.scrollState, behavior, this.lastScrollTop, 0);
    target.addEventListener('scroll', this.onScroll, { passive: true });
    /* Settle after the drag is released (touch on phones / tablets, scrollbar thumb). */
    target.addEventListener('touchstart', this.onTouchStart, { passive: true });
    target.addEventListener('touchend', this.onTouchEnd as EventListener, { passive: true });
    target.addEventListener('touchcancel', this.onTouchEnd as EventListener, { passive: true });
    target.addEventListener('pointerdown', this.onPointerDown as EventListener, { passive: true });
    this.paintScrollVars();

    /* Two-rows metrics follow the expanded headline (syncLayoutObserver). */
    if (!this.twoRows) {
      const collapsible = this.collapsibleEl();
      if (collapsible) {
        this.unobserveRo = observeResize(collapsible, () => {
          const next = this.measureCollapsibleHeight();
          if (next > 8) {
            this.scrollState = withHeight(this.scrollState, next);
            this.paintScrollVars();
          }
        });
      }
    }
  }

  /**
   * Two-rows: re-measure when the expanded headline's natural size changes
   * (wrapping, font load, text) — independent of the scroll binding, so
   * static (`none`) bars hug wrapped titles too.
   */
  private syncLayoutObserver(): void {
    const target = this.isConnected && this.twoRows ? this.expandedHeadlineEl : null;
    if (target === this.observedHeadline) return;
    this.unobserveLayout?.();
    this.unobserveLayout = null;
    this.observedHeadline = null;
    if (!target) return;
    this.observedHeadline = target;
    this.unobserveLayout = observeResize(target, () => this.syncExpandedLayout());
  }

  private syncExpandedLayout(): void {
    if (!this.twoRows) return;
    const previous = this.expandedRowHeight;
    const row = this.measureExpandedRowHeight();
    if (row === previous) return;
    if (this.scrollEl || this.collapsedPreview) {
      this.scrollState = withHeight(this.scrollState, row);
      this.paintScrollVars();
    }
  }

  private unbindScroll(): void {
    this.detachScrollListeners();
    this.collapsedPreview = false;
    this.removeAttribute('data-scroll-behavior');
    this.removeAttribute('data-scrolled');
    for (const p of [
      OFFSET,
      EXPANDED_ROW,
      TITLE_GAP,
      COLLAPSED_ALPHA,
      EXPANDED_ALPHA,
      COLOR_FRACTION,
    ]) {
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
    /* Title / subtitle text can change metrics — re-measured after render. */
    this.expandedRowHeight = 0;
  }

  /**
   * Height (px) of the bar before scroll-driven collapsing (a programmatic
   * `setCollapsed()` preview counts as layout). Overlay layouts — content
   * scrolling under the bar — use it as the content's top padding, so the
   * content follows the bar 1:1 while it collapses, then scrolls under it.
   */
  get expandedHeight(): number {
    const scrollOffset =
      !this.collapsedPreview && this.heightMoves() ? this.scrollState.heightOffset : 0;
    return Math.max(0, this.offsetHeight - scrollOffset);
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
      this.syncLayoutObserver();
    });
  }

  override disconnectedCallback(): void {
    this.removeEventListener('slotchange', this.syncSlots, true);
    this.removeEventListener('focusin', this.onFocusIn);
    this.unbindScroll();
    this.syncLayoutObserver();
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
    this.syncLayoutObserver();
    if (
      this.twoRows &&
      (changed.has('variant') ||
        changed.has('subtitle') ||
        changed.has('titleAlign') ||
        changed.has('align') ||
        changed.has('expandedTitle') ||
        changed.has('expandedSubtitle'))
    ) {
      /* Measure now (CSS vars only) so this frame already hugs the new title. */
      const row = this.measureExpandedRowHeight();
      if (this.scrollEl || this.collapsedPreview) {
        this.scrollState = withHeight(this.scrollState, row);
        /* Repaint after the update — paint may write the reactive `scrolled`. */
        queueMicrotask(() => this.paintScrollVars());
      }
    }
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
                  <div class="headline-box">
                    <div class="title">
                      ${hasNamedSlot(this, 'expanded-headline')
                        ? html`<slot name="expanded-headline"></slot>`
                        : html`<span class="title-text">${this.expandedTitle}</span>`}<span
                        class="baseline-probe"
                        aria-hidden="true"
                      ></span>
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
                          : nothing}<span class="baseline-probe" aria-hidden="true"></span>
                    </div>
                  </div>
                </div>
              </div>
              <span class="metrics" aria-hidden="true"></span>`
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
