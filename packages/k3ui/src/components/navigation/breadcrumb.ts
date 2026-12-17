import { html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  BreadcrumbSpecs,
  breadcrumbCurrentIndex,
  buildVisibleBreadcrumbItems,
  isNavigableBreadcrumbHref,
  metroStepState,
  parseBreadcrumbItems,
  parseBreadcrumbSize,
  parseBreadcrumbVariant,
  type BreadcrumbItem,
  type BreadcrumbSeparator,
  type BreadcrumbSize,
  type BreadcrumbVariant,
} from './breadcrumb.specs.js';
import { breadcrumbStyles } from './breadcrumb.styles.js';
import { i18n } from '../../i18n/index.js';

export type {
  BreadcrumbItem,
  BreadcrumbSeparator,
  BreadcrumbSize,
  BreadcrumbVariant,
} from './breadcrumb.specs.js';
export {
  BreadcrumbSpecs,
  buildVisibleBreadcrumbItems,
  isNavigableBreadcrumbHref,
  parseBreadcrumbItems,
} from './breadcrumb.specs.js';

/**
 * M3 Expressive breadcrumb — items via property or 'items' JSON attribute.
 *
 * Variants: plain · tonal · filled · clean (emphasized chevron) · metro (line + nodes).
 * Non-current crumbs are links; 'k3-select' is cancelable — preventDefault to keep SPA routing.
 *
 * @fires k3-select — '{ item, index }' when a crumb is activated (cancelable)
 */
export class K3Breadcrumb extends K3Element {
  static override styles = [hostReset, breadcrumbStyles];

  @property({
    attribute: 'items',
    converter: {
      fromAttribute: parseBreadcrumbItems,
      toAttribute: (v: BreadcrumbItem[] | null | undefined) =>
        v?.length ? JSON.stringify(v) : null,
    },
  })
  items: BreadcrumbItem[] = [];

  @property({
    reflect: true,
    converter: {
      fromAttribute: parseBreadcrumbVariant,
      toAttribute: (v: BreadcrumbVariant) => v,
    },
  })
  variant: BreadcrumbVariant = BreadcrumbSpecs.defaultVariant;

  @property({ reflect: true })
  separator: BreadcrumbSeparator = BreadcrumbSpecs.defaultSeparator;

  @property({
    reflect: true,
    converter: {
      fromAttribute: parseBreadcrumbSize,
      toAttribute: (v: BreadcrumbSize) => v,
    },
  })
  size: BreadcrumbSize = BreadcrumbSpecs.defaultSize;

  @property({ type: Boolean, attribute: 'show-icons', reflect: true })
  showIcons = BreadcrumbSpecs.defaultShowIcons;

  @property({
    type: Number,
    attribute: 'collapse-after',
    converter: {
      fromAttribute: (v: string | null) => {
        if (v == null || v === '') return null;
        const n = Number(v);
        return Number.isFinite(n) ? n : null;
      },
      toAttribute: (v: number | null) => (v == null ? null : String(v)),
    },
  })
  collapseAfter: number | null = BreadcrumbSpecs.defaultCollapseAfter;

  /** Accessible name for the navigation landmark. */
  @property({ attribute: 'aria-label' })
  ariaLabel = '';

  private onItemClick(item: BreadcrumbItem, index: number, e: Event): void {
    const allowed = this.emit('k3-select', { item, index }, true);
    const navigable = isNavigableBreadcrumbHref(item.href);
    /* SPA: listener called preventDefault on k3-select → block the anchor. */
    if (!allowed || !navigable) e.preventDefault();
  }

  private renderIcon(name: string, extraClass = '') {
    return html`<span
      class=${classMap({
        breadcrumb__icon: true,
        ms: true,
        notranslate: true,
        [extraClass]: Boolean(extraClass),
      })}
      translate="no"
      lang="zxx"
      data-k3-icon=${name}
      aria-hidden="true"
    ></span>`;
  }

  private effectiveSeparator(): BreadcrumbSeparator {
    /* Clean always uses the emphasized chevron trail. */
    if (this.variant === 'clean') return 'chevron';
    return this.separator;
  }

