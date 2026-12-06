import { html, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  haptic,
  prefersReducedMotion,
  stateLayerStyles,
  focusRingStyles,
  devicePixelSnapCss,
  devicePixelSnapPx,
  watchDevicePixelRatio,
  attachOutsideDismiss,
  type OutsideDismissController,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import {
  BUTTON_GRID_DEFAULT_LABELS,
  ButtonGridGapDp,
  ButtonGridSpecs,
  buildButtonGridCells,
  buttonGridTrackPx,
  buttonGridTransformOrigin,
  defaultLabelsFor,
  normalizeButtonGridCount,
  normalizeButtonGridLabels,
  normalizeButtonGridOrder,
  normalizeButtonGridOrientation,
  normalizeButtonGridVariant,
  parseButtonGridLabelsAttr,
  resolveGridShape,
  shuffleLabels,
  type ButtonGridCount,
  type ButtonGridOrder,
  type ButtonGridOrientation,
  type ButtonGridVariant,
} from './button-grid.specs.js';
import { buttonGridStyles } from './button-grid.styles.js';

export type {
  ButtonGridVariant,
  ButtonGridPosition,
  ButtonGridCellDef,
  ButtonGridCount,
  ButtonGridOrientation,
  ButtonGridOrder,
} from './button-grid.specs.js';
export {
  ButtonGridSpecs,
  BUTTON_GRID_CELLS,
  BUTTON_GRID_DEFAULT_LABELS,
  BUTTON_GRID_ALLOWED_COUNTS,
  BUTTON_GRID_VARIANTS,
  ButtonGridCellDp,
  ButtonGridGapDp,
  ButtonGridSizeDp,
  buildButtonGridCells,
  buttonGridTransformOrigin,
  defaultLabelsFor,
  normalizeButtonGridCount,
  normalizeButtonGridLabels,
  normalizeButtonGridVariant,
  resolveGridShape,
  shuffleLabels,
} from './button-grid.specs.js';
export {
  ExpressiveClusterCellDp,
  ExpressiveClusterGapDp,
  ExpressiveClusterOuterRadiusDp,
  ExpressiveClusterInnerRadiusDp,
  ExpressiveClusterIconDp,
  expressiveClusterTrackPx,
} from './expressive-cluster.geometry.js';

const labelsConverter = {
  fromAttribute: (value: string | null): string[] => parseButtonGridLabelsAttr(value),
  toAttribute: (value: string[]): string | null =>
    value?.length ? value.join(',') : null,
};

const countConverter = {
  fromAttribute: (value: string | null): ButtonGridCount =>
    normalizeButtonGridCount(value == null || value === '' ? 9 : Number(value)),
  toAttribute: (value: ButtonGridCount): string | null => String(value),
};

/**
 * Default-true boolean — Lit's Boolean converter treats a missing attribute as
 * false, which would flip the FAB default off. Absent / empty / "true" / "1"
 * → true; "false" / "0" → false.
 */
const triggerFabConverter = {
  fromAttribute: (value: string | null): boolean => {
    if (value === null) return true;
    if (value === 'false' || value === '0') return false;
    return true;
  },
  toAttribute: (value: boolean): string | null => (value ? '' : 'false'),
};

/**
 * Material 3 Expressive button grid — FAB reveal or always-open pad.
 *
 * - Counts: 4 · 6 · 8 · 9 (default) · 10 (duo → k3-button-group)
 * - orientation: horizontal (default) · vertical
 * - order: sequential (default) · shuffle
 * - Variants: filled · tonal · outlined
 * - trigger-fab (default true) — also data-trigger="fab|pad"
 * - labels CSV — length follows count (10 → …,0 for PIN)
 * - Selected cell morphs to a circle (Expressive); shuffle waits for the morph
 *
 * @fires k3-select - '{ index, label }' — **0-based** display index
 *
 * @see ./button-grid.specs.ts
 */
export class K3ButtonGrid extends K3Element {
  static override styles = [
    hostReset,
    stateLayerStyles,
    focusRingStyles,
    buttonGridStyles,
  ];

  @property({ reflect: true })
  variant: ButtonGridVariant = ButtonGridSpecs.defaultVariant;

  /**
   * Cell count: 4 · 6 · 8 · 9 · 10. Invalid / 2 → 9.
   * Two actions belong on k3-button-group.
   */
  @property({ reflect: true, converter: countConverter, type: Number })
  count: ButtonGridCount = ButtonGridSpecs.defaultCount;

  /** horizontal (default) packs wider; vertical swaps cols/rows. */
  @property({ reflect: true })
  orientation: ButtonGridOrientation = ButtonGridSpecs.defaultOrientation;

  /** sequential (default) or shuffle (PIN pad). */
  @property({ reflect: true })
  order: ButtonGridOrder = ButtonGridSpecs.defaultOrder;

  /**
   * When true, show a centred FAB that expands into the grid.
   * Forced off when 'prefers-reduced-motion' or 'data-trigger="pad"'.
   */
  @property({
    reflect: true,
    attribute: 'trigger-fab',
    converter: triggerFabConverter,
  })
  triggerFab: boolean = ButtonGridSpecs.defaultTriggerFab;

  /** Cell labels (default 1–9 / 1–n / PIN 1–9,0). CSV attribute. */
  @property({ converter: labelsConverter })
  labels: string[] = [...BUTTON_GRID_DEFAULT_LABELS];

  /** Expanded grid visible (FAB mode only). */
  @state() private expanded = false;

  /** Shuffled display labels when order=shuffle. */
  @state() private displayLabels: string[] | null = null;

  /** Display index of the cell morphing to a circle (Expressive select). */
  @state() private selectedIndex: number | null = null;

  private _unwatchDpr: (() => void) | null = null;
  private _afterSelectTimer: ReturnType<typeof setTimeout> | null = null;
  private _outsideDismiss: OutsideDismissController | null = null;

  private get resolvedCount(): ButtonGridCount {
    return normalizeButtonGridCount(this.count);
  }

  private get resolvedOrientation(): ButtonGridOrientation {
    return normalizeButtonGridOrientation(this.orientation);
  }

  private get resolvedOrder(): ButtonGridOrder {
    return normalizeButtonGridOrder(this.order);
  }

  /** Effective FAB mode after reduced-motion / data-trigger overrides. */
  private get useFabTrigger(): boolean {
    if (ButtonGridSpecs.accessibility.autoPadForReducedMotion && prefersReducedMotion()) {
      return false;
    }
    const dataTrigger = this.getAttribute('data-trigger');
    if (dataTrigger === 'pad') return false;
    if (dataTrigger === 'fab') return true;
    return this.triggerFab !== false;
  }

  /** Whether the FAB grid is currently expanded. */
  get isExpanded(): boolean {
    return this.useFabTrigger && this.expanded;
  }

  /** Reshuffle display labels (no-op unless order=shuffle). */
  reshuffle(random?: () => number): void {
    if (this.resolvedOrder !== 'shuffle') return;
    this.displayLabels = shuffleLabels(this.baseLabels(), random ?? Math.random);
  }

  /** Expand the grid (FAB mode only). */
  expand(): void {
    if (!this.useFabTrigger) return;
    if (this.resolvedOrder === 'shuffle') this.reshuffle();
    this.expanded = true;
  }

  /** Collapse back to the FAB. */
  collapse(): void {
    if (!this.useFabTrigger) return;
    this.expanded = false;
  }

  /**
   * Select a cell by **0-based** display index.
   * Morphs the cell to a circle, emits 'k3-select', then collapses FAB /
   * reshuffles after a short Expressive hold when needed.
   */
  select(index: number): void {
    const n = this.resolvedCount;
    if (index < 0 || index >= n) return;

    const labels = this.resolvedLabels();
    const label = labels[index] ?? String(index + 1);
    haptic.medium();
    this.clearAfterSelectTimer();
    this.selectedIndex = index;
    this.emit('k3-select', { index, label });

    /* sequential pad: keep circle until next select / outside dismiss */
    const needsHold = this.useFabTrigger || this.resolvedOrder === 'shuffle';
    if (!needsHold) return;

    const hold = prefersReducedMotion() ? 0 : ButtonGridSpecs.animations.selectMorphMs;
    const finish = (): void => {
      this._afterSelectTimer = null;
      if (this.useFabTrigger) {
        this.collapse();
      } else {
        this.reshuffle();
      }
      this.selectedIndex = null;
    };

    if (hold <= 0) finish();
    else this._afterSelectTimer = setTimeout(finish, hold);
  }

  private baseLabels(): string[] {
    return normalizeButtonGridLabels(this.labels, this.resolvedCount);
  }

  private resolvedLabels(): string[] {
    if (this.resolvedOrder === 'shuffle' && this.displayLabels?.length) {
      return this.displayLabels;
    }
    return this.baseLabels();
  }

  private clearAfterSelectTimer(): void {
    if (this._afterSelectTimer == null) return;
    clearTimeout(this._afterSelectTimer);
    this._afterSelectTimer = null;
  }

  /** Morph circle → seam square (cancel pending select hold). */
  private clearSelection(): void {
    this.clearAfterSelectTimer();
    this.selectedIndex = null;
  }

  /** Escape / outside — clear morph + collapse FAB when open. */
  private dismissChrome(): void {
    this.clearSelection();
    if (this.useFabTrigger && this.expanded) this.collapse();
  }

  private applyGapToken = (): void => {
    const gapPx = devicePixelSnapPx(ButtonGridGapDp);
    this.style.setProperty('--k3-btn-grid-gap', devicePixelSnapCss(ButtonGridGapDp));
    const { cols, rows } = resolveGridShape(this.resolvedCount, this.resolvedOrientation);
    const inlinePx = buttonGridTrackPx(cols, gapPx);
    const blockPx = buttonGridTrackPx(rows, gapPx);
    this.style.setProperty('--k3-btn-grid-cols', String(cols));
    this.style.setProperty('--k3-btn-grid-rows', String(rows));
    this.style.setProperty('--k3-btn-grid-size-inline', `${inlinePx}px`);
    this.style.setProperty('--k3-btn-grid-size-block', `${blockPx}px`);
    /* Legacy square token — matches inline when cols === rows (count 4 / 9). */
    this.style.setProperty('--k3-btn-grid-size', `${inlinePx}px`);
  };

  private syncHostAttrs(): void {
    const fab = this.useFabTrigger;
    this.setAttribute('data-trigger', fab ? 'fab' : 'pad');
    if (fab) {
      this.setAttribute('data-state', this.expanded ? 'expanded' : 'collapsed');
    } else {
      this.removeAttribute('data-state');
      this.expanded = false;
    }
    if (this.getAttribute('role') !== ButtonGridSpecs.accessibility.role) {
      this.setAttribute('role', ButtonGridSpecs.accessibility.role);
    }
    this.setAttribute('data-count', String(this.resolvedCount));
  }

  private bindOutsideDismiss(): void {
    this._outsideDismiss?.detach();
    this._outsideDismiss = attachOutsideDismiss(this, {
      isActive: () => this.selectedIndex != null || (this.useFabTrigger && this.expanded),
      onDismiss: () => this.dismissChrome(),
    });
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    const busy =
      this.selectedIndex != null || (this.useFabTrigger && this.expanded);
    if (!busy) return;
    e.preventDefault();
    this.dismissChrome();
  };

  private onFabClick = (e: Event): void => {
    e.preventDefault();
    this.expand();
  };

  private onCellClick = (e: Event): void => {
    e.preventDefault();
    const btn = e.currentTarget as HTMLElement;
    const raw = btn.dataset.index;
    const index = raw != null ? Number(raw) : NaN;
    if (Number.isFinite(index)) this.select(index);
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const dt = this.getAttribute('data-trigger');
    if (dt === 'pad') this.triggerFab = false;
    else if (dt === 'fab') this.triggerFab = true;

    this.count = normalizeButtonGridCount(this.count);
    this.orientation = normalizeButtonGridOrientation(this.orientation);
    this.order = normalizeButtonGridOrder(this.order);
    this.variant = normalizeButtonGridVariant(this.variant);
    this.labels = this.hasAttribute('labels')
      ? this.baseLabels()
      : defaultLabelsFor(this.resolvedCount);

    if (this.resolvedOrder === 'shuffle') this.reshuffle();
    this.syncHostAttrs();
    this.applyGapToken();
    this._unwatchDpr?.();
    this._unwatchDpr = watchDevicePixelRatio(this.applyGapToken);
    this.addEventListener('keydown', this.onKeyDown);
    this.bindOutsideDismiss();
  }

  override disconnectedCallback(): void {
    this.clearAfterSelectTimer();
    this._outsideDismiss?.detach();
    this._outsideDismiss = null;
    this._unwatchDpr?.();
    this._unwatchDpr = null;
    this.removeEventListener('keydown', this.onKeyDown);
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('count')) {
      const next = normalizeButtonGridCount(this.count);
      if (next !== this.count) this.count = next;
    }
    if (changed.has('orientation')) {
      this.orientation = normalizeButtonGridOrientation(this.orientation);
    }
    if (changed.has('order')) {
      this.order = normalizeButtonGridOrder(this.order);
    }
    if (changed.has('variant')) {
      this.variant = normalizeButtonGridVariant(this.variant);
    }

    if (changed.has('count') && !this.hasAttribute('labels')) {
      this.labels = defaultLabelsFor(this.resolvedCount);
    } else if (changed.has('labels') || changed.has('count')) {
      this.labels = this.baseLabels();
    }

    if (
      (changed.has('order') || changed.has('count') || changed.has('labels')) &&
      this.resolvedOrder === 'shuffle'
    ) {
      this.reshuffle();
    }
    if (this.resolvedOrder === 'sequential') {
      this.displayLabels = null;
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.syncHostAttrs();
    if (
      changed.has('count') ||
      changed.has('orientation') ||
      changed.has('labels') ||
      !this.style.getPropertyValue('--k3-btn-grid-cols')
    ) {
      this.applyGapToken();
    }
  }

  override render() {
    const labels = this.resolvedLabels();
    const fab = this.useFabTrigger;
    const count = this.resolvedCount;
    const orientation = this.resolvedOrientation;
    const { cols, rows } = resolveGridShape(count, orientation);
    const cells = buildButtonGridCells(count, orientation);

    return html`
      ${fab
        ? html`
            <button
              type="button"
              class="fab k3-state-layer k3-focus-ring"
              part="fab"
              aria-label=${i18n.t('buttonGrid.open', ButtonGridSpecs.accessibility.fabLabel)}
              aria-expanded=${this.expanded ? 'true' : 'false'}
              @click=${this.onFabClick}
            >
              <span
                class="icon notranslate"
                translate="no"
                lang="zxx"
                data-k3-icon="apps"
                aria-hidden="true"
              ></span>
            </button>
          `
        : null}
      <div class="grid" part="grid">
        ${cells.map((meta) => {
          const i = meta.index;
          const label = labels[i] ?? String(i + 1);
          const selected = this.selectedIndex === i;
          return html`
            <button
              type="button"
              class=${classMap({
                cell: true,
                selected,
                'k3-state-layer': true,
                'k3-focus-ring': true,
                ...(meta.position ? { [`cell--${meta.position}`]: true } : {}),
              })}
              part="cell"
              data-d=${String(meta.staggerDistance)}
              data-index=${String(i)}
              data-row=${String(meta.row)}
              data-col=${String(meta.col)}
              ?data-edge-top=${meta.edgeTop}
              ?data-edge-bottom=${meta.edgeBottom}
              ?data-edge-start=${meta.edgeStart}
              ?data-edge-end=${meta.edgeEnd}
              style=${`transform-origin: ${buttonGridTransformOrigin(meta.row, meta.col, rows, cols)}`}
              aria-label=${label}
              aria-pressed=${selected ? 'true' : 'false'}
              @click=${this.onCellClick}
            >
              ${label}
            </button>
          `;
        })}
      </div>
    `;
  }
}

export default K3ButtonGrid;

if (!customElements.get('k3-button-grid')) {
  customElements.define('k3-button-grid', K3ButtonGrid);
}
