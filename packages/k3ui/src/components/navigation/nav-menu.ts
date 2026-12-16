import { html, css, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { K3Element, edgeScrollbarStyles } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  createNavMenuState,
  reduceNavMenu,
  type NavMenuEvent,
  type NavMenuState,
} from './nav-menu.state.js';
import { K3NavMenuItem } from './nav-menu-item.js';

if (!customElements.get('k3-nav-menu-item')) {
  customElements.define('k3-nav-menu-item', K3NavMenuItem);
}

const navMenuStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: 0;
    color: var(--k3-sys-color-on-surface);
    outline: none;
  }
  :host([hidden]) {
    display: none !important;
  }
  .base {
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    box-sizing: border-box;
    max-block-size: 100%;
  }
  .base.k3-scroll {
    overflow: auto;
    overscroll-behavior-x: contain;
    overscroll-behavior-y: contain;
  }
  .heading {
    margin: 0;
    padding-inline: var(--k3-sys-spacing-space200, 1rem);
    padding-block: var(--k3-sys-spacing-space100, 0.5rem);
    color: var(--k3-sys-color-on-surface-variant);
    font: var(--k3-sys-typescale-title-small-weight, 500)
      var(--k3-sys-typescale-title-small-size, 0.875rem) /
      var(--k3-sys-typescale-title-small-line-height, 1.25rem) inherit;
  }
  .heading:empty {
    display: none;
  }
  .list {
    display: block;
    margin: 0;
    padding: 0;
  }
