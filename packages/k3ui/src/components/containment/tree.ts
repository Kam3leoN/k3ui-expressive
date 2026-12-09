import { html } from 'lit';
import { property } from 'lit/decorators.js';
import type { PropertyValues } from 'lit';
import { K3Element, isRtl } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { treeStyles } from './tree.styles.js';
import {
  K3TreeItem,
  createTreeItems,
  readTreeMetrics,
  type K3TreeNode,
  type TreeMetrics,
} from './tree-item.js';

export type { K3TreeNode, TreeMetrics } from './tree-item.js';
export { createTreeItems } from './tree-item.js';
export {
  configureTreeIcons,
  resolveTreeIconName,
  type TreeIconContext,
  type TreeIconOptions,
} from './tree-icons.js';

if (!customElements.get('k3-tree-item')) {
  customElements.define('k3-tree-item', K3TreeItem);
}

/**
 * Hierarchical tree — file-explorer look (VS Code / Cursor) on Material 3 Expressive.
 *
 * - 'multi' — multi-select with 'k3-checkbox' on every item
 * - 'cascade' — with 'multi', selection propagates to descendants / ancestors
 *   (lazy children loaded later inherit a checked folder)
 * - 'icons' — Material Icon Theme file / folder icons, loaded on demand
 *   (override per item with 'icon' / 'open-icon', globally with 'configureTreeIcons')
 * - 'loader' / 'data' — lazy children fetched on first expand / plain-data trees
 * - SVG elbow connectors, spring expand / collapse, RTL-aware keyboard and drawing
 *
 * @example
 * ```ts
 * tree.data = [{ label: 'src', lazy: true }, { label: 'package.json' }];
 * tree.loader = async (item) => (await fetch(`/api/ls?path=${item.value}`)).json();
 * ```
 */
export class K3Tree extends K3Element {
  static override styles = [hostReset, ...treeStyles];

  /** Whether multiple items can be selected. */
  @property({ type: Boolean, reflect: true }) multi = false;
  /** Whether multi selection cascades to children / ancestors. */
  @property({ type: Boolean, reflect: true }) cascade = false;

  /**
   * @deprecated use 'multi' — 'selection="multiple"' still maps.
   */
  @property({ reflect: true })
  get selection(): 'none' | 'single' | 'multiple' {
    return this.multi ? 'multiple' : 'single';
  }
  set selection(v: 'none' | 'single' | 'multiple') {
    this.multi = v === 'multiple';
  }

  /** Optional accessible name (aria-label). */
  @property() label = '';

  /**
   * Row height — 'default' explorer rows (26) · M3 list scale '0' (48) · '-1'/'compact' (40)
   * · '-2' (36) · '-3' (32). Applied via CSS vars on the tree host (inherited by items).
   */
  @property({ reflect: true }) override density: 'default' | '0' | '-1' | '-2' | '-3' | 'compact' =
    'default';

  /** Default item icons — Material Icon Theme ('material') or none. Item overrides still apply. */
  @property({ reflect: true }) icons: 'material' | 'none' = 'material';

  /** Hide the SVG elbow connectors. */
  @property({ type: Boolean, reflect: true, attribute: 'hide-connectors' }) hideConnectors = false;

  /** Fetches the children of a 'lazy' item on its first expand. */
  @property({ attribute: false }) loader: ((item: K3TreeItem) => Promise<K3TreeNode[]>) | null =
    null;

  /** Plain-data tree — replaces the light-DOM items when set. */
  @property({ attribute: false }) data: K3TreeNode[] | null = null;

  private metricsCache: TreeMetrics | null = null;
  private mutations: MutationObserver | null = null;
  private refreshQueued = false;
  private readonly onThemeChange = () => this.invalidateLayout();

  private itemsCache: K3TreeItem[] = [];
  private active: K3TreeItem | null = null;
  private selectedSet = new Set<K3TreeItem>();
  private typeahead = '';
  private typeaheadTimer = 0;
  private ignoreFocusVisible = false;
  private readonly onKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
  private readonly onPointerDown = () => {
    this.ignoreFocusVisible = true;
    this.syncFocusVisual();
  };
  private readonly onFocusIn = () => this.syncFocusVisual();
  private readonly onFocusOut = () => this.syncFocusVisual();

  /** Selected items (Material 3 Expressive 'selected'). */
  get selected(): readonly K3TreeItem[] {
    return [...this.selectedSet];
  }

  /** Connector geometry (px) from the host tokens — cached, reset on density / theme change. */
  get metrics(): TreeMetrics {
    return (this.metricsCache ??= readTreeMetrics(this));
  }

  /** Resolved color mode is light → theme '*_light' icon variants. */
  get lightIcons(): boolean {
    const host = this.closest<HTMLElement>('[data-k3-color-mode]');
    const mode = host?.dataset.k3ColorMode ?? document.documentElement.dataset.k3ColorMode;
    if (mode) return mode === 'light';
    return typeof matchMedia === 'function' && !matchMedia('(prefers-color-scheme: dark)').matches;
  }