  private renderSeparator() {
    const sep = this.effectiveSeparator();
    const iconName = BreadcrumbSpecs.separatorIcons[sep];
    if (iconName) {
      return html`<span
        class=${classMap({
          breadcrumb__separator: true,
          [`breadcrumb__separator--${sep}`]: true,
          'breadcrumb__separator--emphasized': this.variant === 'clean',
        })}
        aria-hidden="true"
        >${this.renderIcon(iconName, this.variant === 'clean' ? 'breadcrumb__icon--emphasized' : '')}</span
      >`;
    }
    const text = BreadcrumbSpecs.separators[sep] ?? '›';
    return html`<span
      class=${classMap({
        breadcrumb__separator: true,
        [`breadcrumb__separator--${sep}`]: true,
      })}
      aria-hidden="true"
      >${text}</span
    >`;
  }

  private renderItemContent(item: BreadcrumbItem) {
    const showIcon = this.variant !== 'metro' && this.variant !== 'clean' && this.showIcons;
    return html`
      ${showIcon && item.icon ? this.renderIcon(item.icon) : nothing}
      <span class="breadcrumb__text">${item.text}</span>
    `;
  }

  private renderItem(item: BreadcrumbItem, index: number) {
    const isCurrent = !!item.current;
    const content = this.renderItemContent(item);
    const href = item.href;
    const navigable = isNavigableBreadcrumbHref(href);

    if (isCurrent && !navigable) {
      return html`<li class="breadcrumb__item breadcrumb__item--current">
        <span
          class="breadcrumb__link breadcrumb__link--current"
          aria-current="page"
          part="item"
        >
          ${content}
        </span>
      </li>`;
    }

    const linkHref = navigable ? href! : '#';
    return html`<li
      class=${classMap({
        breadcrumb__item: true,
        'breadcrumb__item--current': isCurrent,
      })}
    >
      <a
        class=${classMap({
          breadcrumb__link: true,
          'breadcrumb__link--current': isCurrent,
        })}
        part="item"
        href=${linkHref}
        aria-current=${isCurrent ? 'page' : nothing}
        @click=${(e: Event) => this.onItemClick(item, index, e)}
        >${content}</a
      >
    </li>`;
  }

  private renderMetro() {
    const currentIdx = breadcrumbCurrentIndex(this.items);
    return html`
      <ol class="breadcrumb__metro" part="list">
        ${this.items.map((item, index) => {
          const state = metroStepState(index, currentIdx);
          const isCurrent = state === 'current';
          const navigable = isNavigableBreadcrumbHref(item.href);
          const content = html`<span class="breadcrumb__metro-label">${item.text}</span>
            <span class="breadcrumb__metro-node" aria-hidden="true"></span>`;

          const inner =
            isCurrent && !navigable
              ? html`<span
                  class="breadcrumb__metro-step-btn"
                  aria-current="page"
                  part="item"
                  >${content}</span
                >`
              : html`<a
                  class="breadcrumb__metro-step-btn"
                  part="item"
                  href=${navigable ? item.href! : '#'}
                  aria-current=${isCurrent ? 'page' : nothing}
                  @click=${(e: Event) => this.onItemClick(item, index, e)}
                  >${content}</a
                >`;

          return html`<li
            class=${classMap({
              'breadcrumb__metro-step': true,
              [`breadcrumb__metro-step--${state}`]: true,
            })}
          >
            ${inner}
          </li>`;
        })}
      </ol>
    `;
  }

  private renderTrail() {
    const visible = buildVisibleBreadcrumbItems(this.items, this.collapseAfter);
    return html`
      <ol class="breadcrumb__list" part="list">
        ${visible.map((entry, i) => {
          const sep =
            i < visible.length - 1
              ? html`<li class="breadcrumb__item breadcrumb__item--sep">
                  ${this.renderSeparator()}
                </li>`
              : nothing;

          if (entry.kind === 'ellipsis') {
            return html`<li class="breadcrumb__item breadcrumb__item--ellipsis">
                <span class="breadcrumb__ellipsis" aria-hidden="true">…</span>
              </li>
              ${sep}`;
          }

          return html`${this.renderItem(entry.item, entry.index)} ${sep}`;
        })}
      </ol>
    `;
  }

  override render() {
    const label =
      this.ariaLabel || i18n.t('breadcrumb.ariaLabel', BreadcrumbSpecs.accessibility.defaultLabel);
    return html`
      <nav aria-label=${label}>
        ${this.variant === 'metro' ? this.renderMetro() : this.renderTrail()}
      </nav>
    `;
  }
}

if (!customElements.get('k3-breadcrumb')) {
  customElements.define('k3-breadcrumb', K3Breadcrumb);
}

export default K3Breadcrumb;
