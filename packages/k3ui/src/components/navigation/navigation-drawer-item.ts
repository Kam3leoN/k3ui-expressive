import { html, css, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element, stateLayerStyles } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { formatBadgeLabel } from '../feedback/badge.js';
import {
  createNavigationDrawerItemState,
  reduceNavigationDrawerItem,
  type NavigationDrawerItemEvent,
  type NavigationDrawerItemState,
} from './navigation-drawer-item.state.js';

export type NavigationDrawerItemType = 'item' | 'divider' | 'section';

/**
 * Destination / divider / section label for {@link K3NavigationDrawer}.
 *
 * Nested `k3-navigation-drawer-item` children make an expandable section.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (NavigationDrawerItem), tokens/NavigationDrawerTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/navigation-drawer
 */
export class K3NavigationDrawerItem extends K3Element {
  static override styles = [
    hostReset,
    stateLayerStyles,
    css`
      :host {
        display: block;
        box-sizing: border-box;
        color: inherit;
        /* FILL axis for selected-icon Material Symbols */
        font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
      }
      :host([active]) {
        font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
      }
      :host([type='divider']) {
        padding-block: 0.5rem; /* 8dp */
      }

      .divider {
        display: block;
        height: 0;
        margin: 0 1.75rem; /* 28dp inset */
        border: 0;
        border-block-start: 1px solid var(--k3-sys-color-outline-variant);
      }

      .section-label {
        box-sizing: border-box;
        padding: 1rem 1.75rem 0.5rem; /* 16 · 28 · 8 */
        font-family: var(--k3-sys-typescale-title-small-font, inherit);
        font-size: var(--k3-sys-typescale-title-small-size, 0.875rem);
        font-weight: var(--k3-sys-typescale-title-small-weight, 500);
        line-height: var(--k3-sys-typescale-title-small-line-height, 1.25rem);
        color: var(--k3-sys-color-on-surface-variant);
      }

      .row {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.75rem; /* 12dp before label */
        box-sizing: border-box;
        width: calc(100% - 0.75rem * 2); /* 12dp sides */
        min-height: 3.5rem; /* 56dp */
        margin-inline: 0.75rem;
        padding-inline: 1rem 1.5rem; /* 16 · 24 */
        border: 0;
        border-radius: var(--k3-sys-shape-corner-full, 9999px); /* ~28dp pill */
        background: transparent;
        color: var(--k3-sys-color-on-surface-variant);
        font: inherit;
        font-family: var(--k3-sys-typescale-label-large-font, inherit);
        font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
        font-weight: var(--k3-sys-typescale-label-large-weight, 500);
        line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
        text-align: start;
        text-decoration: none;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        outline: none;
        overflow: hidden;
      }
      /* Dense — parent drawer sets data-dense (replaces :host-context). */
      :host([data-dense]) .row {
        min-height: 2.25rem; /* 36dp */
        padding-block: 0.375rem; /* → ~48dp target */
      }
      .row.nested {
        padding-inline-start: calc(
          1rem + var(--k3-navigation-drawer-child-indent, 0.75rem)
        );
      }
      :host(:not([icon]):not([selected-icon])) .row.nested {
        padding-inline-start: calc(
          1rem + var(--k3-navigation-drawer-section-child-indent, 0px)
        );
      }

      .row::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: transparent;
        pointer-events: none;
        z-index: 0;
      }
      .row:hover::before {
        background: color-mix(
          in srgb,
          var(--k3-sys-color-on-surface) 8%,
          transparent
        );
      }
      .row:focus-visible {
        outline: 2px solid var(--k3-sys-color-secondary);
        outline-offset: 2px;
      }
      .row:active::before {
        background: color-mix(
          in srgb,
          var(--k3-sys-color-on-surface) 12%,
          transparent
        );
      }
      .row.active {
        color: var(--k3-sys-color-on-secondary-container);
        font-weight: var(--k3-navigation-drawer-selected-label-weight, 500);
      }
      .row.active::before {
        background: var(--k3-sys-color-secondary-container);
      }
      .row.disabled {
        opacity: 0.38;
        pointer-events: none;
        cursor: default;
      }

      .icon,
      .ms {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.5rem; /* 24dp */
        height: 1.5rem;
        flex-shrink: 0;
        font-size: 1.5rem;
        line-height: 1;
        font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
        font-feature-settings: 'liga';
        font-variation-settings: inherit;
        speak: never;
      }
      .icon[data-k3-icon]::before,
      .ms[data-k3-icon]::before {
        content: attr(data-k3-icon);
        font-feature-settings: 'liga';
      }

      .label {
        position: relative;
        z-index: 1;
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .badge {
        position: relative;
        z-index: 1;
        flex-shrink: 0;
        font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
        font-weight: 500;
        color: inherit;
      }
      .badge[hidden] {
        display: none !important;
      }

      .chevron {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem; /* 40dp */
        height: 2.5rem;
        margin-inline-end: -0.5rem;
        padding: 0;
        border: 0;
        border-radius: var(--k3-sys-shape-corner-full);
        background: transparent;
        color: inherit;
        cursor: pointer;
        flex-shrink: 0;
      }
      .chevron .ms {
        transition: transform var(--k3-sys-motion-duration-short4, 200ms)
          var(--k3-sys-motion-easing-standard, ease);
      }
      .row.expanded .chevron .ms {
        transform: rotate(180deg);
      }

      .nest {
        display: flex;
        flex-direction: column;
      }
      .nest[hidden] {
        display: none !important;
      }

      ::slotted(k3-navigation-drawer-item) {
        display: block;
      }
    `,
  ];

