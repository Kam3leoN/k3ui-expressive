import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  handleFocusNavKey,
  hasNamedSlot,
  isRtl,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  ToolbarSpecs,
  type ToolbarArrangement,
  type ToolbarColor,
  type ToolbarFabPosition,
  type ToolbarLayout,
  type ToolbarOrientation,
  type ToolbarPlacement,
  type ToolbarScrollBehavior,
  type ToolbarShape,
  type ToolbarVariant,
} from './toolbar.specs.js';
import { toolbarStyles } from './toolbar.styles.js';

export type {
  ToolbarArrangement,
  ToolbarColor,
  ToolbarFabPosition,
  ToolbarLayout,
  ToolbarOrientation,
  ToolbarPlacement,
  ToolbarScrollBehavior,
  ToolbarShape,
  ToolbarVariant,
} from './toolbar.specs.js';
export { ToolbarSpecs } from './toolbar.specs.js';

/** Scroll source for 'scroll-behavior' — the window or any scrollable element. */
export type ToolbarScrollTarget = HTMLElement | Window;

/**
 * Light-DOM rule (adopted once): a collapsed docked bar keeps its icon + label
 * buttons on screen, focusable and named, but hides the label text visually.
 * Shadow styles cannot reach a slotted button's parts, hence the document sheet.
 */
const COLLAPSED_LABEL_CSS = `
k3-toolbar[collapsed] > k3-button::part(label) {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}`;
let collapsedSheetAdopted = false;
function adoptCollapsedLabelSheet(): void {
  if (collapsedSheetAdopted) return;
  collapsedSheetAdopted = true;
  try {
    if (
      typeof CSSStyleSheet === 'undefined' ||
      !('adoptedStyleSheets' in document)
    ) {
      return;
    }
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(COLLAPSED_LABEL_CSS);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } catch {
    /* Constructable stylesheets unavailable — labels simply stay visible. */
  }
}

/**
 * Material 3 Expressive Toolbar — docked or floating action container.
 *
 * Slots are flexible: icon buttons, buttons, text fields, dividers.
 * Pair a FAB via 'slot="fab"' (8dp gap · FAB 56dp · toolbar 64dp).
 *
 * Options
 * - 'variant' docked | floating · 'color' standard | vibrant
 * - 'orientation' horizontal | vertical (floating only)
 * - 'arrangement' spread | center (docked only)
 * - 'placement' none | bottom | top | start | end (inside a relative container)
 * - 'fab-position' start | end · 'flat' removes the floating shadow
 * - 'scroll-behavior' none | exit | collapse · 'scroll-threshold' (px)
 * - 'overflow-label' / 'overflow-icon' + a 'slot="overflow"' menu
 *
 * Keyboard: one tab stop (roving) — arrows, Home / End; the paired FAB is its
 * own stop. A hidden toolbar and its FAB are inert.
 *
 * Material 3 Expressive: prefer this over the legacy bottom app bar. Do **not** show a
 * toolbar together with a navigation bar.
 *
 * ```html
 * <k3-toolbar variant="floating" color="vibrant" placement="bottom">
 *   <k3-icon-button variant="standard" label="Bold">…</k3-icon-button>
 *   <k3-fab slot="fab" size="default">…</k3-fab>
 * </k3-toolbar>
 *
 * <k3-toolbar variant="docked" arrangement="spread" scroll-behavior="collapse">
 *   <k3-icon-button label="Archive">…</k3-icon-button>
 *   <div slot="overflow">…a menu element…</div>
 * </k3-toolbar>
 * ```
 *
 * @fires show - Back on screen (scroll 'exit' or show()). Does not bubble.
 * @fires hide - Left the screen (scroll 'exit' or hide()). Does not bubble.
 * @fires collapse - Docked bar shrank on scroll down. Does not bubble.
 * @fires expand - Docked bar restored on scroll up. Does not bubble.
 *
 * @csspart toolbar - Outer shell (bar + FAB).
 * @csspart bar - The element with role="toolbar".
 * @csspart fab - FAB container.
 * @csspart overflow - Overflow ("more") button.
 * @cssprop --k3-toolbar-shape - Overrides the container corner shape.
 *
 * @see https://m3.material.io/components/toolbars/overview
 * @see ./toolbar.specs.ts
 */
export class K3Toolbar extends K3Element {
  static override styles = [
    hostReset,
    ...(Array.isArray(toolbarStyles) ? toolbarStyles : [toolbarStyles]),
  ];

