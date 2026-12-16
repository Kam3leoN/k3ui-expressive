import { html, css, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element, stateLayerStyles, hasSlot } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  createNavMenuItemState,
  reduceNavMenuItem,
  type NavMenuItemEvent,
  type NavMenuItemState,
} from './nav-menu-item.state.js';

/** Minimal host surface (avoids circular import with nav-menu.ts). */
export type NavMenuHost = HTMLElement & {
  selectItem: (item: K3NavMenuItem, emit?: boolean) => void;
  activateItem: (item: K3NavMenuItem) => void;
};

const navMenuItemStyles = css`
  :host {
    display: block;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    --k3-nav-menu-item-height: 3rem; /* 48 */
    --k3-nav-menu-item-indent: var(--k3-sys-spacing-space400, 2rem);
    --k3-nav-menu-item-level: 0;
  }
  :host([hidden]) {
    display: none !important;
  }

  .row {
    contain: layout style;
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space150, 0.75rem);
    box-sizing: border-box;
    min-height: var(--k3-nav-menu-item-height);
    padding-inline-start: calc(
      var(--k3-sys-spacing-space200, 1rem) +
        var(--k3-nav-menu-item-indent) * var(--k3-nav-menu-item-level, 0)
    );
    padding-inline-end: var(--k3-sys-spacing-space200, 1rem);
    padding-block: var(--k3-sys-spacing-space100, 0.5rem);
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    color: var(--k3-sys-color-on-surface-variant);
    font: var(--k3-sys-typescale-label-large-weight, 500)
      var(--k3-sys-typescale-label-large-size, 0.875rem) /
      var(--k3-sys-typescale-label-large-line-height, 1.25rem) inherit;
    letter-spacing: var(--k3-sys-typescale-label-large-tracking, 0.00625rem);
    cursor: pointer;
    user-select: none;
    transition:
      background-color var(--k3-sys-motion-duration-short4, 200ms)
        var(--k3-sys-motion-easing-standard, ease),
      color var(--k3-sys-motion-duration-short4, 200ms)
        var(--k3-sys-motion-easing-standard, ease);
  }
  :host([disabled]) .row {
    color: color-mix(in srgb, var(--k3-sys-color-on-surface) 38%, transparent);
    pointer-events: none;
    cursor: default;
  }
  :host([selected]:not([disabled])) .row {
    color: var(--k3-sys-color-on-secondary-container);
    background-color: var(--k3-sys-color-secondary-container);
  }
  :host([data-active][data-focus-visible]:not([disabled])) .row {
    outline: 3px solid var(--k3-sys-color-secondary);
    outline-offset: 2px;
  }

  .icon {
    display: none;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    font-size: 1.5rem;
    line-height: 1;
  }
  .icon[data-has] {
    display: inline-flex;
  }
  .label {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .toggle {
    display: none;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border: 0;
    margin: 0;
    padding: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
  }
  :host([data-expandable]) .toggle {
    display: inline-flex;
  }
  .toggle-icon {
    font-size: 1.25rem;
    line-height: 1;
    transition: transform var(--k3-sys-motion-duration-short4, 200ms)
      var(--k3-sys-motion-easing-standard, ease);
  }
  :host([opened]) .toggle-icon {
    transform: rotate(90deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .toggle-icon {
      transition: none;
    }
  }

  .children {
    display: none;
  }
  :host([opened][data-expandable]) .children {
    display: block;
  }
`;

/**
 * Destination row in a hierarchical `k3-nav-menu` sidebar.
 *
 * Slots: default label · `icon` · `children` (nested items).
 * Nested `k3-nav-menu-item` without a slot are auto-assigned `slot="children"`.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (NavigationDrawerItem), tokens/NavigationDrawerTokens.kt (VERSION v0_210)
 * @see https://m3.material.io/components/navigation-drawer/specs
 * Deviations: nested expandable tree branches; tokens shared via nav-menu
 *   (`NavigationDrawerTokens`).
 *
 * @slot - Label text
 * @slot icon - Leading icon
 * @slot children - Nested `k3-nav-menu-item` rows
 * @csspart row - Interactive row surface
 * @csspart icon - Leading icon wrapper
 * @csspart label - Label wrapper
 * @csspart toggle - Expand/collapse control
 * @csspart children - Nested items group
 */