  /** What this entry is — destination, hairline, or section heading. */
  @property({ reflect: true }) type: NavigationDrawerItemType = 'item';

  /** Destination id — used by drawer `value` / `k3-change`. */
  @property({ reflect: true }) value = '';

  /** Visible label (also used when `type="section"`). */
  @property() label = '';

  /** Material Symbols ligature (idle). */
  @property({ reflect: true }) icon = '';

  /** Ligature while selected — attribute `selected-icon`. */
  @property({ attribute: 'selected-icon', reflect: true }) selectedIcon = '';

  /** Trailing badge text / count. */
  @property({ reflect: true }) badge = '';

  /** Native link — renders `<a>` with `aria-current="page"` when active. */
  @property({ reflect: true }) href = '';

  /** Section starts expanded (omit → open when a child is active). */
  @property({ type: Boolean, reflect: true }) expanded = false;

  /**
   * Section without `href` is also a destination; chevron toggles nest.
   */
  @property({ type: Boolean, reflect: true }) selectable = false;

  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Selected destination (synced by parent drawer). */
  @property({ type: Boolean, reflect: true }) active = false;

  /** Nested under an expandable section. */
  @property({ type: Boolean, reflect: true }) nested = false;

  @state() private hasChildren = false;

  private onSlotChange = (): void => {
    const kids = this.childItems();
    this.hasChildren = kids.length > 0;
    queueMicrotask(() => {
      for (const kid of kids) kid.nested = true;
    });
  };

  /** Direct child destinations / sections (not text-only). */
  childItems(): K3NavigationDrawerItem[] {
    return [...this.children].filter(
      (n): n is K3NavigationDrawerItem => n instanceof K3NavigationDrawerItem,
    );
  }

  /** Nested destination children (items / expandable sections). */
  destinationItems(): K3NavigationDrawerItem[] {
    return this.childItems().filter((n) => n.type === 'item' || n.hasChildren);
  }

  private get badgeLabel(): string {
    return formatBadgeLabel(this.badge);
  }

  private resolvedIcon(): string {
    if (this.active && this.selectedIcon) return this.selectedIcon;
    return this.icon;
  }