`;

/**
 * Hierarchical sidebar navigation — distinct from overlay `k3-menu`.
 *
 * Uses tree semantics (`role=navigation` host + `role=tree` list) with
 * `aria-current="page"` on the selected item.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (NavigationDrawerItem destinations), tokens/NavigationDrawerTokens.kt
 *   (VERSION v0_210)
 * @see https://m3.material.io/components/navigation-drawer/specs
 * Deviations: web tree APG (`role=navigation` + `role=tree`); not a drawer
 *   sheet — overlay menus stay on `k3-menu`.
 *
 * ```html
 * <k3-nav-menu label="Destinations">
 *   <k3-nav-menu-item value="home" selected>Home</k3-nav-menu-item>
 *   <k3-nav-menu-item value="mail" expandable opened>
 *     Mail
 *     <k3-nav-menu-item slot="children" value="inbox">Inbox</k3-nav-menu-item>
 *   </k3-nav-menu-item>
 * </k3-nav-menu>
 * ```
 *
 * @fires k3-select — `{ value }` when a destination is chosen
 */
export class K3NavMenu extends K3Element {
  static override styles = [hostReset, edgeScrollbarStyles, navMenuStyles];

  /** Accessible name (also rendered as an optional heading when set). */
  @property() label = '';

  private itemsCache: K3NavMenuItem[] = [];
  private active: K3NavMenuItem | null = null;
  private ignoreFocusVisible = false;
  private readonly onKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
  private readonly onPointerDown = () => {
    this.ignoreFocusVisible = true;
    this.syncFocusVisual();
  };
  private readonly onFocusIn = () => this.syncFocusVisual();
  private readonly onFocusOut = () => this.syncFocusVisual();

  /** Flat list of destination rows (including nested). */
  get items(): readonly K3NavMenuItem[] {
    return this.itemsCache;
  }

  /** Currently selected destination, if any. */
  get selected(): K3NavMenuItem | null {
    return this.itemsCache.find((i) => i.selected) ?? null;
  }

  /** Snapshot for the pure reducer (no DOM). */
  private navMenuSnapshot(): NavMenuState {
    return createNavMenuState({
      selectedValue: this.selected?.value ?? '',
      activeValue: this.active?.value ?? '',
      disabled: false,
    });
  }

  /**
   * Applies one nav-menu transition from {@link reduceNavMenu}.
   * @param e - Event for the reducer.
   */
  private applyNavMenuEvent(e: NavMenuEvent): NavMenuState {
    return reduceNavMenu(this.navMenuSnapshot(), e);
  }

  private visibleItems(): K3NavMenuItem[] {
    return this.itemsCache.filter((i) => i.visible && !i.disabled);
  }

  /**
   * Marks a destination as current and activates it.
   * @param item - Destination row.
   * @param emit - Whether to fire `k3-select`.
   */
  selectItem(item: K3NavMenuItem, emit = true): void {
    if (item.disabled) return;
    const next = this.applyNavMenuEvent({ type: 'select', value: item.value });
    for (const other of this.itemsCache) {
      if (other !== item && other.selected) other.selected = false;
    }
    item.selected = next.selectedValue === item.value;
    this.activateItem(item);
    if (emit) this.emit('k3-select', { value: item.value });
  }

  /**
   * Moves keyboard / visual focus to a destination without selecting.
   * @param item - Destination row.
   */
  activateItem(item: K3NavMenuItem): void {
    this.applyNavMenuEvent({ type: 'activate', value: item.value });
    this.setActiveItem(item);
  }

  /**
   * @param scroll Reveal the row (user / API moves). False for the implicit
   *   first-item bookkeeping on connect — that must not scroll the page.
   */
  private setActiveItem(item: K3NavMenuItem | null, scroll = true): void {
    this.active = item;
    if (item) {
      this.setAttribute('aria-activedescendant', item.id);
      const row = item.labelEl;
      if (scroll && row && typeof row.scrollIntoView === 'function') {
        row.scrollIntoView({ block: 'nearest' });
      }
    } else {
      this.removeAttribute('aria-activedescendant');
    }
    this.syncFocusVisual();
  }

  private refreshItems(): void {
    this.itemsCache = [...this.querySelectorAll('k3-nav-menu-item')] as K3NavMenuItem[];
    if (this.active && !this.itemsCache.includes(this.active)) {
      this.setActiveItem(this.itemsCache.find((i) => i.visible && !i.disabled) ?? null, false);
    } else if (!this.active) {
      const selected = this.itemsCache.find((i) => i.selected && i.visible && !i.disabled);
      const first = this.itemsCache.find((i) => i.visible && !i.disabled);
      this.setActiveItem(selected ?? first ?? null, false);
    }
    this.syncFocusVisual();
  }

  private syncFocusVisual(): void {
    const focused = this.matches(':focus-within') || this.matches(':focus');
    const focusVisible = focused && !this.ignoreFocusVisible;
    for (const item of this.itemsCache) {
      const active = item === this.active;
      item.setActiveVisual(active && focused, active && focusVisible);
    }
  }

  private activateFirstChild(item: K3NavMenuItem): void {
    if (!item.hasChildItems || !item.opened) return;
    const child = item.childItems.find((c) => !c.disabled);
    if (child) this.setActiveItem(child);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.ignoreFocusVisible = false;
    this.syncFocusVisual();
    const item = this.active;
    if (e.defaultPrevented || !item || item.disabled) return;
    const rtl = getComputedStyle(this).direction === 'rtl';

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault();
        const vis = this.visibleItems();
        const i = vis.indexOf(item);
        if (vis[i + 1]) this.setActiveItem(vis[i + 1]!);
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        const vis = this.visibleItems();
        const i = vis.indexOf(item);
        if (vis[i - 1]) this.setActiveItem(vis[i - 1]!);
        break;
      }
      case 'Home': {
        e.preventDefault();
        const vis = this.visibleItems();
        if (vis[0]) this.setActiveItem(vis[0]);
        break;
      }
      case 'End': {
        e.preventDefault();
        const vis = this.visibleItems();
        if (vis[vis.length - 1]) this.setActiveItem(vis[vis.length - 1]!);
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (item.hasChildItems && !item.value) {
          item.toggle();
        } else {
          this.selectItem(item, true);
        }
        break;
      }
      case 'ArrowLeft':
      case 'Left': {
        e.preventDefault();
        if (!rtl) {
          if (item.hasChildItems && item.opened) item.collapse();
          else if (item.parentItem) this.setActiveItem(item.parentItem);
        } else if (item.hasChildItems && !item.opened) {
          item.expand();
        } else {
          this.activateFirstChild(item);
        }
        break;
      }
      case 'ArrowRight':
      case 'Right': {
        e.preventDefault();
        if (rtl) {
          if (item.hasChildItems && item.opened) item.collapse();
          else if (item.parentItem) this.setActiveItem(item.parentItem);
        } else if (item.hasChildItems && !item.opened) {
          item.expand();
        } else {
          this.activateFirstChild(item);
        }
        break;
      }
      default:
        break;
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', 'navigation');
    this.setAttribute('tabindex', '0');
    this.addEventListener('keydown', this.onKeyDown);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.onKeyDown);
    this.removeEventListener('pointerdown', this.onPointerDown);
    this.removeEventListener('focusin', this.onFocusIn);
    this.removeEventListener('focusout', this.onFocusOut);
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('label')) {
      if (this.label) this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
    }
  }

  override firstUpdated(): void {
    this.refreshItems();
  }

  private onSlotChange = (): void => {
    this.refreshItems();
    this.itemsCache.forEach((i) => i.requestUpdate());
  };

  override render() {
    return html`
      <div class="base k3-scroll" part="nav">
        ${this.label
          ? html`<p class="heading" part="heading">${this.label}</p>`
          : null}
        <div class="list" part="list" role="tree">
          <slot @slotchange=${this.onSlotChange}></slot>
        </div>
      </div>
    `;
  }
}

export default K3NavMenu;

if (!customElements.get('k3-nav-menu')) {
  customElements.define('k3-nav-menu', K3NavMenu);
}