export class K3NavMenuItem extends K3Element {
  static override styles = [hostReset, stateLayerStyles, navMenuItemStyles];

  @property() value = '';
  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Marks the item as a branch (also auto when children are present). */
  @property({ type: Boolean, reflect: true }) expandable = false;
  /** Expanded branch. */
  @property({ type: Boolean, reflect: true }) opened = false;

  @state() private withIcon = false;
  @state() private withChildren = false;

  private menu: NavMenuHost | null = null;
  private pathItems: K3NavMenuItem[] = [];
  private kids: K3NavMenuItem[] = [];
  private static nextId = 0;

  /** Interactive row element used for scroll-into-view. */
  get labelEl(): HTMLElement | null {
    return this.renderRoot.querySelector('.row');
  }

  /** Whether ancestors are expanded so this row is shown in the tree. */
  get visible(): boolean {
    return !this.pathItems.some((p) => !p.opened);
  }

  /** True when nested children exist or `expandable` is set. */
  get hasChildItems(): boolean {
    return this.withChildren || this.expandable;
  }

  /** Immediate parent branch item, if nested. */
  get parentItem(): K3NavMenuItem | null {
    return this.pathItems[this.pathItems.length - 1] ?? null;
  }

  /** Direct nested destination rows. */
  get childItems(): readonly K3NavMenuItem[] {
    return this.kids;
  }

  /** Nesting depth (1 = root). */
  get level(): number {
    return this.pathItems.length + 1;
  }

