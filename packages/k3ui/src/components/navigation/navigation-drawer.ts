import { html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import {
  K3Element,
  FocusTrap,
  edgeScrollbarStyles,
  prefersReducedMotion,
  runOpenClose,
} from '../../core/index.js';
import { overlayStack } from '../../core/overlay-stack.js';
import { hostReset } from '../_shared.js';
import { navigationDrawerStyles } from './navigation-drawer.styles.js';
import {
  K3NavigationDrawerItem,
  type NavigationDrawerItemType,
} from './navigation-drawer-item.js';
import {
  createNavigationDrawerState,
  reduceNavigationDrawer,
  type NavigationDrawerEvent,
  type NavigationDrawerState,
} from './navigation-drawer.state.js';

export type NavigationDrawerVariant = 'standard' | 'modal';
export type NavigationDrawerPosition = 'start' | 'end';

function parseWidth(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '22.5rem';
  if (typeof value === 'number' && Number.isFinite(value)) return `${value}px`;
  const raw = String(value).trim();
  if (/^\d+(\.\d+)?$/.test(raw)) return `${raw}px`;
  return raw;
}

/**
 * Navigation drawer — top-level destinations in a vertical edge list.
 *
 * - **variant** `standard` (inline width) · `modal` (scrim + slide)
 * - **position** `start` · `end` (RTL-aware)
 * - Slotted {@link K3NavigationDrawerItem} destinations, dividers, sections
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (DrawerState, DrawerValue), tokens/NavigationDrawerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-drawer
 */
export class K3NavigationDrawer extends K3Element {
  static override styles = [hostReset, edgeScrollbarStyles, ...navigationDrawerStyles];

  /** Inline in layout, or over the page with a scrim. */
  @property({ reflect: true }) variant: NavigationDrawerVariant = 'standard';

  /** Which edge it anchors to. */
  @property({ reflect: true }) position: NavigationDrawerPosition = 'start';

  @property({ type: Boolean, reflect: true }) open = false;

  /** Scrim / Escape close a modal drawer. */
  @property({ type: Boolean, reflect: true }) dismissible = true;

  /** Title above the destinations. */
  @property() headline = '';

  /** Active destination `value`. */
  @property({ reflect: true }) value = '';

  /**
   * Panel width — number = CSS px, or any CSS length.
   * Applied as `--k3-navigation-drawer-width`.
   */
  @property() width: string | number = 360;

  /** 36dp rows with 48dp hit targets. */
  @property({ type: Boolean, reflect: true }) dense = false;

  /** Reserved — press feedback uses state layers on items. */
  @property({ type: Boolean, reflect: true }) ripple = true;

  @property({ attribute: 'aria-label' }) override ariaLabel: string | null = null;

  @query('.sheet', true) private sheetEl!: HTMLElement | null;

  private readonly trap = new FocusTrap();
  private modalActive = false;
  private boundSelect = false;

  private drawerSnapshot(): NavigationDrawerState {
    return createNavigationDrawerState({
      value: this.open ? 'open' : 'closed',
      target: this.open ? 'open' : 'closed',
      variant: this.variant,
      dismissible: this.dismissible,
      activeValue: this.value,
      disabled: false,
    });
  }

  /**
   * Applies one drawer open/close / selection transition.
   * @param e - Event for the reducer.
   */
  private applyDrawerEvent(e: NavigationDrawerEvent): NavigationDrawerState {
    return reduceNavigationDrawer(this.drawerSnapshot(), e);
  }

  private onItemSelect = (e: Event): void => {
    const ce = e as CustomEvent<{ value: string; label: string; originalEvent: Event }>;
    const value = ce.detail?.value ?? '';
    if (!value) return;
    const items = this.flatItems();
    const index = items.findIndex((it) => it.value === value);
    const item = index >= 0 ? items[index]! : null;
    const label = ce.detail?.label ?? item?.labelText() ?? value;
    const next = this.applyDrawerEvent({ type: 'select', value });
    this.setActive(next.activeValue);
    this.dispatchEvent(
      new CustomEvent('k3-change', {
        bubbles: true,
        composed: true,
        detail: { value },
      }),
    );
    this.dispatchEvent(
      new CustomEvent('k3-select', {
        bubbles: true,
        composed: true,
        detail: {
          id: value,
          value,
          label,
          index: index < 0 ? 0 : index,
          originalEvent: ce.detail?.originalEvent,
        },
      }),
    );
    if (this.variant === 'modal' && this.dismissible) {
      void this.hide('user');
    }
  };

  private onItemExpand = (e: Event): void => {
    const t = e.target;
    if (!(t instanceof K3NavigationDrawerItem)) return;
    const detail = (e as CustomEvent).detail;
    this.dispatchEvent(
      new CustomEvent(e.type, {
        bubbles: true,
        composed: true,
        detail: {
          value: t.value || detail?.value,
          expanded: detail?.expanded ?? t.expanded,
          label: detail?.label ?? t.labelText(),
        },
      }),
    );
  };

  private flatItems(): K3NavigationDrawerItem[] {
    const out: K3NavigationDrawerItem[] = [];
    const walk = (root: ParentNode): void => {
      for (const child of root.children) {
        if (!(child instanceof K3NavigationDrawerItem)) continue;
        if (child.type === 'item') out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }

  private allItems(): K3NavigationDrawerItem[] {
    return [...this.querySelectorAll('k3-navigation-drawer-item')].filter(
      (n): n is K3NavigationDrawerItem => n instanceof K3NavigationDrawerItem,
    );
  }

  private syncWidth(): void {
    this.style.setProperty('--k3-navigation-drawer-width', parseWidth(this.width));
  }

  private syncActiveFromValue(): void {
    const v = this.value;
    for (const it of this.allItems()) {
      if (it.type === 'divider' || it.type === 'section') continue;
      it.active = !!v && it.value === v;
    }
    /* Auto-expand ancestors of the active leaf */
    if (!v) return;
    for (const it of this.allItems()) {
      if (!it.childItems().length) continue;
      const hasActive = it.childItems().some(
        (c) => c.value === v || c.querySelector(`k3-navigation-drawer-item[value="${CSS.escape(v)}"]`),
      );
      if (hasActive && !it.hasAttribute('expanded')) {
        /* only auto-open when expanded attr was omitted at start — if user collapsed, keep */
      }
      if (hasActive) it.expanded = true;
    }
  }

  private resolvedAriaLabel(): string {
    return this.ariaLabel?.trim() || this.headline?.trim() || 'Navigation';
  }

  private activateModal(): void {
    if (this.modalActive || this.variant !== 'modal' || !this.sheetEl) return;
    this.modalActive = true;
    this.trap.activate(this.sheetEl);
    if (this.dismissible) {
      overlayStack.push(this, () => void this.hide('escape'));
    }
  }

  private deactivateModal(restore: boolean): void {
    overlayStack.remove(this);
    if (!this.modalActive) return;
    this.modalActive = false;
    this.trap.deactivate({ restore });
  }

  private focusActiveOrFirst(): void {
    const active = this.flatItems().find((i) => i.active);
    const target = active ?? this.flatItems()[0];
    const focusable = target?.shadowRoot?.querySelector<HTMLElement>('a.row, button.row');
    focusable?.focus();
  }

  /** Opens the drawer (modal activates scrim + focus trap). */
  async show(): Promise<boolean> {
    const requested = this.applyDrawerEvent({ type: 'request-open' });
    if (requested.target !== 'open') return false;
    return runOpenClose(
      this,
      'open',
      async () => {
        this.open = true;
        this.applyDrawerEvent({ type: 'open-complete' });
        await this.updateComplete;
        if (this.variant === 'modal') {
          this.activateModal();
          if (!prefersReducedMotion()) {
            await new Promise<void>((r) => requestAnimationFrame(() => r()));
          }
          this.focusActiveOrFirst();
        }
      },
      { source: 'api' },
    );
  }

  /**
   * Closes the drawer.
   * @param source - `api` always closes; user/escape/backdrop respect `dismissible`.
   */
  async hide(source: 'user' | 'api' | 'escape' | 'backdrop' = 'api'): Promise<boolean> {
    const closeEvent =
      source === 'api'
        ? ({ type: 'request-close' } as const)
        : ({ type: 'dismiss' } as const);
    const requested = this.applyDrawerEvent(closeEvent);
    if (requested.target !== 'closed') return false;
    return runOpenClose(
      this,
      'close',
      async () => {
        this.deactivateModal(source !== 'escape');
        this.open = false;
        this.applyDrawerEvent({ type: 'close-complete' });
        await this.updateComplete;
      },
      { source },
    );
  }

  /** Toggles open/closed via {@link show} / {@link hide}. */
  async toggle(): Promise<boolean> {
    return this.open ? this.hide('api') : this.show();
  }

  /** Whether the drawer is currently open. */
  isOpen(): boolean {
    return this.open;
  }

  /**
   * Sets the active destination by `value`.
   * @param id - Destination value.
   */
  setActive(id: string): this {
    this.value = id;
    this.syncActiveFromValue();
    return this;
  }

  /** Active destination value, or null when none. */
  getActive(): string | null {
    return this.value || null;
  }

  /**
   * Sets a badge string on a destination.
   * @param id - Destination value.
   * @param badge - Badge text (empty clears).
   */
  setBadge(id: string, badge: string): this {
    const item = this.flatItems().find((i) => i.value === id);
    if (item) item.badge = badge;
    return this;
  }

  /**
   * Expands a nested section.
   * @param id - Section value.
   */
  expandSection(id: string): this {
    const item = this.allItems().find((i) => i.value === id);
    item?.toggleExpanded(true);
    return this;
  }

  /**
   * Collapses a nested section.
   * @param id - Section value.
   */
  collapseSection(id: string): this {
    const item = this.allItems().find((i) => i.value === id);
    item?.toggleExpanded(false);
    return this;
  }

  /**
   * Toggles a nested section.
   * @param id - Section value.
   */
  toggleSection(id: string): this {
    const item = this.allItems().find((i) => i.value === id);
    item?.toggleExpanded();
    return this;
  }

  /**
   * Whether a nested section is expanded.
   * @param id - Section value.
   */
  isSectionExpanded(id: string): boolean {
    const item = this.allItems().find((i) => i.value === id);
    return !!item?.expanded;
  }

  /** Values of currently expanded sections. */
  getExpandedSections(): string[] {
    return this.allItems()
      .filter((i) => i.childItems().length && i.expanded && i.value)
      .map((i) => i.value);
  }

  /**
   * Sets the drawer headline.
   * @param text - Title above destinations.
   */
  setHeadline(text: string): this {
    this.headline = text;
    return this;
  }

  /** Current headline text. */
  getHeadline(): string {
    return this.headline;
  }

  private onScrimClick = (): void => {
    if (!this.dismissible || this.variant !== 'modal') return;
    void this.hide('backdrop');
  };

  private bindItemEvents(): void {
    if (this.boundSelect) return;
    this.boundSelect = true;
    this.addEventListener('k3-navigation-drawer-select', this.onItemSelect);
    this.addEventListener('k3-expand', this.onItemExpand);
    this.addEventListener('k3-collapse', this.onItemExpand);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.bindItemEvents();
    this.syncWidth();
  }

  override disconnectedCallback(): void {
    this.deactivateModal(false);
    super.disconnectedCallback();
  }

  /** Mirror dense onto items — shadow CSS cannot use :host-context. */
  private syncItemDense(): void {
    const on = this.dense;
    this.querySelectorAll('k3-navigation-drawer-item').forEach((el) => {
      el.toggleAttribute('data-dense', on);
    });
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('width')) this.syncWidth();
    if (changed.has('value')) this.syncActiveFromValue();
    if (changed.has('variant') && this.variant !== 'modal') {
      this.deactivateModal(false);
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('open')) {
      if (this.open && this.variant === 'modal') {
        this.activateModal();
        queueMicrotask(() => this.focusActiveOrFirst());
      } else if (!this.open) {
        this.deactivateModal(false);
      }
    }
    if (changed.has('value') || changed.has('open')) {
      this.syncActiveFromValue();
    }
    if (changed.has('dense')) this.syncItemDense();
  }

  override firstUpdated(): void {
    this.syncActiveFromValue();
    this.syncItemDense();
    /* Seed value from first active child if unset */
    if (!this.value) {
      const seeded = this.flatItems().find((i) => i.hasAttribute('active'));
      if (seeded?.value) this.value = seeded.value;
    }
  }

  override render() {
    const label = this.resolvedAriaLabel();
    const showScrim = this.variant === 'modal';
    return html`
      ${showScrim
        ? html`<div
            class="scrim"
            part="scrim"
            ?hidden=${!this.open}
            @click=${this.onScrimClick}
          ></div>`
        : nothing}
      <div
        class="sheet"
        part="sheet"
        role="navigation"
        aria-label=${label}
      >
        <div class="headline" part="headline" ?hidden=${!this.headline}>
          ${this.headline}
        </div>
        <div class="nav k3-scroll" part="nav" role="list">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

export type { NavigationDrawerItemType };
export { K3NavigationDrawerItem };
export default K3NavigationDrawer;

if (!customElements.get('k3-navigation-drawer')) {
  customElements.define('k3-navigation-drawer', K3NavigationDrawer);
}
