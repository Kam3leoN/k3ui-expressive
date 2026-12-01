import { html, css, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element, hasNamedSlot } from '../../core/index.js';
import { hostReset } from '../_shared.js';

/** M3 Expressive app bar sizes */
export type AppBarSize = 'small' | 'medium' | 'large';
export type AppBarAlign = 'start' | 'center';

/**
 * Top app bar — small · medium flexible · large flexible (M3 Expressive).
 * 'sticky' pins to the top of the scrollport.
 * 'blur' (property 'blurred') — translucent fill + backdrop blur.
 * 'scrolled' elevates the fill — set manually or via auto scroll tracking.
 * Slot 'search' — M3 Expressive integrated search row under the title strip.
 */
export class K3TopAppBar extends K3Element {
  static override styles = [
    hostReset,
    css`
      :host {
        display: block;
        z-index: 10;
        --k3-appbar-h: 4rem; /* 64 small */
        --k3-appbar-title-size: var(--k3-sys-typescale-title-large-size);
        --k3-appbar-title-weight: 400;
        --k3-appbar-blur: 16px;
        --k3-appbar-blur-fill: 72%;
        --k3-appbar-scroll-threshold: 1px;
      }
      :host([size='medium']) {
        --k3-appbar-h: 7rem; /* 112 flexible */
        --k3-appbar-title-size: var(--k3-sys-typescale-headline-small-size, 1.5rem);
        --k3-appbar-title-weight: 400;
      }
      :host([size='large']) {
        --k3-appbar-h: 7.5rem; /* 120 flexible */
        --k3-appbar-title-size: var(--k3-sys-typescale-headline-medium-size, 1.75rem);
        --k3-appbar-title-weight: 400;
      }
      :host([sticky]) {
        position: sticky;
        /* Sit below stacked k3-banner[position=fixed] strips */
        top: var(--k3-banner-offset, 0px);
      }
      .bar {
        display: grid;
        grid-template-columns: auto 1fr auto;
        grid-template-rows: auto auto;
        align-items: center; /* M3: icon buttons + headline share one vertical center */
        column-gap: 0.25rem; /* 4dp — IconButton padding already yields ~16dp to glyph */
        min-height: var(--k3-appbar-h);
        padding-inline: 0.25rem; /* 4dp → 16dp to icon with 48dp touch target */
        padding-block: 0;
        padding-top: env(safe-area-inset-top, 0px);
        background: var(--k3-sys-color-surface);
        color: var(--k3-sys-color-on-surface);
        box-sizing: border-box;
      }
      :host([size='small']) .bar {
        grid-template-rows: 1fr;
        min-height: 4rem; /* 64dp */
      }
      :host([size='medium']) .bar,
      :host([size='large']) .bar {
        /* Row 1 = 64dp icon strip (centered); row 2 = flexible titles */
        grid-template-rows: 4rem auto;
      }
      :host([elevated]) .bar,
      :host([scrolled]) .bar {
        background: var(--k3-sys-color-surface-container);
        box-shadow: none; /* M3: fill, not drop shadow */
      }
      /* Glass / frosted — host [blur] (property blurred; keeps Element.blur()) */
      :host([blur]) {
        background: transparent;
      }
      :host([blur]) .bar {
        background: color-mix(
          in srgb,
          var(--k3-sys-color-surface) var(--k3-appbar-blur-fill, 72%),
          transparent
        );
        backdrop-filter: blur(var(--k3-appbar-blur, 16px));
        -webkit-backdrop-filter: blur(var(--k3-appbar-blur, 16px));
      }
      :host([blur][elevated]) .bar,
      :host([blur][scrolled]) .bar {
        background: color-mix(
          in srgb,
          var(--k3-sys-color-surface-container) var(--k3-appbar-blur-fill, 72%),
          transparent
        );
      }
      @media (prefers-reduced-transparency: reduce) {
        :host([blur]) .bar {
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          background: var(--k3-sys-color-surface);
        }
        :host([blur][elevated]) .bar,
        :host([blur][scrolled]) .bar {
          background: var(--k3-sys-color-surface-container);
        }
      }
      .leading {
        grid-column: 1;
        grid-row: 1;
        display: inline-flex;
        align-items: center;
        align-self: center;
        gap: 0;
        min-height: 3rem; /* 48dp row with icons */
      }
      .trailing {
        grid-column: 3;
        grid-row: 1;
        display: inline-flex;
        align-items: center;
        align-self: center;
        justify-self: end;
        gap: 0; /* actions sit in 48dp targets; 8dp optical via button padding */
        min-height: 3rem;
      }
      .titles {
        grid-column: 2;
        grid-row: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-self: center;
        gap: 0.125rem;
        padding-inline-start: 0.25rem;
      }
      :host([size='medium']) .titles,
      :host([size='large']) .titles {
        grid-column: 1 / -1;
        grid-row: 2;
        padding-inline: 1rem;
        padding-block-end: 0.75rem;
        align-self: end;
      }
      :host([size='small'][align='center']) .titles {
        grid-column: 1 / -1;
        grid-row: 1;
        text-align: center;
        align-items: center;
        pointer-events: none;
      }
      :host([size='small'][align='center']) .leading,
      :host([size='small'][align='center']) .trailing {
        z-index: 1;
      }
      :host([align='center']:not([size='small'])) .titles {
        text-align: center;
        align-items: center;
      }
      .headline {
        font-size: var(--k3-appbar-title-size);
        font-weight: var(--k3-appbar-title-weight);
        line-height: var(--k3-sys-typescale-title-large-line-height, 1.75rem); /* 28dp */
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([size='medium']) .headline,
      :host([size='large']) .headline {
        white-space: normal;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      /* Collapse flexible title when scrolled (M3 medium/large → compact feel) */
      :host([size='medium'][scrolled]) .titles,
      :host([size='large'][scrolled]) .titles {
        padding-block-end: 0.5rem;
      }
      :host([size='medium'][scrolled]),
      :host([size='large'][scrolled]) {
        --k3-appbar-h: 4rem;
        --k3-appbar-title-size: var(--k3-sys-typescale-title-large-size);
      }
      :host([size='medium'][scrolled]) .bar,
      :host([size='large'][scrolled]) .bar {
        grid-template-rows: 1fr;
        min-height: 4rem;
      }
      :host([size='medium'][scrolled]) .titles,
      :host([size='large'][scrolled]) .titles {
        grid-column: 2;
        grid-row: 1;
        padding-inline: 0.25rem;
        align-self: center;
      }
      .subtitle {
        font-size: var(--k3-sys-typescale-title-medium-size, 1rem);
        color: var(--k3-sys-color-on-surface-variant);
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .subtitle:not(.has) {
        display: none;
      }
      :host([size='medium'][data-subtitle]:not([scrolled])),
      :host([size='large'][data-subtitle]:not([scrolled])) {
        --k3-appbar-h: 8.5rem; /* +subtitle */
      }
      .search {
        display: none;
        padding: 0 1rem 0.75rem;
        box-sizing: border-box;
        background: inherit;
      }
      .search.has {
        display: block;
      }
      :host([scrolled]) .search {
        background: var(--k3-sys-color-surface-container);
      }
      :host([blur][scrolled]) .search {
        background: color-mix(
          in srgb,
          var(--k3-sys-color-surface-container) var(--k3-appbar-blur-fill, 72%),
          transparent
        );
      }
    `,
  ];