  /** All items in document order. */
  get items(): readonly K3TreeItem[] {
    return this.itemsCache;
  }

  /** Visible items (ancestors open). */
  private visibleItems(): K3TreeItem[] {
    return this.itemsCache.filter((i) => i.visible && !i.disabled);
  }

  expand(itemsOrDescendants?: K3TreeItem[] | boolean, maybeDescendants = false): void {
    const items = Array.isArray(itemsOrDescendants) ? itemsOrDescendants : this.itemsCache;
    const descendants =
      typeof itemsOrDescendants === 'boolean' ? itemsOrDescendants : maybeDescendants;
    items.forEach((x) => x.expand(descendants));
  }

  collapse(itemsOrDescendants?: K3TreeItem[] | boolean, maybeDescendants = false): void {
    const items = Array.isArray(itemsOrDescendants) ? itemsOrDescendants : this.itemsCache;
    const descendants =
      typeof itemsOrDescendants === 'boolean' ? itemsOrDescendants : maybeDescendants;
    items.forEach((x) => x.collapse(descendants));
    if (this.active && !this.active.visible) {
      for (let p = this.active.parentItem; p; p = p.parentItem) {
        if (p.visible) {
          this.setActiveItem(p);
          break;
        }
      }
    }
  }

  /** Expand every node (legacy helper). */
  expandAll(): void {
    this.expand(true);
  }

  select(item: K3TreeItem, activate = false): void {
    if (!this.multi) {
      for (const s of [...this.selectedSet]) {
        if (s !== item) {
          s.selected = false;
          this.selectedSet.delete(s);
        }
      }
    }
    item.selected = true;
    item.indeterminate = false;
    this.selectedSet.add(item);
    if (this.multi && this.cascade) {
      if (item.hasChildItems) item.childItems.forEach((c) => this.select(c));
      this.cascadeAncestors(item);
    }
    if (activate) this.activateItem(item);
    this.emitChange(item);
  }

  deselect(item: K3TreeItem): void {
    item.selected = false;
    item.indeterminate = false;
    this.selectedSet.delete(item);
    if (this.multi && this.cascade) {
      if (item.hasChildItems) item.childItems.forEach((c) => this.deselect(c));
      this.cascadeAncestors(item);
    }
    this.emitChange(item);
  }

  activateItem(item: K3TreeItem): void {
    this.setActiveItem(item);
  }