  /** Accessible / event label from property or light-DOM text. */
  labelText(): string {
    const fromProp = this.label.trim();
    if (fromProp) return fromProp;
    let text = '';
    for (const node of this.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) text += node.textContent ?? '';
      if (node instanceof K3NavigationDrawerItem) break;
    }
    return text.trim() || this.value;
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('type')) {
      if (this.type === 'divider') this.setAttribute('role', 'separator');
      else this.removeAttribute('role');
    }
  }

  private drawerItemSnapshot(): NavigationDrawerItemState {
    return createNavigationDrawerItemState({
      phase: 'idle',
      kind: this.type,
      active: this.active,
      expanded: this.expanded,
      disabled: this.disabled,
      selectable: this.selectable,
    });
  }

  /**
   * Applies one drawer-item transition.
   * @param e - Event for the reducer.
   */
  private applyDrawerItemEvent(
    e: NavigationDrawerItemEvent,
  ): NavigationDrawerItemState {
    const next = reduceNavigationDrawerItem(this.drawerItemSnapshot(), e);
    if (next.expanded !== this.expanded) this.expanded = next.expanded;
    if (next.active !== this.active) this.active = next.active;
    return next;
  }

  /** Toggle expand — used by parent + chevron. */
  toggleExpanded(force?: boolean): void {
    if (!this.hasChildren) return;
    if (force === true) this.applyDrawerItemEvent({ type: 'expand' });
    else if (force === false) this.applyDrawerItemEvent({ type: 'collapse' });
    else this.applyDrawerItemEvent({ type: 'toggle-expand' });
    this.dispatchEvent(
      new CustomEvent(this.expanded ? 'k3-expand' : 'k3-collapse', {
        bubbles: true,
        composed: true,
        detail: {
          value: this.value,
          expanded: this.expanded,
          label: this.labelText(),
        },
      }),
    );
  }

  private onActivate = (e: Event): void => {
    if (this.disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    this.applyDrawerItemEvent({ type: 'press-start' });
    this.applyDrawerItemEvent({ type: 'press-end' });
    const isExpandOnly = this.hasChildren && !this.selectable && !this.href;
    if (isExpandOnly) {
      e.preventDefault();
      this.toggleExpanded();
      return;
    }
    if (this.type !== 'item' && !(this.hasChildren && this.selectable)) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent('k3-navigation-drawer-select', {
        bubbles: true,
        composed: true,
        detail: {
          value: this.value,
          label: this.labelText(),
          originalEvent: e,
        },
      }),
    );
  };

  private onChevron = (e: Event): void => {
    e.preventDefault();
    e.stopPropagation();
    this.toggleExpanded();
  };

  private iconTpl(name: string): TemplateResult | typeof nothing {
    if (!name) return nothing;
    return html`<span
      class="icon notranslate"
      part="icon"
      translate="no"
      lang="zxx"
      aria-hidden="true"
      data-k3-icon=${name}
    ></span>`;
  }

  private rowBody(): TemplateResult {
    const count = this.badgeLabel;
    const iconName = this.resolvedIcon();
    return html`
      ${this.iconTpl(iconName)}
      ${!iconName ? html`<slot name="icon"></slot>` : nothing}
      <span class="label" part="label"
        >${this.label ? this.label : html`<slot></slot>`}</span
      >
      <span
        class="badge"
        part="badge"
        ?hidden=${!count}
        role=${count ? 'status' : nothing}
        >${count || nothing}</span
      >
    `;
  }

  override render() {
    if (this.type === 'divider') {
      return html`<hr class="divider" part="divider" />`;
    }
    if (this.type === 'section') {
      return html`<div class="section-label" part="section-label">
        ${this.label ? this.label : html`<slot></slot>`}
      </div>`;
    }

    const isSection = this.hasChildren;
    const current = this.active ? 'page' : nothing;
    const classes = {
      row: true,
      active: this.active,
      nested: this.nested,
      disabled: this.disabled,
      expandable: isSection,
      expanded: isSection && this.expanded,
    };

    const chevron = isSection
      ? html`<button
          type="button"
          class="chevron"
          part="chevron"
          aria-label="Expand"
          aria-expanded=${this.expanded ? 'true' : 'false'}
          @click=${this.onChevron}
        >
          <span
            class="ms notranslate"
            translate="no"
            lang="zxx"
            aria-hidden="true"
            data-k3-icon="expand_more"
          ></span>
        </button>`
      : nothing;

    const control = this.href
      ? html`<a
          class=${classMap(classes)}
          part="row"
          href=${this.href}
          aria-current=${current}
          aria-disabled=${this.disabled ? 'true' : nothing}
          @click=${this.onActivate}
          >${this.rowBody()}${chevron}</a
        >`
      : html`<button
          type="button"
          class=${classMap(classes)}
          part="row"
          ?disabled=${this.disabled}
          aria-current=${current}
          aria-expanded=${isSection && !this.selectable
            ? this.expanded
              ? 'true'
              : 'false'
            : nothing}
          @click=${this.onActivate}
        >
          ${this.rowBody()}${chevron}
        </button>`;

    return html`
      ${control}
      <div
        class="nest"
        part="nest"
        ?hidden=${!isSection || !this.expanded}
        role="group"
      >
        <slot @slotchange=${this.onSlotChange}></slot>
      </div>
    `;
  }

  override firstUpdated(): void {
    this.onSlotChange();
    if (
      this.hasChildren &&
      !this.hasAttribute('expanded') &&
      this.flatDestinations().some((c) => c.active || c.getAttribute('active') !== null)
    ) {
      this.expanded = true;
    }
  }

  private flatDestinations(): K3NavigationDrawerItem[] {
    const out: K3NavigationDrawerItem[] = [];
    const walk = (items: K3NavigationDrawerItem[]): void => {
      for (const it of items) {
        if (it.type === 'item') out.push(it);
        walk(it.childItems());
      }
    };
    walk(this.childItems());
    return out;
  }
}

export default K3NavigationDrawerItem;

if (!customElements.get('k3-navigation-drawer-item')) {
  customElements.define('k3-navigation-drawer-item', K3NavigationDrawerItem);
}
