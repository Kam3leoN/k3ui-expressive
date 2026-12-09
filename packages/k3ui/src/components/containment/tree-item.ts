import { html, nothing, svg, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import {
  K3Element,
  stateLayerStyles,
  emitLifecycle,
  hasSlot,
  isRtl,
  allowsExpressiveMotion,
  resolveCssLengthPx,
} from '../../core/index.js';
import {
  canWebAnimate,
  parseMotionToken,
  spatialDefaultTiming,
  spatialFastTiming,
} from '../../motion/morph.js';
import { i18n } from '../../i18n/index.js';
import { debug } from '../../debug/logger.js';
import { hostReset } from '../_shared.js';
import { treeItemStyles } from './tree-item.styles.js';
import {
  isTreeIconUrl,
  loadTreeIconManifest,
  openVariantOf,
  resolveTreeIconName,
  treeIconManifest,
  treeIconOptions,
  treeIconUrl,
  type TreeIconKind,
} from './tree-icons.js';
import '../inputs/checkbox.js';
import '../feedback/loading-indicator.js';

/** Plain-data node — 'k3-tree' 'data' / 'loader' results. */
export interface K3TreeNode {
  label: string;
  value?: string;
  /** 'folder' / 'file' — default: folder when it has children or is lazy. */
  kind?: TreeIconKind;
  /** Children are fetched by the tree 'loader' on first expand. */
  lazy?: boolean;
  /** Icon override — Material Icon Theme name ('folder-react', 'typescript') or image URL. */
  icon?: string;
  /** Open-folder icon override (defaults to '<icon>-open' when the theme has it). */
  openIcon?: string;
  open?: boolean;
  selected?: boolean;
  disabled?: boolean;
  children?: K3TreeNode[];
}

/** Row geometry in px — read once per tree from its CSS tokens (drives the SVG connectors). */
export interface TreeMetrics {
  rowHeight: number;
  /** Indent per level. */
  inset: number;
  /** Row padding before level 0. */
  lead: number;
  /** Chevron column width. */
  toggle: number;
}

/** Minimal tree host surface (avoids circular import with tree.ts). */
type TreeHost = HTMLElement & {
  multi: boolean;
  cascade: boolean;
  icons: 'material' | 'none';
  hideConnectors: boolean;
  loader: ((item: K3TreeItem) => Promise<K3TreeNode[]>) | null;
  readonly metrics: TreeMetrics;
  readonly lightIcons: boolean;
  activateItem: (item: K3TreeItem) => void;
  select: (item: K3TreeItem, activate?: boolean) => void;
  deselect: (item: K3TreeItem) => void;
};

/** Read connector geometry from the tokens inherited by 'el'. */
export function readTreeMetrics(el: Element): TreeMetrics {
  const style = getComputedStyle(el);
  const px = (name: string, fallback: number) =>
    resolveCssLengthPx(style.getPropertyValue(name), fallback);
  return {
    rowHeight: px('--k3-tree-item-height', 26),
    inset: px('--k3-tree-item-inset', 18),
    lead: px('--k3-tree-item-leading-space', 8),
    toggle: px('--k3-tree-item-toggle-size', 16),
  };
}

/** Build 'k3-tree-item' elements from plain data (recursive). */
export function createTreeItems(
  nodes: readonly K3TreeNode[],
  doc: Document = document,
): K3TreeItem[] {
  return nodes.map((node) => {
    const item = doc.createElement('k3-tree-item') as K3TreeItem;
    item.label = node.label;
    if (node.value !== undefined) item.value = node.value;
    if (node.kind) item.kind = node.kind;
    if (node.icon) item.icon = node.icon;
    if (node.openIcon) item.openIcon = node.openIcon;
    item.lazy = node.lazy === true && !node.children?.length;
    item.open = node.open === true;
    item.selected = node.selected === true;
    item.disabled = node.disabled === true;
    if (node.children?.length) item.append(...createTreeItems(node.children, doc));
    return item;
  });
}

/** Next visible 'k3-tree-item' sibling (connectors continue below when present). */
function hasNextItem(el: Element): boolean {
  for (let n = el.nextElementSibling; n; n = n.nextElementSibling) {
    if (n.localName === 'k3-tree-item' && !(n as HTMLElement).hidden) return true;
  }
  return false;
}

/** Effects-default timing (no overshoot) — collapse. */
function effectsTiming(el: Element): { duration: number; easing: string } {
  const style = getComputedStyle(el);
  const duration = parseMotionToken(
    style.getPropertyValue('--k3-sys-motion-duration-effects-default').trim() || '200ms',
  ).duration;
  const easing =
    style.getPropertyValue('--k3-sys-motion-easing-effects').trim() || 'cubic-bezier(0.2, 0, 0, 1)';
  return { duration, easing };
}

/** Row stagger when a folder opens (ms per child). */
const STAGGER_MS = 24;
/** Only the first rows cascade in — long folders would wait forever. */
const STAGGER_MAX = 24;

/**
 * Expandable item in a 'k3-tree' — file-explorer look:
 * SVG elbow connectors, Material Icon Theme icons (on demand, overridable),
 * lazy children, Material 3 Expressive spring motion. RTL-aware.
 *
 * Slots: 'label' · 'icon' · 'selected-icon' · 'toggle-icon' · 'open-toggle-icon' · default children.
 *
 * @fires k3-expand / k3-collapse — after the state flips
 * @fires k3-load — lazy children requested ('detail.waitUntil(promise)' when no tree 'loader')
 * @fires k3-load-end / k3-load-error — lazy load finished / failed
 */
export class K3TreeItem extends K3Element {
  static override styles = [hostReset, stateLayerStyles, treeItemStyles];

  /** Expanded (Material 3 Expressive 'open'). */
  @property({ type: Boolean, reflect: true }) open = false;
  /**
   * @deprecated use 'open' — still accepted for older demos.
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
  /** Optional app value (selection payloads). */
  @property() value = '';
  /** 'file' / 'folder' — drives the default icon. Empty: folder when expandable. */
  @property({ reflect: true }) kind: '' | TreeIconKind = '';
  /** Icon override — Material Icon Theme name or image URL (file or folder). */
  @property() icon = '';
  /** Open-folder icon override (default: '<icon>-open' when the theme has it, else 'icon'). */
  @property({ attribute: 'open-icon' }) openIcon = '';
  /** Children load on first expand (tree 'loader' or 'k3-load' listener). */
  @property({ type: Boolean, reflect: true }) lazy = false;
  /** Lazy children are being fetched. */
  @property({ type: Boolean, reflect: true }) loading = false;

  @state() private withItems = false;
  @state() private withIcon = false;
  @state() private withOpenToggle = false;
  @state() private multi = false;
  @state() private loadFailed = false;

  private tree: TreeHost | null = null;
  private pathItems: K3TreeItem[] = [];
  private kids: K3TreeItem[] = [];
  private labelText = '';
  private linkEl: HTMLAnchorElement | null = null;
  private loadPromise: Promise<boolean> | null = null;
  private groupAnim: Animation | null = null;
  private rtl = false;
  /** Icon URLs that failed to load (fallback to the next candidate). */
  private failedIcons = new Set<string>();
  private static nextId = 0;

  /** Row that paints the item (scroll / label target). */
  get labelEl(): HTMLElement | null {
    return this.renderRoot.querySelector('.base');
  }

  /** @deprecated use 'labelEl' — tests / older callers. */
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

  /** Has children — or will have them once lazy children load. */
  get hasChildItems(): boolean {
    return this.withItems || this.lazy;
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

  /** Folder for icon purposes ('kind', else expandable). */
  get isFolder(): boolean {
    return this.kind ? this.kind === 'folder' : this.hasChildItems;
  }

  private get needsLoad(): boolean {
    return this.lazy && !this.withItems;
  }

  /** @internal — driven by owning tree. */
  setActiveVisual(active: boolean, focusVisible: boolean): void {
    this.toggleAttribute('data-active', active);
    this.toggleAttribute('data-focus-visible', focusVisible);
  }

  expand(descendants = false): void {
    if (!this.hasChildItems || this.disabled) return;
    if (this.needsLoad) {
      void this.loadChildren().then((ok) => {
        if (ok) this.expand(descendants);
      });
      return;
    }
    const was = this.open;
    this.open = true;
    if (!was) this.fireOpenCycle(true);
    if (descendants) this.kids.forEach((c) => c.expand(true));
  }

  collapse(descendants = false): void {
    if (!this.hasChildItems) return;
    const was = this.open;
    this.open = false;
    if (was) this.fireOpenCycle(false);
    if (descendants) this.kids.forEach((c) => c.collapse(true));
  }

  toggle(): void {
    if (!this.hasChildItems || this.disabled) return;
    if (this.open) this.collapse();
    else this.expand();
  }

  /** Lazy-friendly expand (cancel 'k3-expand-start' / 'opening'). Loads lazy children first. */
  async requestExpand(source: 'user' | 'api' = 'user'): Promise<boolean> {
    if (!this.hasChildItems || this.open) return true;
    if (!emitLifecycle(this, 'expand-start', { source, item: this })) return false;
    if (
      !this.dispatchEvent(new Event('opening', { bubbles: true, cancelable: true, composed: true }))
    ) {
      return false;
    }
    if (this.needsLoad && !(await this.loadChildren())) return false;
    this.open = true;
    this.emit('k3-expand', { expanded: true, item: this, source });
    this.dispatchEvent(new Event('opened', { bubbles: true, composed: true }));
    emitLifecycle(this, 'expand-end', { source, item: this });
    return true;
  }

  /**
   * Fetch lazy children once — through the tree 'loader', else a 'k3-load' event
   * whose listeners append children (sync, or async via 'detail.waitUntil(promise)').
   * Resolves 'false' on failure (item stays lazy so the user can retry).
   */
  loadChildren(): Promise<boolean> {
    if (!this.needsLoad) return Promise.resolve(true);
    if (this.loadPromise) return this.loadPromise;
    this.loading = true;
    this.loadFailed = false;
    this.loadPromise = (async () => {
      try {
        const loader = this.tree?.loader;
        if (loader) {
          this.append(...createTreeItems(await loader(this), this.ownerDocument));
        } else {
          const waits: Promise<unknown>[] = [];
          this.emit('k3-load', { item: this, waitUntil: (p: Promise<unknown>) => waits.push(p) });
          await Promise.all(waits);
        }
        this.onItemsSlot();
        this.lazy = false;
        /* Children loaded under a checked folder inherit its state (cascade). */
        if (this.tree?.multi && this.tree.cascade && this.selected) {
          this.querySelectorAll('k3-tree-item').forEach((c) => {
            (c as K3TreeItem).selected = true;
          });
        }
        this.emit('k3-load-end', { item: this, children: this.kids });
        return true;
      } catch (error) {
        this.loadFailed = true;
        this.emit('k3-load-error', { item: this, error });
        return false;
      } finally {
        this.loading = false;
        this.loadPromise = null;
      }
    })();
    return this.loadPromise;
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
    this.ariaExpanded = this.hasChildItems ? String(this.open) : null;
    if (this.disabled) this.kids.forEach((c) => (c.disabled = true));
    /*
     * Connectors depend on siblings and ancestors' siblings — repaint the subtree.
     * On upgrade the parent connects before its children are upgraded (plain
     * HTMLElements, no requestUpdate yet): they render on their own upgrade.
     */
    this.querySelectorAll('k3-tree-item').forEach((c) => (c as Partial<K3TreeItem>).requestUpdate?.());
  };

  private onLabelSlot = (e: Event): void => {
    const slot = e.target as HTMLSlotElement;
    const nodes = slot.assignedNodes({ flatten: true });
    const text = nodes
      .map((n) => (n.textContent || '').trim())
      .filter(Boolean)
      .join(' ');
    if (text !== this.labelText) {
      this.labelText = text;
      this.requestUpdate(); /* label drives the default icon */
    }
    this.linkEl =
      (slot.assignedElements({ flatten: true }).find((el) => el instanceof HTMLAnchorElement) as
        HTMLAnchorElement | undefined) ?? null;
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
    if (!this.hasChildItems) {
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
    if (this.disabled || !this.hasChildItems) return;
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
    this.groupAnim?.cancel();
    this.tree = null;
    this.pathItems = [];
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    this.syncTreeFlags();
    this.rtl = isRtl(this);
    this.toggleAttribute('data-rtl', this.rtl);
    if (changed.has('selected') || changed.has('indeterminate') || changed.has('multi')) {
      if (this.multi) {
        this.ariaSelected = null;
        this.ariaChecked = this.indeterminate ? 'mixed' : String(this.selected);
      } else {
        this.ariaSelected = String(this.selected);
        this.ariaChecked = null;
      }
    }
    if (changed.has('open') || changed.has('withItems') || changed.has('lazy')) {
      this.ariaExpanded = this.hasChildItems ? String(this.open) : null;
    }
    if (changed.has('loading')) {
      if (this.loading) this.setAttribute('aria-busy', 'true');
      else this.removeAttribute('aria-busy');
    }
    /* No icon column when the tree opts out and nothing overrides it. */
    this.toggleAttribute(
      'data-no-icon',
      !this.withIcon && this.tree?.icons === 'none' && !this.icon && !this.openIcon,
    );
    /* Keep the group laid out while it collapses (CSS hides closed groups). */
    if (changed.has('open') && changed.get('open') === true && !this.open && this.hasUpdated) {
      if (this.canAnimate()) this.setAttribute('data-closing', '');
    }
    if (changed.has('disabled') && this.disabled) {
      this.kids.forEach((c) => (c.disabled = true));
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('open') && changed.get('open') !== undefined && this.withItems) {
      this.animateGroup(this.open);
    }
  }

  // ── Motion (Material 3 Expressive springs) ──────────────────────────

  private canAnimate(): boolean {
    return allowsExpressiveMotion() && canWebAnimate(this);
  }

  /** Height spring from the current size — an interrupted toggle resumes smoothly. */
  private animateGroup(open: boolean): void {
    const group = this.renderRoot.querySelector<HTMLElement>('.group');
    if (!group || !this.canAnimate()) {
      this.removeAttribute('data-closing');
      return;
    }
    const running = this.groupAnim;
    const from = running ? group.getBoundingClientRect().height : open ? 0 : group.scrollHeight;
    running?.cancel();
    const to = open ? group.scrollHeight : 0;
    /* Open: spatial-default (overshoot) · close: effects (no bounce). */
    const { duration, easing } = open ? spatialDefaultTiming(this) : effectsTiming(this);
    group.style.overflow = 'clip';
    const anim = group.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration,
      easing,
    });
    this.groupAnim = anim;
    const done = () => {
      if (this.groupAnim !== anim) return;
      this.groupAnim = null;
      group.style.removeProperty('overflow');
      this.removeAttribute('data-closing');
    };
    anim.onfinish = done;
    anim.oncancel = done;

    const icon = this.renderRoot.querySelector<HTMLElement>('.icon');
    const fast = spatialFastTiming(this);
    icon?.animate([{ transform: 'scale(0.6)' }, { transform: 'scale(1)' }], fast);
    if (open) {
      this.kids.slice(0, STAGGER_MAX).forEach((kid, i) => kid.playEnter(i * STAGGER_MS));
    }
  }

  /** @internal — row cascade + connector draw when the parent opens. */
  playEnter(delay: number): void {
    if (!this.canAnimate()) return;
    const content = this.renderRoot.querySelector<HTMLElement>('.content');
    const elbow = this.renderRoot.querySelector<SVGPathElement>('.elbow');
    const fast = spatialFastTiming(this);
    const spatial = spatialDefaultTiming(this);
    const shift = this.rtl ? '6px' : '-6px';
    content?.animate(
      [
        { opacity: 0, transform: `translateX(${shift})` },
        { opacity: 1, transform: 'none' },
      ],
      { ...fast, delay, fill: 'backwards' },
    );
    elbow?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      ...spatial,
      delay,
      fill: 'backwards',
    });
  }

  // ── Rendering ───────────────────────────────────────────────────────

  /** SVG elbow connectors — '├'/'└' to this row, '│' for ancestors with later siblings. */
  private renderConnectors() {
    const depth = this.level - 1;
    if (depth === 0 || this.tree?.hideConnectors) return nothing;
    const m = this.tree?.metrics ?? readTreeMetrics(this);
    const h = m.rowHeight;
    const mid = Math.round(h / 2);
    const railX = (level: number) => Math.round(m.lead + level * m.inset + m.toggle / 2);
    /* Ancestors at depth 1 … depth-1 (index 0 is the root, which has no rail). */
    let rails = '';
    for (let a = 1; a < depth; a++) {
      if (hasNextItem(this.pathItems[a]!)) rails += `M${railX(a - 1)} 0V${h}`;
    }
    const x = railX(depth - 1);
    if (hasNextItem(this)) rails += `M${x} ${mid}V${h}`;
    const toggleStart = m.lead + depth * m.inset;
    const end = Math.round(this.hasChildItems ? toggleStart - 2 : toggleStart + m.toggle - 2);
    const width = end + 2;
    return html`<svg
      class="connectors"
      part="connectors"
      width=${width}
      height=${h}
      viewBox="0 0 ${width} ${h}"
      aria-hidden="true"
    >
      ${rails ? svg`<path class="rail" d=${rails}></path>` : nothing}
      ${svg`<path class="elbow" pathLength="1" d=${`M${x} 0V${mid}H${end}`}></path>`}
    </svg>`;
  }

  /**
   * Default icon URL — override ('icon' / 'open-icon') › global resolver › theme rules.
   * A candidate whose image failed to load is skipped, so a wrong override degrades
   * to the theme icon instead of a broken image.
   */
  private themeIconSrc(): string | null {
    const folder = this.isFolder;
    const open = folder && this.open;
    const m = treeIconManifest();
    const candidates: string[] = [];
    const add = (nameOrUrl: string | null | undefined) => {
      if (!nameOrUrl) return;
      if (!isTreeIconUrl(nameOrUrl) && !m) this.whenIconsReady();
      candidates.push(treeIconUrl(nameOrUrl));
    };

    if (open && this.openIcon) add(this.openIcon);
    if (this.icon) add(open ? openVariantOf(this.icon) : this.icon);
    if (this.tree?.icons !== 'none') {
      const name = this.typeaheadLabel;
      const kind: TreeIconKind = folder ? 'folder' : 'file';
      const light = this.tree?.lightIcons ?? false;
      const custom = treeIconOptions().resolve?.({ name, kind, open, light, item: this });
      if (custom) add(open && !isTreeIconUrl(custom) ? openVariantOf(custom) : custom);
      if (m) add(resolveTreeIconName(m, name, kind, open, light));
      else this.whenIconsReady();
    }
    return candidates.find((url) => !this.failedIcons.has(url)) ?? null;
  }

  private onIconError = (e: Event): void => {
    const src = (e.target as HTMLImageElement).getAttribute('src');
    if (!src || this.failedIcons.has(src)) return;
    this.failedIcons.add(src);
    debug.warn('tree', `icon failed to load: ${src}`);
    this.requestUpdate();
  };

  private whenIconsReady(): void {
    void loadTreeIconManifest().then((m) => {
      if (m) this.requestUpdate();
    });
  }

  private renderIcon() {
    const showSelectedIcon =
      this.selected && !this.withItems && !this.multi && hasSlot(this, 'selected-icon');
    if (this.withIcon) {
      return html`${
        showSelectedIcon
          ? html`<slot name="selected-icon" @slotchange=${this.onIconSlot}></slot>`
          : html`<slot name="icon" @slotchange=${this.onIconSlot}></slot>`
      }
      ${
        showSelectedIcon
          ? html`<slot name="icon" style="display:none" @slotchange=${this.onIconSlot}></slot>`
          : html`<slot
              name="selected-icon"
              style="display:none"
              @slotchange=${this.onIconSlot}
            ></slot>`
      }`;
    }
    const src = this.themeIconSrc();
    return html`<slot name="icon" @slotchange=${this.onIconSlot}></slot>
      <slot name="selected-icon" style="display:none" @slotchange=${this.onIconSlot}></slot>
      ${
        this.hasAttribute('data-no-icon')
          ? nothing
          : html`<img
              class="theme-icon"
              part="theme-icon"
              alt=""
              draggable="false"
              decoding="async"
              loading="lazy"
              src=${src ?? nothing}
              @error=${this.onIconError}
            />`
      }`;
  }

  private renderToggle() {
    if (this.loading) {
      return html`<k3-loading-indicator
        class="spinner"
        aria-label=${i18n.t('tree.loading', 'Loading…')}
      ></k3-loading-indicator>`;
    }
    if (this.loadFailed) {
      const msg = i18n.t('tree.loadError', 'Couldn’t load {label}', { label: this.typeaheadLabel });
      return html`<span
        class="toggle-icon error ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon="error"
        role="img"
        aria-label=${msg}
        title=${msg}
      ></span>`;
    }
    return html`<slot name="toggle-icon" @slotchange=${() => this.onOpenToggleSlot()}>
        <span
          class="toggle-icon ms notranslate"
          translate="no"
          lang="zxx"
          data-k3-icon="chevron_right"
          aria-hidden="true"
        ></span>
      </slot>
      <slot name="open-toggle-icon" @slotchange=${this.onOpenToggleSlot}></slot>`;
  }

  override render() {
    const label = this.typeaheadLabel;
    return html`
      <div class="base k3-state-layer" part="row" @click=${this.onRowClick}>
        ${this.renderConnectors()}
        <span class="inset" aria-hidden="true"></span>
        <span class="content" part="content">
          <span class="toggle" part="toggle" @click=${this.onToggleClick}
            >${this.renderToggle()}</span
          >
          <span class="checkbox" part="checkbox" @click=${this.onCheckboxClick}>
            <k3-checkbox
              .checked=${this.selected}
              .indeterminate=${this.indeterminate}
              .disabled=${this.disabled}
              aria-label=${i18n.t('tree.select', 'Select {label}', { label })}
              tabindex="-1"
            ></k3-checkbox>
          </span>
          <span class="icon" part="icon">${this.renderIcon()}</span>
          <span class="label" part="label" dir="auto">
            <slot name="label" @slotchange=${this.onLabelSlot}>${this.label || nothing}</slot>
          </span>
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