  /**
   * 'floating' — pill · elevated · contextual (default).
   * 'docked' — full-width bottom strip (replaces bottom app bar).
   */
  @property({ reflect: true }) variant: ToolbarVariant =
    ToolbarSpecs.defaultVariant;
  /** 'standard' surface-container · 'vibrant' primary-container. */
  @property({ reflect: true }) color: ToolbarColor = ToolbarSpecs.defaultColor;
  /** Horizontal (default) or vertical — vertical is for floating only. */
  @property({ reflect: true }) orientation: ToolbarOrientation =
    ToolbarSpecs.defaultOrientation;
  /**
   * Docked item arrangement:
   * - 'center' — centred, fixed 32dp gaps
   * - 'spread' — items spread across the width
   */
  @property({ reflect: true }) arrangement: ToolbarArrangement =
    ToolbarSpecs.defaultArrangement;

  /**
   * Legacy alias of 'arrangement' — 'cluster' = 'center'.
   * @deprecated Prefer 'arrangement'.
   */
  @property({ attribute: 'layout', noAccessor: true })
  get layout(): ToolbarLayout {
    return this.arrangement === 'spread' ? 'spread' : 'cluster';
  }
  set layout(v: ToolbarLayout) {
    this.arrangement = v === 'spread' ? 'spread' : 'center';
  }

  /**
   * Position inside a 'position: relative' container. 'none' keeps the toolbar
   * in flow. A docked toolbar only accepts 'bottom'.
   */
  @property({ reflect: true }) placement: ToolbarPlacement =
    ToolbarSpecs.defaultPlacement;
  /** Which end of the toolbar the paired FAB sits at. */
  @property({ attribute: 'fab-position', reflect: true })
  fabPosition: ToolbarFabPosition = ToolbarSpecs.defaultFabPosition;
  /**
   * Floating corners — 'full' pill (default) · 'rounded' Extra large 28dp
   * (Meet-like flatter capsule). Ignored for docked (always square).
   */
  @property({ reflect: true }) shape: ToolbarShape = ToolbarSpecs.defaultShape;
  /**
   * Show 'slot="expand"' above the actions row (Meet reactions strip).
   * Opens with the same scaleY enter as menus (FastSpatial).
   */
  @property({ type: Boolean, reflect: true }) expanded = false;
  /** Docked only — stick to bottom of scrollport. */
  @property({ type: Boolean, reflect: true }) sticky = false;
  /** Docked only — subtle top elevation shadow. */
  @property({ type: Boolean, reflect: true }) elevated = false;
  /** Floating only — drop the level-1 shadow (equivalent to elevated: false). */
  @property({ type: Boolean, reflect: true }) flat = false;

  /** 'none' · 'exit' (hide on scroll down) · 'collapse' (docked: 64 → 48dp). */
  @property({ attribute: 'scroll-behavior', reflect: true })
  scrollBehavior: ToolbarScrollBehavior = ToolbarSpecs.defaultScrollBehavior;
  /** Scroll distance in px that triggers 'exit' / 'collapse' and the way back. */
  @property({ type: Number, attribute: 'scroll-threshold' })
  scrollThreshold: number = ToolbarSpecs.scrollThreshold;
  /** Element that scrolls for 'exit' / 'collapse' — defaults to the window. */
  @property({ attribute: false }) scrollTarget: ToolbarScrollTarget | null = null;

  /** Overflow button accessible name (when a 'slot="overflow"' menu is given). */
  @property({ attribute: 'overflow-label' }) overflowLabel: string =
    ToolbarSpecs.defaultOverflowLabel;
  /** Overflow button Material Symbol. */
  @property({ attribute: 'overflow-icon' }) overflowIcon: string =
    ToolbarSpecs.defaultOverflowIcon;

  /** Accessible name for the toolbar landmark ('aria-label' also works). */
  @property() label = '';
  /** Observes the host 'aria-label' attribute so renames re-render. */
  @property({ attribute: 'aria-label' }) hostAriaLabel: string | null = null;

  /** Docked bar shrank on scroll (read-only state, reflected). */
  @property({ type: Boolean, reflect: true }) collapsed = false;

  @state() private hasLeading = false;
  @state() private hasTrailing = false;
  @state() private hasFab = false;
  @state() private hasExpand = false;
  @state() private hasOverflow = false;
  @state() private offscreen = false;
  @state() private overflowOpen = false;