  /**
   * @param scroll Reveal the row (user / API moves). False for the implicit
   *   first-item bookkeeping on connect — that must not scroll the page.
   */
  private setActiveItem(item: K3TreeItem | null, scroll = true): void {
    this.active = item;
    if (item) {
      this.setAttribute('aria-activedescendant', item.id);
      const row = item.labelEl;
      if (scroll && row && typeof row.scrollIntoView === 'function') {
        row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    } else {
      this.removeAttribute('aria-activedescendant');
    }
    this.syncFocusVisual();
  }

  private cascadeAncestors(item: K3TreeItem): void {
    for (let parent = item.parentItem; parent; parent = parent.parentItem) {
      const descendants = [...parent.querySelectorAll('k3-tree-item')] as K3TreeItem[];
      let hasSelected = false;
      let hasDeselected = false;
      for (const child of descendants) {
        hasSelected = hasSelected || child.selected;
        hasDeselected = hasDeselected || !child.selected;
        if (hasSelected && hasDeselected) break;
      }
      if (hasDeselected) {
        parent.selected = false;
        this.selectedSet.delete(parent);
        parent.indeterminate = hasSelected;
      } else {
        parent.selected = true;
        parent.indeterminate = false;
        this.selectedSet.add(parent);
      }
    }
  }

  private emitChange(item: K3TreeItem): void {
    this.dispatchEvent(new Event('change', { bubbles: true }));
    this.emit('k3-change', {
      item,
      values: this.selected.map((s) => s.value).filter(Boolean),
      selected: this.selected,
    });
  }

  private refreshItems(): void {
    this.itemsCache = [...this.querySelectorAll('k3-tree-item')] as K3TreeItem[];
    this.selectedSet = new Set(this.itemsCache.filter((i) => i.selected));
    /* Material 3 Expressive: show toggle column for every row when any node is expandable */
    const anyExpandable = this.itemsCache.some((i) => i.hasChildItems);
    this.style.setProperty('--k3-tree-toggle-display', anyExpandable ? 'inline-flex' : 'none');
    if (this.active && !this.itemsCache.includes(this.active)) {
      this.setActiveItem(this.itemsCache.find((i) => i.visible) ?? null, false);
    } else if (!this.active) {
      const first = this.itemsCache.find((i) => i.visible && !i.disabled);
      if (first) this.setActiveItem(first, false);
    }
    this.syncFocusVisual();
  }

  private syncFocusVisual(): void {
    const focused = this.matches(':focus-within') || this.matches(':focus');
    const focusVisible =
      focused && !this.ignoreFocusVisible && (this.matches(':focus-visible') || focused);
    for (const item of this.itemsCache) {
      const active = item === this.active;
      item.setActiveVisual(active && focused, active && focusVisible);
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.ignoreFocusVisible = false;
    this.syncFocusVisual();
    const item = this.active;
    if (e.defaultPrevented || !item || item.disabled) return;
    const rtl = isRtl(this);

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') {
      e.preventDefault();
      this.typeahead += e.key.toLowerCase();
      window.clearTimeout(this.typeaheadTimer);
      this.typeaheadTimer = window.setTimeout(() => {
        this.typeahead = '';
      }, 500);
      const vis = this.visibleItems();
      const idx = vis.indexOf(item);
      const rest = vis.slice(idx + 1).concat(vis.slice(0, idx + 1));
      const match = rest.find((n) => n.typeaheadLabel.toLowerCase().startsWith(this.typeahead));
      if (match) this.setActiveItem(match);
      return;
    }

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
      case '*': {
        e.preventDefault();
        item.expand(true);
        break;
      }
      case 'Enter': {
        if (!this.multi) {
          if (!item.selected) this.select(item);
          item.link?.click();
        } else {
          item.link?.click();
        }
        break;
      }
      case ' ': {
        e.preventDefault();
        if (this.multi) {
          if (item.selected) this.deselect(item);
          else this.select(item);
        } else {
          this.select(item);
          item.link?.click();
        }
        break;
      }
      case 'ArrowLeft':
      case 'Left': {
        e.preventDefault();
        if (!rtl) {
          if (item.hasChildItems && item.open) item.collapse();
          else if (item.parentItem) this.setActiveItem(item.parentItem);
        } else if (item.hasChildItems && !item.open) {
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
          if (item.hasChildItems && item.open) item.collapse();
          else if (item.parentItem) this.setActiveItem(item.parentItem);
        } else if (item.hasChildItems && !item.open) {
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

  private activateFirstChild(item: K3TreeItem): void {
    if (!item.hasChildItems || !item.open) return;
    const child = item.childItems.find((c) => !c.disabled);
    if (child) this.setActiveItem(child);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', 'tree');
    this.setAttribute('tabindex', '0');
    this.classList.add('k3-scroll');
    this.addEventListener('keydown', this.onKeyDown);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
    document.addEventListener('k3-theme-change', this.onThemeChange);
    document.addEventListener('k3-tree-icons-change', this.onThemeChange);
    /* Lazy loads / app edits add items deep inside items — keep the cache in sync. */
    this.mutations ??= new MutationObserver(() => this.queueRefresh());
    this.mutations.observe(this, { childList: true, subtree: true });
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.onKeyDown);
    this.removeEventListener('pointerdown', this.onPointerDown);
    this.removeEventListener('focusin', this.onFocusIn);
    this.removeEventListener('focusout', this.onFocusOut);
    document.removeEventListener('k3-theme-change', this.onThemeChange);
    document.removeEventListener('k3-tree-icons-change', this.onThemeChange);
    this.mutations?.disconnect();
    this.mutations = null;
    window.clearTimeout(this.typeaheadTimer);
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('multi')) {
      if (this.multi) this.setAttribute('aria-multiselectable', 'true');
      else this.removeAttribute('aria-multiselectable');
      this.itemsCache.forEach((i) => i.requestUpdate());
    }
    if (changed.has('label')) {
      if (this.label) this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
    }
    if (changed.has('data') && this.data) {
      this.replaceChildren(...createTreeItems(this.data, this.ownerDocument));
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('density') || changed.has('icons') || changed.has('hideConnectors')) {
      this.invalidateLayout();
    }
  }

  /** Re-read connector geometry / icon mode and repaint every item. */
  private invalidateLayout(): void {
    this.metricsCache = null;
    this.itemsCache.forEach((i) => i.requestUpdate());
  }

  private queueRefresh(): void {
    if (this.refreshQueued) return;
    this.refreshQueued = true;
    queueMicrotask(() => {
      this.refreshQueued = false;
      if (this.isConnected) this.refreshItems();
    });
  }

  override firstUpdated(): void {
    this.refreshItems();
  }

  private onSlotChange = (): void => {
    this.refreshItems();
    /* Notify items of multi / tree attachment */
    this.itemsCache.forEach((i) => {
      i.requestUpdate();
    });
  };

  override render() {
    return html`
      <div class="base" part="tree">
        <slot @slotchange=${this.onSlotChange}></slot>
      </div>
    `;
  }
}

export default K3Tree;

if (!customElements.get('k3-tree')) {
  customElements.define('k3-tree', K3Tree);
}
