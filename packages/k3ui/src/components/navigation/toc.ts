import { html, nothing, svg, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  edgeScrollbarStyles,
  focusRingEscapeStyles,
  focusRingStyles,
  prefersReducedMotion,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import { MATERIAL_SHAPE_SVG, type MaterialShapeName } from '../../shapes/material-shapes-svg.js';
import {
  TocSpecs,
  buildTocRailPath,
  parseTocItems,
  pickTocActiveShape,
  tocHrefToId,
  type TocItem,
} from './toc.specs.js';
import {
  isTocPageTopTarget,
  nextTocStopTransition,
  spyActiveHref,
  tocProgressDash,
  tocRailPoints,
  tocRailSize,
  tocReadingProgress,
  tocScrollTop,
  tocStopMotionMs,
  tocStopVisual,
} from './toc.state.js';
import { tocStyles } from './toc.styles.js';

export type { TocItem, TocLevel, TocRailPoint } from './toc.specs.js';
export {
  TocSpecs,
  buildTocRailPath,
  parseTocItems,
  pickTocActiveShape,
  tocHrefToId,
} from './toc.specs.js';

/**
 * Sticky “On this page” table of contents — Pack-rail chrome, scroll-spy.
 *
 * @fires k3-select — '{ item, index }' when an entry is activated
 * @csspart progress — Mini circular reading progress
 * @csspart container — Tonal card shell
 * @csspart percent — Reading percent, label-medium emphasized
 * @csspart rail — Straight connector between section stops
 * @csspart back — Back to top control
 */
export class K3Toc extends K3Element {
  static override styles = [
    hostReset,
    edgeScrollbarStyles,
    focusRingStyles,
    focusRingEscapeStyles,
    tocStyles,
  ];

  @property({
    attribute: 'items',
    converter: {
      fromAttribute: parseTocItems,
      toAttribute: (v: TocItem[]) => (v.length ? JSON.stringify(v) : null),
    },
  })
  items: TocItem[] = [];

  /** Pin to the scrollport top (Pack-side sticky). */
  @property({ type: Boolean, reflect: true })
  sticky = TocSpecs.defaultSticky;

  /** CSS selector for the scroll root; empty = 'window' / document. */
  @property({ attribute: 'scroll-root' })
  scrollRoot = '';

  /**
   * Extra top offset (px) when scrolling to an anchor — clears sticky chrome.
   * Also reads CSS `--k3-toc-scroll-offset` when this is 0.
   */
  @property({ type: Number, attribute: 'scroll-offset' })
  scrollOffset = 0;

  /** Eyebrow above the list; empty → i18n 'toc.label'. */
  @property()
  label = '';

  /** Accessible name for the nav landmark. */
  @property({ attribute: 'aria-label' })
  ariaLabel = '';

  @state() private activeHref: string | null = null;
  @state() private progress = 0;
  @state() private railPath = '';
  @state() private railHeight = 0;
  @state() private railWidth: number = TocSpecs.rail.minWidth;
  @state() private activeShape: MaterialShapeName = pickTocActiveShape();
  @state() private leavingHref: string | null = null;
  @state() private leavingShape: MaterialShapeName | null = null;
  @state() private stopEnter = false;

  private observer: IntersectionObserver | null = null;
  private resizeObs: ResizeObserver | null = null;
  private watchedList: HTMLElement | null = null;
  private layoutRaf = 0;
  private visibleIds = new Map<string, number>();
  /** Clicked href — spy must not steal selection until scroll settles. */
  private clickLockHref: string | null = null;
  private clickLockTimer = 0;
  private leaveTimer = 0;
  private scrollRaf = 0;
  private boundScrollRoot: EventTarget | null = null;
  private onScroll = (): void => {
    if (this.scrollRaf) return;
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = 0;
      this.syncProgress();
      if (this.clickLockHref) return;
      this.syncActiveFromGeometry();
    });
  };

  private onScrollEnd = (): void => {
    this.releaseClickLock();
  };

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.teardownObserver();
    this.teardownScrollListen();
    this.teardownLayoutWatch();
    this.clearClickLockTimer();
    this.clearLeaveTimer();
    if (this.scrollRaf) cancelAnimationFrame(this.scrollRaf);
    if (this.layoutRaf) cancelAnimationFrame(this.layoutRaf);
  }

  override firstUpdated(): void {
    this.setupObserver();
    this.setupScrollListen();
    this.bindLayoutWatch();
    this.queueLayoutSync();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('items')) {
      if (!this.activeHref || !this.items.some((i) => i.href === this.activeHref)) {
        this.activeHref = this.items[0]?.href ?? null;
      }
    }
    if (changed.has('activeHref') && this.activeHref) {
      const prev = changed.get('activeHref');
      const next = nextTocStopTransition(
        typeof prev === 'string' ? prev : null,
        this.activeHref,
        this.activeShape,
      );
      if (next.enter) {
        this.leavingHref = next.leavingHref;
        this.leavingShape = next.leavingShape;
        this.stopEnter = true;
      }
      this.activeShape = next.activeShape;
    }
  }

  override updated(changed: PropertyValues): void {
    if (changed.has('items') || changed.has('scrollRoot')) {
      this.setupObserver();
      this.setupScrollListen();
    }
    if (changed.has('activeHref') && this.leavingHref) {
      this.scheduleLeaveClear();
    }
    this.bindLayoutWatch();
    this.queueLayoutSync();
  }

  private clearLeaveTimer(): void {
    if (this.leaveTimer) {
      window.clearTimeout(this.leaveTimer);
      this.leaveTimer = 0;
    }
  }

  /** Keeps the outgoing shape until the expressive half-turn finishes. */
  private scheduleLeaveClear(): void {
    this.clearLeaveTimer();
    this.leaveTimer = window.setTimeout(() => {
      this.leaveTimer = 0;
      this.leavingHref = null;
      this.leavingShape = null;
      this.stopEnter = false;
    }, tocStopMotionMs(prefersReducedMotion()));
  }

  private queueLayoutSync(): void {
    if (this.layoutRaf) return;
    this.layoutRaf = requestAnimationFrame(() => {
      this.layoutRaf = 0;
      this.syncProgress();
      this.syncRail();
    });
  }

  private onListScroll = (): void => {
    this.queueLayoutSync();
  };

  private teardownLayoutWatch(): void {
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    this.watchedList?.removeEventListener('scroll', this.onListScroll);
    this.watchedList = null;
  }

  private bindLayoutWatch(): void {
    const list = this.renderRoot.querySelector('.list') as HTMLElement | null;
    const body = this.renderRoot.querySelector('.body') as HTMLElement | null;
    if (list !== this.watchedList) {
      this.watchedList?.removeEventListener('scroll', this.onListScroll);
      this.watchedList = list;
      list?.addEventListener('scroll', this.onListScroll, { passive: true });
    }
    if (typeof ResizeObserver === 'undefined' || !body) return;
    if (!this.resizeObs) {
      this.resizeObs = new ResizeObserver(() => this.queueLayoutSync());
    }
    this.resizeObs.disconnect();
    this.resizeObs.observe(body);
    if (list) this.resizeObs.observe(list);
  }

  private resolveScrollRoot(): Element | null {
    const sel = this.scrollRoot?.trim();
    if (!sel) return null;
    try {
      return document.querySelector(sel);
    } catch {
      return null;
    }
  }

  private teardownObserver(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.visibleIds.clear();
  }

  private teardownScrollListen(): void {
    if (!this.boundScrollRoot) return;
    this.boundScrollRoot.removeEventListener('scroll', this.onScroll);
    this.boundScrollRoot.removeEventListener('scrollend', this.onScrollEnd);
    this.boundScrollRoot = null;
  }

  private setupScrollListen(): void {
    this.teardownScrollListen();
    const root = this.resolveScrollRoot();
    const target: EventTarget = root ?? window;
    this.boundScrollRoot = target;
    target.addEventListener('scroll', this.onScroll, { passive: true });
    target.addEventListener('scrollend', this.onScrollEnd as EventListener);
    this.queueLayoutSync();
  }

  /** Reading progress of the scroll root, 0–100. */
  private syncProgress(): void {
    const root = this.resolveScrollRoot() as HTMLElement | null;
    const top = root ? root.scrollTop : window.scrollY;
    const max = root
      ? root.scrollHeight - root.clientHeight
      : document.documentElement.scrollHeight - window.innerHeight;
    const next = tocReadingProgress(top, max);
    if (next !== this.progress) this.progress = next;
  }

  /**
   * Scrolls the TOC scroll root to the top.
   * Distinct from the shell floating control (`scrollToTopShell`).
   */
  scrollToTopToc(): void {
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    const root = this.resolveScrollRoot();
    if (root && typeof (root as HTMLElement).scrollTo === 'function') {
      (root as HTMLElement).scrollTo({ top: 0, behavior });
      return;
    }
    window.scrollTo({ top: 0, behavior });
  }

  /** Builds the stop rail from live stop geometry. */
  private syncRail(): void {
    const rail = this.renderRoot.querySelector('.rail') as SVGSVGElement | null;
    const stops = [...this.renderRoot.querySelectorAll<HTMLElement>('.stop')];
    if (!rail || stops.length === 0) {
      if (this.railPath) this.railPath = '';
      return;
    }
    const box = rail.getBoundingClientRect();
    const pts = tocRailPoints(
      box,
      stops.map((stop) => stop.getBoundingClientRect()),
    );
    const size = tocRailSize(box, pts);
    const d = buildTocRailPath(pts);
    if (d !== this.railPath) this.railPath = d;
    if (size.height !== this.railHeight) this.railHeight = size.height;
    if (size.width !== this.railWidth) this.railWidth = size.width;
  }

  private setupObserver(): void {
    this.teardownObserver();
    if (!this.items.length) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const root = this.resolveScrollRoot();
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).id;
          if (!id) continue;
          if (entry.isIntersecting) {
            this.visibleIds.set(id, entry.intersectionRatio);
          } else {
            this.visibleIds.delete(id);
          }
        }
        if (!this.clickLockHref) this.syncActiveFromGeometry();
      },
      {
        root,
        rootMargin: '-12% 0px -55% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 1],
      },
    );

    for (const item of this.items) {
      const id = tocHrefToId(item.href);
      if (!id) continue;
      const el = document.getElementById(id);
      if (el) this.observer.observe(el);
    }
  }

  /**
   * Last TOC target whose top has crossed the sticky offset marker
   * (classic docs spy — not “first intersecting”, which jumps to earlier headings).
   */
  private syncActiveFromGeometry(): void {
    if (!this.items.length) return;
    if (this.clickLockHref) {
      if (this.activeHref !== this.clickLockHref) this.activeHref = this.clickLockHref;
      return;
    }

    const offset = this.resolveScrollOffsetPx();
    const root = this.resolveScrollRoot() as HTMLElement | null;
    const rootTop = root ? root.getBoundingClientRect().top : 0;
    const marker = rootTop + offset + 4;
    const tops = this.items.map((item) => {
      const id = tocHrefToId(item.href);
      if (!id) return null;
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top : null;
    });
    const next = spyActiveHref(
      this.items.map((item) => item.href),
      tops,
      marker,
    );
    if (next && this.activeHref !== next) this.activeHref = next;
  }

  private clearClickLockTimer(): void {
    if (this.clickLockTimer) {
      window.clearTimeout(this.clickLockTimer);
      this.clickLockTimer = 0;
    }
  }

  private releaseClickLock(): void {
    if (!this.clickLockHref) return;
    this.clickLockHref = null;
    this.clearClickLockTimer();
    this.syncActiveFromGeometry();
  }

  private lockActiveTo(href: string): void {
    this.clickLockHref = href;
    this.activeHref = href;
    this.clearClickLockTimer();
    /* scrollend may be missing — release after smooth scroll typically settles */
    this.clickLockTimer = window.setTimeout(
      () => this.releaseClickLock(),
      TocSpecs.motion.clickLockMs,
    );
  }

  /** Length token → px (supports px / rem; calc/var via probe on `scope`). */
  private lengthToPx(raw: string, scope: Element): number {
    const v = raw.trim();
    if (!v) return 0;
    if (v.endsWith('px')) return parseFloat(v) || 0;
    if (v.endsWith('rem')) return (parseFloat(v) || 0) * 16;
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText =
      'position:absolute;inset-block-start:0;inset-inline-start:0;visibility:hidden;pointer-events:none;block-size:' +
      v;
    scope.appendChild(probe);
    const px = probe.getBoundingClientRect().height;
    probe.remove();
    return px || 0;
  }

  /**
   * Sticky chrome clearance: scroll-offset attr, --k3-toc-scroll-offset, or
   * live measure of sticky tabs (pin top + height + --doc-hero-gap).
   */
  private resolveScrollOffsetPx(): number {
    if (this.scrollOffset > 0) return this.scrollOffset;

    const raw = getComputedStyle(this).getPropertyValue('--k3-toc-scroll-offset').trim();
    if (raw) {
      const fromVar = this.lengthToPx(raw.includes('(') ? 'var(--k3-toc-scroll-offset)' : raw, this);
      if (fromVar > 0) return Math.round(fromVar);
    }

    /* Live fallback — matches playground --doc-sticky-chrome */
    const sticky = document.querySelector('.doc-page-tabs-sticky') as HTMLElement | null;
    if (sticky) {
      const cs = getComputedStyle(sticky);
      const pin =
        this.lengthToPx(cs.top, sticky) || this.lengthToPx(cs.insetBlockStart, sticky) || 0;
      const tabsH = sticky.getBoundingClientRect().height || 56;
      const gapRaw = getComputedStyle(document.documentElement)
        .getPropertyValue('--doc-hero-gap')
        .trim();
      const gap = gapRaw
        ? this.lengthToPx(
            gapRaw.includes('(') || gapRaw.includes('var') ? 'var(--doc-hero-gap)' : gapRaw,
            document.documentElement,
          )
        : 20;
      return Math.round(pin + tabsH + gap);
    }
    return 0;
  }

  private announceActive(item: TocItem): void {
    const live = this.renderRoot.querySelector('[part="status"]') as HTMLElement | null;
    if (!live) return;
    const template = i18n.t(
      'toc.current',
      TocSpecs.accessibility.currentTemplate,
    );
    live.textContent = template.replace('{name}', item.text);
  }

  private onActivate(item: TocItem, index: number, e: Event): void {
    e.preventDefault();
    this.lockActiveTo(item.href);
    this.announceActive(item);
    this.emit('k3-select', { item, index });

    const id = tocHrefToId(item.href);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    const offset = this.resolveScrollOffsetPx();
    const root = this.resolveScrollRoot();
    const isPageTop = isTocPageTopTarget(target);

    const run = (): void => {
      if (root && typeof (root as HTMLElement).scrollTo === 'function') {
        const rootEl = root as HTMLElement;
        const rootRect = rootEl.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const nextTop = tocScrollTop(
          isPageTop,
          rootEl.scrollTop,
          targetRect.top,
          rootRect.top,
          offset,
        );
        /*
         * Defer + prefer scrollTop for custom scrollports: Lit's activeHref
         * re-render cancels in-flight `behavior: 'smooth'` on `.shell-scroll`.
         */
        if (behavior === 'smooth') {
          rootEl.scrollTo({ top: nextTop, behavior: 'smooth' });
          /* Fallback if smooth is ignored/cancelled in this scrollport */
          requestAnimationFrame(() => {
            if (Math.abs(rootEl.scrollTop - nextTop) > 2) {
              rootEl.scrollTop = nextTop;
            }
          });
        } else {
          rootEl.scrollTop = nextTop;
        }
      } else if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior, block: 'start' });
      }
    };

    void this.updateComplete.then(() => {
      requestAnimationFrame(run);
    });
  }

  private renderItem(item: TocItem, index: number) {
    const level = item.level ?? TocSpecs.defaultLevel;
    const stop = tocStopVisual(
      item.href,
      this.activeHref,
      this.leavingHref,
      this.leavingShape,
      this.activeShape,
      this.stopEnter,
    );
    return html`<li>
      <span
        class="stop"
        data-shape=${stop.shape ?? nothing}
        ?data-active=${stop.active}
        ?data-leaving=${stop.leaving}
        ?data-enter=${stop.enter}
        aria-hidden="true"
      >
        ${
          stop.shape
            ? svg`<svg viewBox="0 0 1 1"><path d=${MATERIAL_SHAPE_SVG[stop.shape]} fill="var(--k3-sys-color-primary)"></path></svg>`
            : nothing
        }
      </span>
      <a
        class=${classMap({
          link: true,
          'k3-focus-ring': true,
          [`link--level-${level}`]: level > 1,
        })}
        part="item"
        href=${item.href}
        aria-current=${stop.active ? 'location' : nothing}
        @click=${(e: Event) => this.onActivate(item, index, e)}
        >${item.text}</a
      >
    </li>`;
  }

  override render() {
    const kicker = this.label || i18n.t('toc.label', TocSpecs.accessibility.defaultLabel);
    const navLabel =
      this.ariaLabel || i18n.t('toc.ariaLabel', TocSpecs.accessibility.defaultAriaLabel);

    const { ring, dash } = tocProgressDash(this.progress);
    const backLabel = i18n.t('toc.backToTop', 'Back to top');
    return html`
      <nav class="panel" part="container" aria-label=${navLabel}>
        <div class="head">
          <svg class="progress" part="progress" viewBox="0 0 20 20" aria-hidden="true">
            <circle class="progress-track" cx="10" cy="10" r="8"></circle>
            <circle
              class="progress-value"
              cx="10"
              cy="10"
              r="8"
              stroke-dasharray=${`${dash} ${ring}`}
            ></circle>
          </svg>
          <p class="kicker" part="label" id="k3-toc-label">${kicker}</p>
          <p class="percent" part="percent">${this.progress}%</p>
        </div>
        <p class="sr-only" part="status" role="status" aria-live="polite" aria-atomic="true"></p>
        ${
          this.items.length
            ? html`<div class="body">
                <svg
                  class="rail"
                  part="rail"
                  viewBox="0 0 ${Math.max(this.railWidth, TocSpecs.rail.minWidth)} ${Math.max(this.railHeight, TocSpecs.rail.minWidth)}"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  ${this.railPath ? svg`<path d=${this.railPath}></path>` : nothing}
                </svg>
                <ol
                  class="list k3-scroll k3-focus-escape"
                  part="list"
                  aria-labelledby="k3-toc-label"
                >
                  ${this.items.map((item, i) => this.renderItem(item, i))}
                </ol>
              </div>`
            : html`<p class="empty">${i18n.t('toc.empty', 'No sections')}</p>`
        }
        <button
          type="button"
          class="back k3-focus-ring"
          part="back"
          @click=${() => this.scrollToTopToc()}
        >
          <span
            class="ms notranslate"
            translate="no"
            lang="zxx"
            data-k3-icon="arrow_upward"
            aria-hidden="true"
          ></span>
          <span>${backLabel}</span>
        </button>
      </nav>
    `;
  }
}

if (!customElements.get('k3-toc')) {
  customElements.define('k3-toc', K3Toc);
}

export default K3Toc;