  private lastScrollPos = 0;
  private scrollAccum = 0;
  private boundScrollTarget: ToolbarScrollTarget | null = null;
  private activeItem: HTMLElement | null = null;

  /** The element with role="toolbar". */
  get bar(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.bar');
  }

  /** The overflow ("more") button, or null when there is no overflow menu. */
  get overflowButton(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.overflow-btn');
  }

  private get effectiveScrollBehavior(): ToolbarScrollBehavior {
    if (this.scrollBehavior === 'collapse' && this.variant !== 'docked') {
      return 'none';
    }
    return this.scrollBehavior === 'exit' || this.scrollBehavior === 'collapse'
      ? this.scrollBehavior
      : 'none';
  }

  private get accessibleName(): string {
    return (
      this.label ||
      this.hostAriaLabel ||
      ToolbarSpecs.defaultLabel
    );
  }

  private syncSlots = (): void => {
    this.hasLeading = hasNamedSlot(this, 'leading');
    this.hasTrailing = hasNamedSlot(this, 'trailing');
    this.hasFab = hasNamedSlot(this, 'fab');
    this.hasExpand = hasNamedSlot(this, 'expand');
    this.hasOverflow = hasNamedSlot(this, 'overflow');
    queueMicrotask(() => this.syncRoving());
  };

  override connectedCallback(): void {
    super.connectedCallback();
    adoptCollapsedLabelSheet();
    this.addEventListener('slotchange', this.syncSlots, true);
    this.addEventListener('keydown', this.onKeydown);
    this.addEventListener('focusin', this.onFocusin);
    this.bindScroll();
  }

  override disconnectedCallback(): void {
    this.removeEventListener('slotchange', this.syncSlots, true);
    this.removeEventListener('keydown', this.onKeydown);
    this.removeEventListener('focusin', this.onFocusin);
    this.unbindScroll();
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    this.syncSlots();
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    /* Vertical only makes sense on floating — coerce docked to horizontal before render */
    if (
      (changed.has('variant') || changed.has('orientation')) &&
      this.variant === 'docked' &&
      this.orientation === 'vertical'
    ) {
      this.orientation = 'horizontal';
    }
    /* Docked sits at the bottom only — any other placement is coerced */
    if (
      (changed.has('variant') || changed.has('placement')) &&
      this.variant === 'docked' &&
      this.placement !== 'none' &&
      this.placement !== 'bottom'
    ) {
      this.placement = 'bottom';
    }
    /* Collapse is a docked-only behaviour */
    if (
      (changed.has('variant') || changed.has('scrollBehavior')) &&
      this.collapsed &&
      this.effectiveScrollBehavior !== 'collapse'
    ) {
      this.collapsed = false;
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('offscreen')) {
      this.toggleAttribute('data-hidden', this.offscreen);
    }
    if (
      changed.has('scrollBehavior') ||
      changed.has('scrollTarget') ||
      changed.has('variant') ||
      changed.has('scrollThreshold')
    ) {
      this.bindScroll();
    }
    if (changed.has('orientation') || changed.has('hasOverflow')) {
      queueMicrotask(() => this.syncRoving());
    }
  }

  /* ── Public API ────────────────────────────────────────────────────────── */

  /** Bring the toolbar (and its FAB) back on screen. */
  show(): this {
    this.setOffscreen(false);
    return this;
  }

  /** Move the toolbar off screen and out of the focus order (inert). */
  hide(): this {
    this.setOffscreen(true);
    return this;
  }

  /** Whether the toolbar is on screen. */
  isVisible(): boolean {
    return !this.offscreen;
  }

  setColor(color: ToolbarColor): this {
    this.color = color === 'vibrant' ? 'vibrant' : 'standard';
    return this;
  }

  getColor(): ToolbarColor {
    return this.color;
  }

  /** Append an item to the default slot (before the overflow button). */
  add(item: HTMLElement): HTMLElement {
    this.appendChild(item);
    return item;
  }

  /** Remove an item previously added or slotted by default. */
  remove(): void;
  remove(item: HTMLElement): this;
  remove(item?: HTMLElement): this | void {
    /* Element.remove() (no argument) still detaches the toolbar itself. */
    if (!item) {
      super.remove();
      return;
    }
    if (item.parentElement === this) item.remove();
    return this;
  }

