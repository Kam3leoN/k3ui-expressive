import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element, stateLayerStyles, emitLifecycle, hasSlot } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { treeItemStyles } from './tree-item.styles.js';
import '../inputs/checkbox.js';

/** Minimal tree host surface (avoids circular import with tree.ts). */
type TreeHost = HTMLElement & {
  multi: boolean;
  activateItem: (item: K3TreeItem) => void;
  select: (item: K3TreeItem, activate?: boolean) => void;
  deselect: (item: K3TreeItem) => void;
};

/**
 * Expandable item in a `k3-tree` — API aligned with M3E `m3e-tree-item`
 * (@see https://matraic.github.io/m3e/#/components/tree.html).
 *
 * Slots: `label` · `icon` · `selected-icon` · `toggle-icon` · `open-toggle-icon` · default children.
 */
export class K3TreeItem extends K3Element {
  static override styles = [hostReset, stateLayerStyles, treeItemStyles];

  /** Expanded (M3E `open`). */
  @property({ type: Boolean, reflect: true }) open = false;
  /**
   * @deprecated use `open` — still accepted for older demos.
   */
  @property({ type: Boolean, attribute: 'expanded' })
  get expanded(): boolean {
    return this.open;
  }
  set expanded(v: boolean) {
    this.open = v;
  }

  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  /** Optional convenience — rendered into the label slot when empty. */
  @property() label = '';
  /** Optional app value (not in M3E — kept for selection payloads). */
  @property() value = '';

  @state() private withItems = false;
  @state() private withIcon = false;
  @state() private withOpenToggle = false;
  @state() private multi = false;
  @state() private active = false;
  @state() private focusVisible = false;

  private tree: TreeHost | null = null;
  private pathItems: K3TreeItem[] = [];
  private kids: K3TreeItem[] = [];
  private labelText = '';
  private linkEl: HTMLAnchorElement | null = null;
  private static nextId = 0;

  /** Row that paints the item (scroll / label target). */
  get labelEl(): HTMLElement | null {
    return this.renderRoot.querySelector('.base');
  }

  /** @deprecated use `labelEl` — tests / older callers. */
  get focusRow(): HTMLElement | null {
    return this.labelEl;
  }

  get link(): HTMLAnchorElement | null {
    return this.linkEl;
  }

  get visible(): boolean {
    return !this.pathItems.some((p) => !p.open);
  }

  get path(): readonly K3TreeItem[] {
    return [...this.pathItems, this];
  }

  get hasChildItems(): boolean {
    return this.withItems;
  }

  get parentItem(): K3TreeItem | null {
    return this.pathItems[this.pathItems.length - 1] ?? null;
  }

  get childItems(): readonly K3TreeItem[] {
    return this.kids;
  }

  /** One-based depth (root = 1). */
  get level(): number {
    return this.pathItems.length + 1;
  }

