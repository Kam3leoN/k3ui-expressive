import { html, css, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  K3Element,
  emitLifecycle,
  focusRingEscapeStyles,
  focusRingStyles,
  waitForMotion,
  isRtl,
  allowsExpressiveMotion,
  observeResize,
} from '../../core/index.js';
import { sanitizeSVG } from '../../core/sanitize.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import {
  buildTabsPillKeyframes,
  tabsPillEdgeRole,
  TABS_PILL_SPATIAL_BEZIER,
  type TabsPillBox,
} from './tabs-pill-motion.js';
import {
  createTabsState,
  reduceTabs,
  type TabsEvent,
  type TabsState,
} from './tabs.state.js';

export type TabsVariant = 'primary' | 'secondary' | 'pill';

/**
 * Material 3 tabs — [overview](https://m3.material.io/components/tabs/overview)
 * - **primary**: icon + label stacked, short centered pill indicator
 * - **secondary**: label only, indicator = full tab cell width
 * - **pill**: md3.io doc nav — icon+label in a row, track + active secondary-container pill
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Tab.kt · TabRow.kt,
 *   tokens/PrimaryNavigationTabTokens.kt · SecondaryNavigationTabTokens.kt
 *   (VERSION 41.1.19)
 */
export class K3Tabs extends K3Element {
  static override styles = [
    hostReset,
    focusRingStyles,
    focusRingEscapeStyles,
    css`
      :host {
        display: block;
      }
      .tabs {
        display: flex;
        position: relative;
        border-block-end: 1px solid var(--k3-sys-color-outline-variant);
      }
      .tab {
        flex: 1 1 0;
        min-width: 0;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.25rem;
        min-height: var(--k3-sys-touch-target);
        padding: 0.75rem 1rem;
        color: var(--k3-sys-color-on-surface-variant);
        font-size: var(--k3-sys-typescale-title-small-size, 0.875rem);
        font-weight: 500;
        text-align: center;
        position: relative;
        background: transparent;
        border: 0;
        cursor: pointer;
        font-family: inherit;
        z-index: 0;
      }
      .tab:focus-visible {
        z-index: 2;
      }
      /* Pill capsule radius — inset ring via .k3-focus-ring--inset */
      :host([variant='pill']) .tab {
        border-radius: 2.5rem;
      }
      .tab[active] {
        color: var(--k3-sys-color-primary);
        font-weight: var(--k3-sys-typescale-title-medium-emphasized-weight, 600);
      }
      .tab[active] .icon {
        font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
      }
      .icon {
        display: none;
        font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
        font-weight: normal;
        font-style: normal;
        font-size: 1.5rem;
        line-height: 1;
        letter-spacing: normal;
        text-transform: none !important;
        width: 1.5rem;
        height: 1.5rem;
        overflow: hidden;
        speak: never;
        -webkit-font-smoothing: antialiased;
        font-feature-settings: 'liga';
        font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        color: inherit; /* currentColor for inline SVG brand marks */
      }
      .icon[data-k3-icon]::before {
        content: attr(data-k3-icon);
        font-family: inherit;
        font-size: inherit;
        font-variation-settings: inherit;
        font-feature-settings: 'liga';
        text-transform: none !important;
        speak: never;
      }
      .icon--svg {
        display: none;
        width: 1.5rem;
        height: 1.5rem;
        color: inherit;
      }
      .icon--svg svg {
        display: block;
        width: 100%;
        height: 100%;
        fill: currentColor;
      }
      :host([variant='primary']) .icon,
      :host([variant='primary']) .icon--svg {
        display: block;
      }
      :host([variant='primary']) .tab {
        min-height: 4rem;
        padding-block: 0.875rem 0.75rem;
      }
      .label {
        display: block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .content {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
        max-width: 100%;
      }
      .indicator {
        position: absolute;
        bottom: 0;
        inset-inline-start: 0;
        height: 0.1875rem; /* 3dp — primary token */
        background: var(--k3-sys-color-primary);
        pointer-events: none;
        transition:
          inset-inline-start var(--k3-sys-motion-duration-spatial-fast)
            var(--k3-sys-motion-easing-spatial-fast),
          width var(--k3-sys-motion-duration-spatial-fast)
            var(--k3-sys-motion-easing-spatial-fast);
      }
      @media (prefers-reduced-motion: reduce) {
        .indicator {
          transition: none;
        }
      }
      /*
       * Primary active indicator shape token: 3, 3, 0, 0 (dp)
       * Top corners 3dp — bottom flush against the divider (0).
       * @see https://m3.material.io/components/tabs/specs
       */
      :host([variant='primary']) .indicator {
        height: 0.1875rem;
        border-radius: var(--k3-sys-shape-corner-indicator);
        bottom: 0;
      }
      /* Secondary: 2dp height, full cell, same top-only radius token */
      :host([variant='secondary']) .indicator {
        height: 0.125rem; /* 2dp */
        border-radius: var(--k3-sys-shape-corner-indicator);
      }

      /*
       * Pill — m3.material.io .tabbed-navigation (article tabs):
       * ~80dp track · equal flex columns · pad 0 24 · radius 40 ·
       * surface-container-low track · secondary-container active capsule ·
       * on-surface-variant / on-secondary-container · title-medium · icons 24.
       */
      :host([variant='pill']) {
        /* Kill host strut so sticky chrome stays track-tall (not +panels pad) */
        line-height: 0;
      }
      :host([variant='pill']) .tabs {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        gap: 0;
        border-block-end: 0;
        border-radius: 2.5rem; /* 40dp — m3 .tabbed-navigation */
        background: var(--k3-sys-color-surface-container-low);
        padding: 0;
        overflow: hidden;
        min-height: 5rem; /* ~80dp — m3 track */
        height: 5rem;
        box-sizing: border-box;
      }
      :host([variant='pill']) .tab {
        flex: initial;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        min-height: 5rem;
        height: 5rem;
        padding: 0 1.5rem; /* 0 24px */
        gap: 0;
        border-radius: 2.5rem;
        color: var(--k3-sys-color-on-surface-variant);
        font-family: var(
          --k3-sys-typescale-title-medium-font,
          var(--k3-sys-typescale-brand-font, inherit)
        );
        font-size: var(--k3-sys-typescale-title-medium-size, 1rem);
        font-weight: var(--k3-sys-typescale-title-medium-weight, 500);
        letter-spacing: var(--k3-sys-typescale-title-medium-tracking, 0.009375rem);
        line-height: var(--k3-sys-typescale-title-medium-line-height, 1.5rem);
        white-space: nowrap;
        z-index: 1;
      }
      :host([variant='pill']) .tab[active] {
        color: var(--k3-sys-color-on-secondary-container);
        font-weight: var(--k3-sys-typescale-title-medium-weight, 500);
      }
      :host([variant='pill']) .content {
        flex-direction: row;
        align-items: center;
        justify-content: center;
        gap: 0.5rem; /* 8dp — m3 icon margin-right */
        min-width: 0;
      }
      :host([variant='pill']) .label {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      :host([variant='pill']) .icon,
      :host([variant='pill']) .icon--svg {
        display: block;
        width: 1.5rem; /* 24dp — m3 google-symbols */
        height: 1.5rem;
        font-size: 1.5rem;
        line-height: 1;
        flex: none;
        color: inherit;
      }
      :host([variant='pill']) .indicator {
        /* Stretch full track height (base rule sets bottom+fixed height) */
        top: 0;
        bottom: 0;
        height: auto;
        border-radius: 2.5rem;
        background: var(--k3-sys-color-secondary-container);
        z-index: 0;
        /*
         * No CSS left/width transition — independent eases swing the pill when
         * the track springs (stuck expand/collapse). Resize → snap-follow layout
         * (inherits parent spring). Selection → WAAPI edge-anchored morph.
         */
        transition: none;
      }
      @media (max-width: 599px) {
        :host([variant='pill']) .icon,
        :host([variant='pill']) .icon--svg {
          display: none;
        }
      }

      .panels {
        padding-block-start: 1rem;
        line-height: normal;
      }
      /*
       * Slot is always in shadow → :empty / :has(*) never hide panels.
       * Hide when the host has no light-DOM panel children (doc nav).
       */
      :host([variant='pill']:not(:has(> *))) .panels {
        display: none !important;
        padding: 0 !important;
        margin: 0 !important;
        block-size: 0 !important;
        overflow: hidden;
      }
    `,
  ];