  /** Item elements — default slot, excluding the overflow button. */
  getItems(): HTMLElement[] {
    return [...this.children].filter(
      (c): c is HTMLElement => c instanceof HTMLElement && !c.hasAttribute('slot'),
    );
  }

  /* ── Show / hide ───────────────────────────────────────────────────────── */

  private setOffscreen(next: boolean): void {
    if (this.offscreen === next) return;
    this.offscreen = next;
    this.toggleAttribute('data-hidden', next);
    this.dispatchEvent(new CustomEvent(next ? 'hide' : 'show'));
  }

  private setCollapsed(next: boolean): void {
    if (this.collapsed === next) return;
    this.collapsed = next;
    this.dispatchEvent(new CustomEvent(next ? 'collapse' : 'expand'));
  }

  /* ── Scroll behaviour ──────────────────────────────────────────────────── */

  private scrollPos(target: ToolbarScrollTarget): number {
    return target instanceof Window ? target.scrollY : target.scrollTop;
  }

  private bindScroll(): void {
    this.unbindScroll();
    if (!this.isConnected || this.effectiveScrollBehavior === 'none') return;
    const target = this.scrollTarget ?? window;
    this.boundScrollTarget = target;
    this.lastScrollPos = this.scrollPos(target);
    this.scrollAccum = 0;
    target.addEventListener('scroll', this.onScroll, { passive: true });
  }

  private unbindScroll(): void {
    this.boundScrollTarget?.removeEventListener('scroll', this.onScroll);
    this.boundScrollTarget = null;
  }

  private onScroll = (): void => {
    const target = this.boundScrollTarget;
    if (!target) return;
    const behavior = this.effectiveScrollBehavior;
    const pos = this.scrollPos(target);
    const delta = pos - this.lastScrollPos;
    this.lastScrollPos = pos;

    /* Back at the top — always restore */
    if (pos <= 0) {
      this.scrollAccum = 0;
      if (behavior === 'exit') this.show();
      else if (behavior === 'collapse') this.setCollapsed(false);
      return;
    }

    if (delta === 0) return;
    if (Math.sign(delta) !== Math.sign(this.scrollAccum)) this.scrollAccum = 0;
    this.scrollAccum += delta;

    const threshold = Math.max(0, this.scrollThreshold);
    if (this.scrollAccum >= threshold) {
      this.scrollAccum = 0;
      if (behavior === 'exit') this.hide();
      else if (behavior === 'collapse') this.setCollapsed(true);
    } else if (this.scrollAccum <= -threshold) {
      this.scrollAccum = 0;
      if (behavior === 'exit') this.show();
      else if (behavior === 'collapse') this.setCollapsed(false);
    }
  };

  /* ── Roving focus (one tab stop) ───────────────────────────────────────── */

  /** Navigable actions in visual order — leading · default · trailing · overflow. */
  private navItems(): HTMLElement[] {
    const slotted = (name: string | null): HTMLElement[] =>
      [...this.children].filter(
        (c): c is HTMLElement =>
          c instanceof HTMLElement &&
          (name === null ? !c.hasAttribute('slot') : c.getAttribute('slot') === name),
      );
    const items = [
      ...(this.arrangement === 'spread' ? slotted('leading') : []),
      ...slotted(null),
      ...(this.arrangement === 'spread' ? slotted('trailing') : []),
    ].filter(
      (el) =>
        !el.hasAttribute('disabled') &&
        !(el as HTMLElement & { disabled?: boolean }).disabled &&
        !el.hidden,
    );
    const more = this.overflowButton;
    if (more) items.push(more);
    return items;
  }

  /** The control that really takes focus inside an item host. */
  private focusableOf(item: HTMLElement): HTMLElement {
    const inner = item.shadowRoot?.querySelector<HTMLElement>(
      'button, a[href], input, textarea, select, [tabindex]',
    );
    return inner ?? item;
  }

  private syncRoving(): void {
    const items = this.navItems();
    if (!items.length) return;
    if (!this.activeItem || !items.includes(this.activeItem)) {
      this.activeItem = items[0]!;
    }
    for (const item of items) {
      const stop = item === this.activeItem;
      const apply = (): void =>
        this.focusableOf(item).setAttribute('tabindex', stop ? '0' : '-1');
      const pending = (item as HTMLElement & { updateComplete?: Promise<unknown> })
        .updateComplete;
      if (pending) void pending.then(apply);
      else apply();
    }
  }