  @property({ reflect: true }) size: AppBarSize = 'small';
  @property({ reflect: true }) align: AppBarAlign = 'start';
  @property({ type: Boolean, reflect: true }) elevated = false;
  @property({ type: Boolean, reflect: true }) sticky = false;
  /**
   * Translucent surface + backdrop blur (HTML attribute: 'blur').
   * Named 'blurred' so it does not override 'HTMLElement.blur()'.
   */
  @property({ type: Boolean, reflect: true, attribute: 'blur' })
  blurred = false;
  /** Optional subtitle (medium / large flexible) */
  @property() subtitle = '';
  /**
   * Elevated / collapsed surface after the scrollport moves.
   * Auto-managed when 'scroll-behavior' is on (default).
   */
  @property({ type: Boolean, reflect: true }) scrolled = false;
  /**
   * Track a scrollport and toggle 'scrolled'.
   * - 'auto' (default) — nearest scrollable ancestor, else 'document'
   * - CSS selector / id — explicit target
   * - 'off' / 'manual' — do not listen (set 'scrolled' yourself)
   */
  @property({ attribute: 'scroll-target' }) scrollTarget = 'auto';
  /** Pixels before 'scrolled' flips on (default 1). */
  @property({ type: Number, attribute: 'scroll-threshold' }) scrollThreshold = 1;