  /** primary · secondary · pill (md3.io doc nav) */
  @property({ reflect: true }) variant: TabsVariant = 'secondary';
  @property({ type: Number }) index = 0;
  /** Comma-separated labels */
  @property() labels = 'Tab 1,Tab 2';
  /** Comma-separated Material Symbol ligatures (primary) — prefer 'customIcons' for SVG. */
  @property() icons = '';
  /**
   * Per-tab icons for primary variant (JS only — SVGs contain commas).
   * Each entry is either inline '<svg>…</svg>' ('fill="currentColor"') or an MS ligature.
   * SVG markup goes through 'sanitizeSVG' (shapes + presentation attributes only).
   */
  @property({ attribute: false }) customIcons: readonly string[] = [];

  @state() private current = 0;
  @state() private indLeft = 0;
  @state() private indWidth = 0;

  private unobserveRo?: () => void;
  /** Sanitized SVG per tab slot — stable nodes, so re-renders do not re-parse. */
  private svgIcons = new Map<number, { raw: string; node: SVGSVGElement | null }>();
  /** Last index the indicator settled on — detects selection vs resize sync. */
  private indicatorIndex: number | null = null;
  private pillAnim?: Animation;
  /** True after a user/API selection until the morph is scheduled. */
  private pillSelectionPending = false;