  private onFocusin = (e: FocusEvent): void => {
    const path = e.composedPath();
    const items = this.navItems();
    const hit = items.find((it) => path.includes(it));
    if (hit && hit !== this.activeItem) {
      this.activeItem = hit;
      this.syncRoving();
    }
  };

  private onKeydown = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    /* Inside a text field the arrows / Home / End edit the text */
    const origin = e.composedPath()[0];
    if (
      origin instanceof HTMLElement &&
      origin.closest(
        'input, textarea, select, [contenteditable=""], [contenteditable="true"], k3-text-field',
      )
    ) {
      return;
    }
    /* Only the actions row — the expand strip and the FAB manage themselves */
    if (!e.composedPath().some((n) => n === this.bar)) return;
    const items = this.navItems();
    if (items.length < 2) return;
    const nav = handleFocusNavKey(e, items, {
      orientation: this.orientation === 'vertical' ? 'vertical' : 'horizontal',
      wrap: false,
      homeEnd: true,
      rtl: isRtl(this),
      focusItem: (el) => {
        this.activeItem = el;
        this.syncRoving();
        this.focusableOf(el).focus();
      },
    });
    if (nav.handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  /* ── Overflow menu ─────────────────────────────────────────────────────── */

  private overflowMenu(): (HTMLElement & {
    show?: (focus?: 'menu' | 'none') => Promise<boolean>;
    hide?: (reason?: string) => unknown;
    visible?: boolean;
    open?: boolean;
    positioningAnchor?: HTMLElement | null;
  }) | null {
    return (
      [...this.children].find(
        (c): c is HTMLElement => c.getAttribute('slot') === 'overflow',
      ) ?? null
    );
  }

  private onOverflowClick = (e: Event): void => {
    e.stopPropagation();
    const menu = this.overflowMenu();
    const btn = this.overflowButton;
    if (!menu || !btn) return;
    if (menu.visible || menu.open) {
      void menu.hide?.('user');
      this.overflowOpen = false;
      return;
    }
    menu.positioningAnchor = btn;
    this.overflowOpen = true;
    menu.addEventListener(
      'k3-close-end',
      () => {
        this.overflowOpen = false;
      },
      { once: true },
    );
    void menu.show?.('menu');
  };

  override render() {
    return html`
      <div
        class="shell"
        part="shell toolbar"
        ?inert=${this.offscreen}
        aria-hidden=${this.offscreen ? 'true' : nothing}
      >
        <div
          class="bar"
          part="container bar"
          role="toolbar"
          aria-orientation=${this.orientation}
          aria-expanded=${this.expanded ? 'true' : 'false'}
          aria-label=${this.accessibleName}
        >
          <div
            class=${classMap({ expand: true, has: this.hasExpand })}
            part="expand"
          >
            <div class="expand-clip">
              <div class="expand-surface" part="expand-surface">
                <slot name="expand" @slotchange=${this.syncSlots}></slot>
              </div>
            </div>
          </div>
          <div class="actions" part="actions">
            <div
              class=${classMap({ leading: true, has: this.hasLeading })}
              part="leading"
            >
              <slot name="leading" @slotchange=${this.syncSlots}></slot>
            </div>
            <div class="middle" part="middle">
              <slot @slotchange=${this.syncSlots}></slot>
            </div>
            <div
              class=${classMap({ trailing: true, has: this.hasTrailing })}
              part="trailing"
            >
              <slot name="trailing" @slotchange=${this.syncSlots}></slot>
            </div>
            ${this.hasOverflow
              ? html`<k3-icon-button
                  class="overflow-btn"
                  part="overflow"
                  variant="standard"
                  label=${this.overflowLabel}
                  aria-haspopup="menu"
                  aria-expanded=${this.overflowOpen ? 'true' : 'false'}
                  @k3-click=${this.onOverflowClick}
                  ><span
                    class="ms notranslate"
                    translate="no"
                    lang="zxx"
                    data-k3-icon=${this.overflowIcon}
                  ></span
                ></k3-icon-button>`
              : nothing}
            <slot name="overflow" @slotchange=${this.syncSlots}></slot>
          </div>
        </div>
        <div class=${classMap({ fab: true, has: this.hasFab })} part="fab">
          <slot name="fab" @slotchange=${this.syncSlots}></slot>
        </div>
      </div>
    `;
  }
}
export default K3Toolbar;

if (!customElements.get('k3-toolbar')) {
  customElements.define('k3-toolbar', K3Toolbar);
}