  /** Plain-text label for typeahead matching. */
  get typeaheadLabel(): string {
    const labelSlot = this.renderRoot.querySelector('slot:not([name])') as HTMLSlotElement | null;
    if (labelSlot) {
      const text = labelSlot
        .assignedNodes({ flatten: true })
        .map((n) => (n.textContent || '').trim())
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    return (this.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /** Snapshot for the pure reducer (no DOM). */
  private navMenuItemSnapshot(): NavMenuItemState {
    return createNavMenuItemState({
      selected: this.selected,
      opened: this.opened,
      expandable: this.hasChildItems,
      disabled: this.disabled,
    });
  }

  /**
   * Applies one item transition from {@link reduceNavMenuItem}.
   * @param e - Event for the reducer.
   */
  private applyNavMenuItemEvent(e: NavMenuItemEvent): NavMenuItemState {
    const next = reduceNavMenuItem(this.navMenuItemSnapshot(), e);
    if (next.selected !== this.selected) this.selected = next.selected;
    if (next.opened !== this.opened) this.opened = next.opened;
    if (next.expandable && !this.expandable) this.expandable = true;
    return next;
  }

  /** @internal — driven by owning menu. */
  setActiveVisual(active: boolean, focusVisible: boolean): void {
    this.toggleAttribute('data-active', active);
    this.toggleAttribute('data-focus-visible', focusVisible);
  }

  /** Expands a branch when the item has children. */
  expand(): void {
    this.applyNavMenuItemEvent({ type: 'expand' });
  }

  /** Collapses a branch when the item has children. */
  collapse(): void {
    this.applyNavMenuItemEvent({ type: 'collapse' });
  }

  /** Toggles expand/collapse for a branch item. */
  toggle(): void {
    this.applyNavMenuItemEvent({ type: 'toggle-expand' });
  }

  private rebuildPath(): void {
    this.pathItems = [];
    for (
      let el = this.parentElement?.closest('k3-nav-menu-item') as K3NavMenuItem | null;
      el;
      el = el.parentElement?.closest('k3-nav-menu-item') as K3NavMenuItem | null
    ) {
      this.pathItems.push(el);
    }
    this.pathItems.reverse();
    this.style.setProperty('--k3-nav-menu-item-level', String(this.level - 1));
    this.setAttribute('aria-level', String(this.level));
  }

  private syncMenu(): void {
    this.menu = this.closest('k3-nav-menu') as NavMenuHost | null;
  }

  /** Promote nested items into the children slot when authors omit `slot`. */
  private promoteNestedItems(): void {
    for (const child of [...this.children]) {
      if (child.localName !== 'k3-nav-menu-item') continue;
      if (!child.hasAttribute('slot')) child.setAttribute('slot', 'children');
    }
  }

  private collectKids(): void {
    this.promoteNestedItems();
    this.kids = [
      ...this.querySelectorAll(':scope > k3-nav-menu-item[slot="children"]'),
    ] as K3NavMenuItem[];
    this.withChildren = this.kids.length > 0;
    if (this.withChildren) this.expandable = true;
    this.toggleAttribute('data-expandable', this.hasChildItems);
    this.ariaExpanded = this.hasChildItems ? String(this.opened) : null;
  }

  private onIconSlot = (): void => {
    this.withIcon = hasSlot(this, 'icon');
  };

  private onLabelSlot = (): void => {
    /* Nested items without slot land here first — promote then refresh. */
    this.collectKids();
  };

  private onChildrenSlot = (): void => {
    this.collectKids();
  };

  private onRowClick = (e: Event): void => {
    if (this.disabled) return;
    if ((e.target as Element).closest('.toggle')) return;
    this.menu?.activateItem(this);
    if (this.hasChildItems && !this.value) {
      this.toggle();
      return;
    }
    this.menu?.selectItem(this, true);
    if (this.hasChildItems) this.expand();
  };

  private onToggleClick = (e: Event): void => {
    e.stopPropagation();
    if (this.disabled || !this.hasChildItems) return;
    this.menu?.activateItem(this);
    this.toggle();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.id) this.id = `k3-nav-menu-item-${K3NavMenuItem.nextId++}`;
    this.setAttribute('role', 'treeitem');
    this.rebuildPath();
    this.syncMenu();
    this.collectKids();
    this.onIconSlot();
  }

  override disconnectedCallback(): void {
    this.menu = null;
    this.pathItems = [];
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    this.syncMenu();
    if (changed.has('selected')) {
      this.ariaSelected = String(this.selected);
      if (this.selected) this.setAttribute('aria-current', 'page');
      else this.removeAttribute('aria-current');
    }
    if (changed.has('opened') || changed.has('expandable') || changed.has('withChildren')) {
      this.ariaExpanded = this.hasChildItems ? String(this.opened) : null;
      this.toggleAttribute('data-expandable', this.hasChildItems);
    }
    if (changed.has('disabled')) {
      this.ariaDisabled = this.disabled ? 'true' : null;
    }
  }

  override render() {
    return html`
      <div
        class=${classMap({ row: true, 'k3-state-layer': true })}
        part="row"
        @click=${this.onRowClick}
      >
        <span class="icon" part="icon" ?data-has=${this.withIcon}>
          <slot name="icon" @slotchange=${this.onIconSlot}></slot>
        </span>
        <span class="label" part="label"
          ><slot @slotchange=${this.onLabelSlot}></slot
        ></span>
        <button
          type="button"
          class="toggle"
          part="toggle"
          tabindex="-1"
          aria-hidden="true"
          @click=${this.onToggleClick}
        >
          <span
            class="toggle-icon ms notranslate"
            translate="no"
            lang="zxx"
            data-k3-icon="chevron_right"
            aria-hidden="true"
          ></span>
        </button>
      </div>
      <div class="children" part="children" role="group">
        <slot name="children" @slotchange=${this.onChildrenSlot}></slot>
      </div>
    `;
  }
}

export default K3NavMenuItem;

if (!customElements.get('k3-nav-menu-item')) {
  customElements.define('k3-nav-menu-item', K3NavMenuItem);
}