  private tabsSnapshot(count: number): TabsState {
    return createTabsState({
      index: this.current,
      count,
      variant: this.variant,
      disabled: false,
    });
  }

  /**
   * Applies one tab selection transition from {@link reduceTabs}.
   * @param e - Event for the reducer.
   * @param count - Current tab count.
   */
  private applyTabsEvent(e: TabsEvent, count: number): TabsState {
    return reduceTabs(this.tabsSnapshot(count), e);
  }

  override firstUpdated(): void {
    this.observeList();
    queueMicrotask(() => this.syncIndicator());
  }

  override connectedCallback(): void {
    super.connectedCallback();
    /* Re-attached after a DOM move — the observer was dropped on disconnect. */
    if (this.hasUpdated) {
      this.observeList();
      queueMicrotask(() => this.syncIndicator());
    }
  }

  private observeList(): void {
    const list = this.renderRoot.querySelector('.tabs');
    this.unobserveRo?.();
    this.unobserveRo = undefined;
    if (list) {
      this.unobserveRo = observeResize(list, () => this.syncIndicator());
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unobserveRo?.();
    this.unobserveRo = undefined;
    this.cancelPillAnim();
  }

  override updated(changed: Map<string, unknown>): void {
    if (changed.has('index') && this.index !== this.current) {
      this.pillSelectionPending = true;
      this.current = this.index;
    }
    // Defer measure — avoid Lit “change-in-update” when setting indicator state
    queueMicrotask(() => this.syncIndicator());
  }

  private cancelPillAnim(): void {
    this.pillAnim?.cancel();
    this.pillAnim = undefined;
  }

  private parseList(value: string): string[] {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private syncIndicator(): void {
    const row = this.renderRoot.querySelector<HTMLElement>('.tabs');
    const tabs = this.renderRoot.querySelectorAll<HTMLElement>('.tab');
    const count = tabs.length;
    const active = tabs[this.current];
    if (!active || !row || count === 0) return;

    let nextWidth: number;
    let physicalLeft: number;

    if (this.variant === 'primary') {
      // Short pill centered on the tab content (icon + label), not full cell
      const content = active.querySelector<HTMLElement>('.content');
      const contentW = content?.offsetWidth ?? 24;
      // M3 primary indicator ≈ content width, min 24dp
      nextWidth = Math.max(24, Math.min(contentW, active.offsetWidth - 16));
      physicalLeft = active.offsetLeft + (active.offsetWidth - nextWidth) / 2;
    } else {
      // Secondary + pill: full tab cell (pill paints a secondary-container capsule)
      physicalLeft = active.offsetLeft;
      nextWidth = active.offsetWidth;
    }

    // inset-inline-start is logical — convert from physical left for RTL
    const rtl = isRtl(row);
    const nextLeft = rtl
      ? row.clientWidth - physicalLeft - nextWidth
      : physicalLeft;

    const to: TabsPillBox = { left: nextLeft, width: nextWidth };
    const from: TabsPillBox = { left: this.indLeft, width: this.indWidth };
    const indexChanged =
      this.pillSelectionPending || this.indicatorIndex !== this.current;
    this.pillSelectionPending = false;

    if (to.left === from.left && to.width === from.width) {
      this.indicatorIndex = this.current;
      return;
    }

    /*
     * Pill + expressive + selection: edge-anchored spring morph.
     * Resize / stuck spring: snap-follow layout each frame (no CSS left/width
     * lag) so equal columns keep start→left, center→symmetric, end→right.
     * Standard / reduce: always snap.
     */
    const animatePill =
      this.variant === 'pill' &&
      indexChanged &&
      allowsExpressiveMotion() &&
      from.width > 1 &&
      to.width > 1;

    if (animatePill) {
      this.indicatorIndex = this.current;
      this.indLeft = to.left;
      this.indWidth = to.width;
      const role = tabsPillEdgeRole(this.current, count);
      void this.updateComplete.then(() => this.playPillMorph(from, to, role));
      return;
    }

    /* Mid selection morph — ignore resize ticks until it finishes */
    if (this.pillAnim && this.pillAnim.playState === 'running' && !indexChanged) {
      return;
    }

    this.cancelPillAnim();
    this.indicatorIndex = this.current;
    this.indLeft = to.left;
    this.indWidth = to.width;
  }

  private playPillMorph(
    from: TabsPillBox,
    to: TabsPillBox,
    role: ReturnType<typeof tabsPillEdgeRole>,
  ): void {
    const el = this.renderRoot.querySelector<HTMLElement>('.indicator');
    if (!el || typeof el.animate !== 'function') return;
    this.cancelPillAnim();
    const frames = buildTabsPillKeyframes(from, to, role);
    this.pillAnim = el.animate(frames, {
      duration: TABS_PILL_SPATIAL_BEZIER.durationMs,
      easing: 'linear',
      fill: 'none',
    });
    const done = () => {
      this.pillAnim = undefined;
      /* Re-measure in case the track resized during the morph */
      queueMicrotask(() => this.syncIndicator());
    };
    this.pillAnim.addEventListener('finish', done, { once: true });
    this.pillAnim.addEventListener('cancel', done, { once: true });
  }

  private async select(i: number): Promise<void> {
    const labels = this.parseList(this.labels || this.getAttribute('labels') || 'Tab 1,Tab 2');
    const next = this.applyTabsEvent({ type: 'select', index: i }, labels.length);
    if (next.index === this.current) return;
    if (!emitLifecycle(this, 'change-start', { source: 'user' })) return;
    this.pillSelectionPending = true;
    this.current = next.index;
    this.index = next.index;
    i = next.index;
    await this.updateComplete;
    this.syncIndicator();
    if (this.pillAnim) {
      try {
        await this.pillAnim.finished;
      } catch {
        /* cancelled */
      }
    } else {
      await waitForMotion(this);
    }
    emitLifecycle(this, 'change-end', { source: 'user', index: i });
    this.emit('k3-change', { index: i });
  }

  /**
   * WAI-ARIA tabs pattern (automatic activation): one tab stop, arrows move
   * between tabs (mirrored in RTL), Home / End jump to the ends.
   */
  private onTabKeydown(e: KeyboardEvent, i: number, count: number): void {
    const rtl = isRtl(this);
    let next = -1;
    if (e.key === 'ArrowRight') next = rtl ? i - 1 : i + 1;
    else if (e.key === 'ArrowLeft') next = rtl ? i + 1 : i - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    else return;
    e.preventDefault();
    next = (next + count) % count;
    const tabs = this.shadowRoot?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs?.[next]?.focus();
    void this.select(next);
  }

  private svgIcon(i: number, raw: string): SVGSVGElement | null {
    const hit = this.svgIcons.get(i);
    if (hit?.raw === raw) return hit.node;
    /* Inside this shadow root ids cannot clobber 'window' — keep gradients working. */
    const node = sanitizeSVG(raw, { allowIds: true });
    this.svgIcons.set(i, { raw, node });
    return node;
  }

  private renderIcon(raw: string | undefined, i: number) {
    if (!raw) return nothing;
    if (raw.includes('<svg')) {
      return html`<span class="icon--svg" part="icon" aria-hidden="true"
        >${this.svgIcon(i, raw) ?? nothing}</span
      >`;
    }
    return html`<span
      class="icon notranslate"
      part="icon"
      translate="no"
      lang="zxx"
      data-k3-icon=${raw}
      aria-hidden="true"
    ></span>`;
  }

  override render() {
    const labels = this.parseList(this.labels || this.getAttribute('labels') || 'Tab 1,Tab 2');
    const icons = this.parseList(this.icons || this.getAttribute('icons') || '');
    const showIcons = this.variant === 'primary' || this.variant === 'pill';

    return html`
      <div
        class=${classMap({
          tabs: true,
          primary: this.variant === 'primary',
          secondary: this.variant === 'secondary',
          pill: this.variant === 'pill',
        })}
        part="tablist"
        role="tablist"
        aria-label=${i18n.t('tabs.list')}
      >
        ${labels.map((label, i) => {
          const icon = this.customIcons[i] || icons[i];
          return html`
            <button
              type="button"
              class=${classMap({
                tab: true,
                'k3-focus-ring': true,
                'k3-focus-ring--inset': this.variant === 'pill',
              })}
              part="tab"
              role="tab"
              ?active=${i === this.current}
              aria-selected=${String(i === this.current)}
              tabindex=${i === this.current ? '0' : '-1'}
              @click=${() => this.select(i)}
              @keydown=${(e: KeyboardEvent) => this.onTabKeydown(e, i, labels.length)}
            >
              <span class="content" part="content">
                ${showIcons ? this.renderIcon(icon, i) : nothing}
                <span class="label" part="label">${label}</span>
              </span>
            </button>
          `;
        })}
        <div
          class="indicator"
          part="indicator"
          style=${styleMap({
            insetInlineStart: `${this.indLeft}px`,
            width: `${this.indWidth}px`,
          })}
        ></div>
      </div>
      <div class="panels" part="panels"><slot></slot></div>
    `;
  }
}
export default K3Tabs;

if (!customElements.get('k3-tabs')) {
  customElements.define('k3-tabs', K3Tabs);
}