  get typeaheadLabel(): string {
    return this.labelText || this.label || (this.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /** @internal — driven by owning tree. */
  setActiveVisual(active: boolean, focusVisible: boolean): void {
    this.active = active;
    this.focusVisible = focusVisible;
    this.toggleAttribute('data-active', active);
    this.toggleAttribute('data-focus-visible', focusVisible);
  }

  expand(descendants = false): void {
    if (!this.withItems) return;
    const was = this.open;
    this.open = true;
    if (!was) this.fireOpenCycle(true);
    if (descendants) this.kids.forEach((c) => c.expand(true));
  }

  collapse(descendants = false): void {
    if (!this.withItems) return;
    const was = this.open;
    this.open = false;
    if (was) this.fireOpenCycle(false);
    if (descendants) this.kids.forEach((c) => c.collapse(true));
  }

  toggle(): void {
    if (!this.withItems || this.disabled) return;
    if (this.open) this.collapse();
    else this.expand();
  }

  /** Lazy-friendly expand (cancel `k3-expand-start` / `opening`). */
  async requestExpand(source: 'user' | 'api' = 'user'): Promise<boolean> {
    if (!this.withItems || this.open) return true;
    if (!emitLifecycle(this, 'expand-start', { source, item: this })) return false;
    if (
      !this.dispatchEvent(new Event('opening', { bubbles: true, cancelable: true, composed: true }))
    ) {
      return false;
    }
    this.open = true;
    this.emit('k3-expand', { expanded: true, item: this, source });
    this.dispatchEvent(new Event('opened', { bubbles: true, composed: true }));
    emitLifecycle(this, 'expand-end', { source, item: this });
    return true;
  }

  private fireOpenCycle(opening: boolean): void {
    const start = opening ? 'opening' : 'closing';
    const end = opening ? 'opened' : 'closed';
    this.dispatchEvent(new Event(start, { bubbles: true, composed: true }));
    this.dispatchEvent(new Event(end, { bubbles: true, composed: true }));
    if (opening) {
      this.emit('k3-expand', { expanded: true, item: this });
      emitLifecycle(this, 'expand-end', { source: 'user', item: this });
    } else {
      this.emit('k3-collapse', { expanded: false, item: this });
      emitLifecycle(this, 'collapse-end', { source: 'user', item: this });
    }
  }

  private rebuildPath(): void {
    this.pathItems = [];
    for (
      let el = this.parentElement?.closest('k3-tree-item') as K3TreeItem | null;
      el;
      el = el.parentElement?.closest('k3-tree-item') as K3TreeItem | null
    ) {
      this.pathItems.push(el);
    }
    this.pathItems.reverse();
    this.style.setProperty('--k3-tree-item-level', String(this.level - 1));
    this.setAttribute('aria-level', String(this.level));
  }

  private syncTreeFlags(): void {
    this.tree = this.closest('k3-tree') as TreeHost | null;
    this.multi = this.tree?.multi === true;
    this.toggleAttribute('data-multi', this.multi);
  }

  private onItemsSlot = (): void => {
    this.kids = [...this.querySelectorAll(':scope > k3-tree-item')] as K3TreeItem[];
    this.withItems = this.kids.length > 0;
    this.toggleAttribute('data-with-items', this.withItems);
    this.ariaExpanded = this.withItems ? String(this.open) : null;
    if (this.disabled) this.kids.forEach((c) => (c.disabled = true));
  };

  private onLabelSlot = (e: Event): void => {
    const slot = e.target as HTMLSlotElement;
    const nodes = slot.assignedNodes({ flatten: true });
    this.labelText = nodes
      .map((n) => (n.textContent || '').trim())
      .filter(Boolean)
      .join(' ');
    this.linkEl =
      (slot.assignedElements({ flatten: true }).find((el) => el instanceof HTMLAnchorElement) as
        | HTMLAnchorElement
        | undefined) ?? null;
    this.linkEl?.setAttribute('tabindex', '-1');
  };

  private onIconSlot = (): void => {
    this.withIcon = hasSlot(this, 'icon') || hasSlot(this, 'selected-icon');
    this.toggleAttribute('data-with-icon', this.withIcon);
  };

  private onOpenToggleSlot = (): void => {
    this.withOpenToggle = hasSlot(this, 'open-toggle-icon');
    this.toggleAttribute('data-with-open-toggle', this.withOpenToggle);
  };

  private onRowClick = (e: Event): void => {
    if (this.disabled) return;
    if ((e.target as Element).closest('.checkbox')) return;
    this.tree?.activateItem(this);
    if (!this.withItems) {
      if (this.multi) {
        if (this.selected) this.tree?.deselect(this);
        else this.tree?.select(this);
      } else {
        this.tree?.select(this, true);
      }
      this.linkEl?.click();
    } else {
      if (!this.multi) this.tree?.select(this, true);
      this.toggle();
    }
  };

  private onCheckboxClick = (e: Event): void => {
    e.stopPropagation();
    if (this.disabled) return;
    this.tree?.activateItem(this);
    if (this.selected) this.tree?.deselect(this);
    else this.tree?.select(this);
  };

  private onToggleClick = (e: Event): void => {
    e.stopPropagation();
    if (this.disabled || !this.withItems) return;
    this.tree?.activateItem(this);
    this.toggle();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.id) this.id = `k3-tree-item-${K3TreeItem.nextId++}`;
    this.setAttribute('role', 'treeitem');
    this.rebuildPath();
    this.syncTreeFlags();
    this.onItemsSlot();
    this.onIconSlot();
    this.onOpenToggleSlot();
  }

  override disconnectedCallback(): void {
    this.tree = null;
    this.pathItems = [];
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    this.syncTreeFlags();
    if (changed.has('selected') || changed.has('indeterminate') || changed.has('multi')) {
      if (this.multi) {
        this.ariaSelected = null;
        this.ariaChecked = this.indeterminate ? 'mixed' : String(this.selected);
      } else {
        this.ariaSelected = String(this.selected);
        this.ariaChecked = null;
      }
    }
    if (changed.has('open') || changed.has('withItems')) {
      this.ariaExpanded = this.withItems ? String(this.open) : null;
    }
    if (changed.has('disabled') && this.disabled) {
      this.kids.forEach((c) => (c.disabled = true));
    }
  }

  override render() {
    const showSelectedIcon =
      this.selected && !this.withItems && !this.multi && hasSlot(this, 'selected-icon');
    return html`
      <div
        class="base k3-state-layer"
        part="row"
        @click=${this.onRowClick}
      >
        <span class="inset" aria-hidden="true"></span>
        <span class="toggle" part="toggle" @click=${this.onToggleClick}>
          <slot name="toggle-icon" @slotchange=${() => this.onOpenToggleSlot()}>
            <span
              class="toggle-icon ms notranslate"
              translate="no"
              lang="zxx"
              data-k3-icon="chevron_right"
              aria-hidden="true"
            ></span>
          </slot>
          <slot name="open-toggle-icon" @slotchange=${this.onOpenToggleSlot}></slot>
        </span>
        <span class="checkbox" part="checkbox" @click=${this.onCheckboxClick}>
          <k3-checkbox
            .checked=${this.selected}
            .indeterminate=${this.indeterminate}
            .disabled=${this.disabled}
            tabindex="-1"
          ></k3-checkbox>
        </span>
        <span class="icon" part="icon">
          ${showSelectedIcon
            ? html`<slot name="selected-icon" @slotchange=${this.onIconSlot}></slot>`
            : html`<slot name="icon" @slotchange=${this.onIconSlot}></slot>`}
          ${showSelectedIcon
            ? html`<slot name="icon" style="display:none"></slot>`
            : html`<slot name="selected-icon" style="display:none"></slot>`}
        </span>
        <span class="label" part="label">
          <slot name="label" @slotchange=${this.onLabelSlot}>${this.label || nothing}</slot>
        </span>
      </div>
      <div class="group" part="group" role="group">
        <slot @slotchange=${this.onItemsSlot}></slot>
      </div>
    `;
  }
}

export default K3TreeItem;

if (!customElements.get('k3-tree-item')) {
  customElements.define('k3-tree-item', K3TreeItem);
}