  @state() private hasSearch = false;

  private scrollEl: EventTarget | null = null;
  private readonly onScroll = (): void => {
    const top = this.readScrollTop();
    const next = top > Math.max(0, this.scrollThreshold);
    if (next !== this.scrolled) this.scrolled = next;
  };

  private readScrollTop(): number {
    const el = this.scrollEl;
    if (!el) return 0;
    if (el === document || el === document.documentElement || el === document.body) {
      return window.scrollY || document.documentElement.scrollTop || 0;
    }
    return (el as HTMLElement).scrollTop || 0;
  }

  private findScrollParent(): Element | Document {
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
    return document;
  }

  private resolveScrollTarget(): EventTarget | null {
    const raw = (this.scrollTarget || 'auto').trim();
    if (!raw || raw === 'off' || raw === 'manual' || raw === 'none') return null;
    if (raw === 'auto' || raw === 'document') {
      return raw === 'document' ? document : this.findScrollParent();
    }
    try {
      const el =
        document.getElementById(raw) ||
        document.querySelector(raw);
      return el;
    } catch {
      return null;
    }
  }

  private bindScroll(): void {
    this.unbindScroll();
    const target = this.resolveScrollTarget();
    if (!target) return;
    this.scrollEl = target;
    target.addEventListener('scroll', this.onScroll, { passive: true });
    this.onScroll();
  }

  private unbindScroll(): void {
    this.scrollEl?.removeEventListener('scroll', this.onScroll);
    this.scrollEl = null;
  }

  private syncSearch = (): void => {
    this.hasSearch = hasNamedSlot(this, 'search');
  };

  override connectedCallback(): void {
    super.connectedCallback();
    queueMicrotask(() => {
      this.syncSearch();
      this.bindScroll();
    });
  }

  override disconnectedCallback(): void {
    this.unbindScroll();
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    this.shadowRoot
      ?.querySelector('slot[name="search"]')
      ?.addEventListener('slotchange', this.syncSearch);
    this.syncSearch();
    this.bindScroll();
  }

  override updated(changed: PropertyValues): void {
    if (changed.has('scrollTarget') || changed.has('scrollThreshold')) {
      this.bindScroll();
    }
  }

  override willUpdate(): void {
    const hasSubtitle = !!this.subtitle || this.hasSlot('subtitle');
    this.toggleAttribute('data-subtitle', hasSubtitle);
  }

  override render() {
    const hasSubtitle = !!this.subtitle || this.hasSlot('subtitle');
    return html`
      <header class=${classMap({ bar: true })} part="container">
        <div class="leading" part="leading"><slot name="leading"></slot></div>
        <div class="titles" part="titles">
          <div class="headline" part="headline">
            <slot name="headline"></slot><slot></slot>
          </div>
          <div class="subtitle ${hasSubtitle ? 'has' : ''}" part="subtitle">
            ${this.subtitle || nothing}<slot name="subtitle"></slot>
          </div>
        </div>
        <div class="trailing" part="trailing"><slot name="trailing"></slot></div>
      </header>
      <div class="search ${this.hasSearch ? 'has' : ''}" part="search">
        <slot name="search"></slot>
      </div>
    `;
  }
}
export default K3TopAppBar;

if (!customElements.get('k3-top-app-bar')) {
  customElements.define('k3-top-app-bar', K3TopAppBar);
}
