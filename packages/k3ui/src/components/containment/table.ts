import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { K3Element, hasNamedSlot } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { registry } from '../../registry/register.js';
import { buildTablePagerPages, TABLE_PAGER_ELLIPSIS } from './table-pager.js';
import { tableStyles } from './table.styles.js';

export type TableDensity = 'default' | 'compact';
export type TableVariant = 'outlined' | 'filled' | 'plain';
export type TableSelect = 'none' | 'single' | 'multiple';
export type TableSortDirection = 'asc' | 'desc' | 'none';

export interface TableRowView {
  /** Index in the raw (unsorted / unfiltered) rows array. */
  index: number;
  cells: string[];
}

const DEFAULT_VIRT_OVERSCAN = 6;

function parseCsv(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function compareCells(a: string, b: string): number {
  const na = Number(a);
  const nb = Number(b);
  if (Number.isFinite(na) && Number.isFinite(nb) && a.trim() !== '' && b.trim() !== '') {
    return na - nb;
  }
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * M3 data table — presentation (material.io Resources) + opt-in data-grid.
 *
 * Default stays a styled table. Enable features additively:
 * - 'sortable' — client sort on generated headers
 * - 'select' — single / multiple row selection
 * - 'sticky-header' · 'sticky-cols' — frozen header / leading columns
 * - 'page-size' — client pagination (+ built-in pager or slot 'footer')
 * - 'virtual' — windowed rows for large generated datasets
 *
 * ```html
 * <k3-table columns="Name,Size" rows='[["a","1"],["b","2"]]' sortable select="multiple"
 *   sticky-header sticky-cols="1" page-size="10"></k3-table>
 * ```
 *
 * @fires k3-sort-change — '{ column, direction }'
 * @fires k3-change — '{ selected, indices }' (selection)
 * @fires k3-page-change — '{ page, pageSize }'
 */
export class K3Table extends K3Element {
  static override styles = [hostReset, tableStyles];

  @property({ reflect: true }) density: TableDensity = 'default';
  @property({ reflect: true }) variant: TableVariant = 'outlined';
  @property() caption = '';
  /** Comma-separated header labels — enables generated mode. */
  @property() columns = '';
  /** JSON array of row string arrays */
  @property() rows = '';
  /** Comma-separated align per column: start | end | center */
  @property() align = '';

  /** Client-side sortable headers (generated mode). */
  @property({ type: Boolean, reflect: true }) sortable = false;
  /** Active sort column index (data column, not selection col). */
  @property({ type: Number, attribute: 'sort-column', reflect: true }) sortColumn = -1;
  @property({ reflect: true, attribute: 'sort-direction' })
  sortDirection: TableSortDirection = 'none';

  /** Row selection — generated mode (adds a checkbox column). */
  @property({ reflect: true }) select: TableSelect = 'none';

  @property({ type: Boolean, reflect: true, attribute: 'sticky-header' })
  stickyHeader = false;
  /**
   * Freeze the first N leading columns (incl. selection col when present).
   * Number or omit — 'sticky-cols' / 'sticky-cols="2"'.
   */
  @property({
    attribute: 'sticky-cols',
    reflect: true,
    converter: {
      fromAttribute(value: string | null): number {
        if (value === null) return 0;
        if (value === '' || value === 'true') return 1;
        const n = Number(value);
        return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0;
      },
      toAttribute(value: number): string | null {
        return value > 0 ? String(value) : null;
      },
    },
  })
  stickyCols = 0;

  /** 1-based page (generated + page-size). */
  @property({ type: Number, reflect: true }) page = 1;
  /** Rows per page — 0 = show all (no pagination). */
  @property({ type: Number, attribute: 'page-size' }) pageSize = 0;
  /** Hide the built-in pagination control (use slot 'footer' instead). */
  @property({ type: Boolean, attribute: 'hide-pagination' }) hidePagination = false;

  /** Windowed rendering for large generated row sets. */
  @property({ type: Boolean, reflect: true }) virtual = false;
  @property({ type: Number, attribute: 'virtual-row-height' }) virtualRowHeight = 0;
  @property({ type: Number, attribute: 'virtual-overscan' })
  virtualOverscan = DEFAULT_VIRT_OVERSCAN;

  @state() private selected = new Set<number>();
  @state() private virtStart = 0;
  @state() private virtEnd = 0;
  @state() private hasFooterSlot = false;

  @query('.frame') private frameEl!: HTMLElement;

  private scrollRaf = 0;

  private parsedColumns(): string[] {
    return parseCsv(this.columns);
  }

  private parsedAlign(): Array<'start' | 'end' | 'center'> {
    return this.align
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .map((s) => (s === 'end' || s === 'center' ? s : 'start'));
  }

  private parsedRows(): string[][] {
    if (!this.rows.trim()) return [];
    try {
      const data = JSON.parse(this.rows) as unknown;
      if (!Array.isArray(data)) return [];
      return data.map((r) => (Array.isArray(r) ? r.map(String) : [String(r)]));
    } catch {
      return [];
    }
  }

  private get hasSelection(): boolean {
    return this.select === 'single' || this.select === 'multiple';
  }

  private get generated(): boolean {
    return this.parsedColumns().length > 0;
  }

  private get rowHeightPx(): number {
    if (this.virtualRowHeight > 0) return this.virtualRowHeight;
    return this.density === 'compact' ? 40 : 52;
  }

  /** Sorted + indexed views of all rows (before pagination). */
  private buildSortedViews(): TableRowView[] {
    const raw = this.parsedRows();
    const views: TableRowView[] = raw.map((cells, index) => ({ index, cells }));
    if (
      !this.sortable ||
      this.sortColumn < 0 ||
      this.sortDirection === 'none' ||
      this.sortColumn >= this.parsedColumns().length
    ) {
      return views;
    }
    const col = this.sortColumn;
    const dir = this.sortDirection === 'asc' ? 1 : -1;
    return [...views].sort(
      (a, b) => dir * compareCells(a.cells[col] ?? '', b.cells[col] ?? ''),
    );
  }

  /** After sort + pagination. */
  private buildPageViews(sorted: TableRowView[]): TableRowView[] {
    if (this.pageSize <= 0) return sorted;
    const totalPages = Math.max(1, Math.ceil(sorted.length / this.pageSize));
    const page = Math.min(Math.max(1, this.page), totalPages);
    const start = (page - 1) * this.pageSize;
    return sorted.slice(start, start + this.pageSize);
  }

  /** Visible window when virtualized. */
  private buildVisibleViews(pageViews: TableRowView[]): {
    views: TableRowView[];
    padTop: number;
    padBottom: number;
  } {
    if (!this.virtual || pageViews.length === 0) {
      return { views: pageViews, padTop: 0, padBottom: 0 };
    }
    const h = this.rowHeightPx;
    const start = Math.max(0, this.virtStart);
    const end = Math.min(pageViews.length, Math.max(start + 1, this.virtEnd));
    return {
      views: pageViews.slice(start, end),
      padTop: start * h,
      padBottom: Math.max(0, (pageViews.length - end) * h),
    };
  }

  /** Selected raw indices (stable across sort/page). */
  get selectedIndices(): number[] {
    return [...this.selected].sort((a, b) => a - b);
  }

  /** Replace selection (raw row indices). */
  setSelectedIndices(indices: Iterable<number>): void {
    this.selected = new Set(
      [...indices].filter((i) => Number.isInteger(i) && i >= 0),
    );
    this.emitSelection();
  }

  clearSelection(): void {
    this.selected = new Set();
    this.emitSelection();
  }

  private emitSelection(): void {
    this.emit('k3-change', {
      selected: this.selectedIndices,
      indices: this.selectedIndices,
    });
  }

  private emitSort(): void {
    this.emit('k3-sort-change', {
      column: this.sortColumn,
      direction: this.sortDirection,
    });
  }

  private emitPage(): void {
    this.emit('k3-page-change', {
      page: this.page,
      pageSize: this.pageSize,
    });
  }

  private toggleSort(col: number): void {
    if (!this.sortable) return;
    if (this.sortColumn === col) {
      if (this.sortDirection === 'asc') this.sortDirection = 'desc';
      else if (this.sortDirection === 'desc') {
        this.sortColumn = -1;
        this.sortDirection = 'none';
      } else this.sortDirection = 'asc';
    } else {
      this.sortColumn = col;
      this.sortDirection = 'asc';
    }
    this.page = 1;
    this.emitSort();
  }

  private toggleRow(index: number, checked: boolean): void {
    if (!this.hasSelection) return;
    const next = new Set(this.selected);
    if (this.select === 'single') {
      next.clear();
      if (checked) next.add(index);
    } else if (checked) next.add(index);
    else next.delete(index);
    this.selected = next;
    this.emitSelection();
  }

  private toggleAllOnPage(pageViews: TableRowView[], checked: boolean): void {
    if (this.select !== 'multiple') return;
    const next = new Set(this.selected);
    for (const v of pageViews) {
      if (checked) next.add(v.index);
      else next.delete(v.index);
    }
    this.selected = next;
    this.emitSelection();
  }

  private onFrameScroll = (): void => {
    if (this.scrollRaf) return;
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = 0;
      const el = this.frameEl;
      if (!el) return;
      this.toggleAttribute('scrolled-x', el.scrollLeft > 1);
      if (this.virtual) this.syncVirtualWindow();
    });
  };

  private syncVirtualWindow(): void {
    const el = this.frameEl;
    if (!el) return;
    const h = this.rowHeightPx;
    const sorted = this.buildSortedViews();
    const pageViews = this.buildPageViews(sorted);
    const scrollTop = el.scrollTop;
    const viewH = el.clientHeight || h * 10;
    const over = Math.max(0, this.virtualOverscan);
    const start = Math.max(0, Math.floor(scrollTop / h) - over);
    const end = Math.min(pageViews.length, Math.ceil((scrollTop + viewH) / h) + over);
    if (start !== this.virtStart || end !== this.virtEnd) {
      this.virtStart = start;
      this.virtEnd = end;
    }
  }

  private stickyLeftFor(displayCol: number): string | undefined {
    if (this.stickyCols <= 0 || displayCol >= this.stickyCols) return undefined;
    /* Approximate equal width — first cols get cumulative offset via CSS var */
    const approx = this.hasSelection ? 48 : 0;
    const colW = 120;
    if (this.hasSelection && displayCol === 0) return '0px';
    const dataIdx = this.hasSelection ? displayCol - 1 : displayCol;
    const left = (this.hasSelection ? approx : 0) + dataIdx * colW;
    return `${left}px`;
  }

  private stickyClass(displayCol: number): string {
    return this.stickyCols > 0 && displayCol < this.stickyCols ? 'sticky-col' : '';
  }

  private syncFooterSlot = (): void => {
    this.hasFooterSlot = hasNamedSlot(this, 'footer');
  };

  override connectedCallback(): void {
    super.connectedCallback();
    void registry.register('k3-chip');
    if (this.hasSelection) void registry.register('k3-checkbox');
  }

  protected override willUpdate(): void {
    if (this.variant !== 'filled' && this.variant !== 'plain') this.variant = 'outlined';
    if (this.density !== 'compact') this.density = 'default';
  }

  override firstUpdated(): void {
    this.frameEl?.addEventListener('scroll', this.onFrameScroll, { passive: true });
    this.shadowRoot
      ?.querySelector('slot[name="footer"]')
      ?.addEventListener('slotchange', this.syncFooterSlot);
    this.syncFooterSlot();
    if (this.virtual) this.syncVirtualWindow();
  }

  override disconnectedCallback(): void {
    this.frameEl?.removeEventListener('scroll', this.onFrameScroll);
    if (this.scrollRaf) cancelAnimationFrame(this.scrollRaf);
    super.disconnectedCallback();
  }

  override updated(changed: PropertyValues): void {
    if (changed.has('select') && this.hasSelection) {
      void registry.register('k3-checkbox');
    }
    if (
      this.virtual &&
      (changed.has('rows') ||
        changed.has('page') ||
        changed.has('pageSize') ||
        changed.has('virtual') ||
        changed.has('sortColumn') ||
        changed.has('sortDirection'))
    ) {
      queueMicrotask(() => this.syncVirtualWindow());
    }
  }

  private cellContent(raw: string) {
    const key = raw.trim().toLowerCase();
    if (key === 'available') {
      return html`<k3-chip status="available">Available</k3-chip>`;
    }
    if (key === 'unavailable') {
      return html`<k3-chip status="unavailable">Unavailable</k3-chip>`;
    }
    return raw;
  }

  private alignClass(a: 'start' | 'end' | 'center'): string {
    if (a === 'end') return 'end';
    if (a === 'center') return 'center';
    return '';
  }

  private renderSortIcon(col: number): TemplateResult {
    const active = this.sortColumn === col && this.sortDirection !== 'none';
    return html`<span
      class=${classMap({
        'sort-icon': true,
        ms: true,
        notranslate: true,
        desc: active && this.sortDirection === 'desc',
      })}
      translate="no"
      lang="zxx"
      data-k3-icon="arrow_upward"
      aria-hidden="true"
    ></span>`;
  }

  private renderHeaderCell(
    label: string,
    dataCol: number,
    displayCol: number,
    align: 'start' | 'end' | 'center',
  ): TemplateResult {
    const aClass = this.alignClass(align);
    const sticky = this.stickyClass(displayCol);
    const left = this.stickyLeftFor(displayCol);
    const ariaSort =
      this.sortable && this.sortColumn === dataCol && this.sortDirection !== 'none'
        ? this.sortDirection === 'asc'
          ? 'ascending'
          : 'descending'
        : this.sortable
          ? 'none'
          : undefined;

    const inner = this.sortable
      ? html`<button
          type="button"
          class="sort-btn"
          data-active=${ifDefined(
            this.sortColumn === dataCol && this.sortDirection !== 'none' ? '' : undefined,
          )}
          @click=${() => this.toggleSort(dataCol)}
        >
          <span>${label}</span>
          ${this.renderSortIcon(dataCol)}
        </button>`
      : label;

    return html`<th
      scope="col"
      class=${classMap({ [aClass]: !!aClass, 'sticky-col': !!sticky })}
      style=${ifDefined(left ? `--k3-table-sticky-left:${left}` : undefined)}
      align=${align}
      aria-sort=${ifDefined(ariaSort)}
    >
      ${inner}
    </th>`;
  }

  private renderSelectHeader(pageViews: TableRowView[]): TemplateResult | typeof nothing {
    if (!this.hasSelection) return nothing;
    const left = this.stickyLeftFor(0);
    const sticky = this.stickyClass(0);
    if (this.select === 'single') {
      return html`<th
        class=${classMap({ 'sel-cell': true, 'sticky-col': !!sticky })}
        style=${ifDefined(left ? `--k3-table-sticky-left:${left}` : undefined)}
        scope="col"
      ></th>`;
    }
    const allOn =
      pageViews.length > 0 && pageViews.every((v) => this.selected.has(v.index));
    const some =
      !allOn && pageViews.some((v) => this.selected.has(v.index));
    return html`<th
      class=${classMap({ 'sel-cell': true, 'sticky-col': !!sticky })}
      style=${ifDefined(left ? `--k3-table-sticky-left:${left}` : undefined)}
      scope="col"
    >
      <k3-checkbox
        .checked=${allOn}
        .indeterminate=${some}
        aria-label="Select all"
        @k3-change=${(e: CustomEvent<{ checked: boolean }>) =>
          this.toggleAllOnPage(pageViews, e.detail.checked)}
      ></k3-checkbox>
    </th>`;
  }

  private renderSelectCell(view: TableRowView, displayCol: number): TemplateResult {
    const left = this.stickyLeftFor(displayCol);
    const sticky = this.stickyClass(displayCol);
    const checked = this.selected.has(view.index);
    const rowName = view.cells[0] ?? `row ${view.index + 1}`;
    return html`<td
      class=${classMap({ 'sel-cell': true, 'sticky-col': !!sticky })}
      style=${ifDefined(left ? `--k3-table-sticky-left:${left}` : undefined)}
    >
      <k3-checkbox
        .checked=${checked}
        aria-label=${`Select ${rowName}`}
        @k3-change=${(e: CustomEvent<{ checked: boolean }>) =>
          this.toggleRow(view.index, e.detail.checked)}
        @click=${(e: Event) => e.stopPropagation()}
      ></k3-checkbox>
    </td>`;
  }

  private renderBodyRow(
    view: TableRowView,
    cols: string[],
    aligns: Array<'start' | 'end' | 'center'>,
  ): TemplateResult {
    const selected = this.selected.has(view.index);
    return html`<tr
      aria-selected=${this.hasSelection ? (selected ? 'true' : 'false') : nothing}
      @click=${this.hasSelection
        ? () => this.toggleRow(view.index, !selected)
        : nothing}
    >
      ${this.hasSelection ? this.renderSelectCell(view, 0) : nothing}
      ${cols.map((_, i) => {
        const displayCol = this.hasSelection ? i + 1 : i;
        const a = aligns[i] ?? 'start';
        const aClass = this.alignClass(a);
        const sticky = this.stickyClass(displayCol);
        const left = this.stickyLeftFor(displayCol);
        return html`<td
          class=${classMap({ [aClass]: !!aClass, 'sticky-col': !!sticky })}
          style=${ifDefined(left ? `--k3-table-sticky-left:${left}` : undefined)}
          align=${a}
        >
          ${this.cellContent(view.cells[i] ?? '')}
        </td>`;
      })}
    </tr>`;
  }

  private renderGeneratedTable(): TemplateResult {
    const cols = this.parsedColumns();
    const aligns = this.parsedAlign();
    const sorted = this.buildSortedViews();
    const pageViews = this.buildPageViews(sorted);
    const { views, padTop, padBottom } = this.buildVisibleViews(pageViews);
    const colCount = cols.length + (this.hasSelection ? 1 : 0);

    return html`<table
      class="gen"
      part="table"
      aria-multiselectable=${this.select === 'multiple' ? 'true' : nothing}
    >
      <thead>
        <tr>
          ${this.renderSelectHeader(pageViews)}
          ${cols.map((c, i) =>
            this.renderHeaderCell(c, i, this.hasSelection ? i + 1 : i, aligns[i] ?? 'start'),
          )}
        </tr>
      </thead>
      <tbody>
        ${padTop > 0
          ? html`<tr class="virt-spacer" aria-hidden="true"
              ><td
                colspan=${colCount}
                style=${`--k3-table-virt-pad:${padTop}px`}
              ></td
            ></tr>`
          : nothing}
        ${views.map((v) => this.renderBodyRow(v, cols, aligns))}
        ${padBottom > 0
          ? html`<tr class="virt-spacer" aria-hidden="true"
              ><td
                colspan=${colCount}
                style=${`--k3-table-virt-pad:${padBottom}px`}
              ></td
            ></tr>`
          : nothing}
      </tbody>
    </table>`;
  }

  private goToPage(page: number, totalPages: number): void {
    const next = Math.min(Math.max(1, page), totalPages);
    if (next === this.page) return;
    this.page = next;
    this.emitPage();
    if (this.frameEl) this.frameEl.scrollTop = 0;
    if (this.virtual) queueMicrotask(() => this.syncVirtualWindow());
  }

  private renderPagination(totalRows: number): TemplateResult | typeof nothing {
    if (this.pageSize <= 0 || this.hidePagination || this.hasFooterSlot) return nothing;
    const totalPages = Math.max(1, Math.ceil(totalRows / this.pageSize));
    const page = Math.min(Math.max(1, this.page), totalPages);
    const from = totalRows === 0 ? 0 : (page - 1) * this.pageSize + 1;
    const to = Math.min(totalRows, page * this.pageSize);
    const pages = buildTablePagerPages(page, totalPages);
    return html`
      <div class="page-meta" part="page-meta">${from}–${to} / ${totalRows}</div>
      <nav class="pager" part="pager" aria-label="Pagination">
        <button
          type="button"
          class="pager-nav"
          ?disabled=${page <= 1}
          aria-label="First page"
          @click=${() => this.goToPage(1, totalPages)}
        >
          <span
            class="ms notranslate"
            translate="no"
            lang="zxx"
            data-k3-icon="first_page"
            aria-hidden="true"
          ></span>
        </button>
        <button
          type="button"
          class="pager-nav"
          ?disabled=${page <= 1}
          aria-label="Previous page"
          @click=${() => this.goToPage(page - 1, totalPages)}
        >
          <span
            class="ms notranslate"
            translate="no"
            lang="zxx"
            data-k3-icon="chevron_left"
            aria-hidden="true"
          ></span>
        </button>
        ${pages.map((p) =>
          p === TABLE_PAGER_ELLIPSIS
            ? html`<span class="pager-ellipsis" aria-hidden="true">${TABLE_PAGER_ELLIPSIS}</span>`
            : html`<button
                type="button"
                class=${classMap({ 'pager-page': true, current: p === page })}
                aria-label=${`Page ${p}`}
                aria-current=${p === page ? 'page' : nothing}
                @click=${() => this.goToPage(p, totalPages)}
              >
                ${p}
              </button>`,
        )}
        <button
          type="button"
          class="pager-nav"
          ?disabled=${page >= totalPages}
          aria-label="Next page"
          @click=${() => this.goToPage(page + 1, totalPages)}
        >
          <span
            class="ms notranslate"
            translate="no"
            lang="zxx"
            data-k3-icon="chevron_right"
            aria-hidden="true"
          ></span>
        </button>
        <button
          type="button"
          class="pager-nav"
          ?disabled=${page >= totalPages}
          aria-label="Last page"
          @click=${() => this.goToPage(totalPages, totalPages)}
        >
          <span
            class="ms notranslate"
            translate="no"
            lang="zxx"
            data-k3-icon="last_page"
            aria-hidden="true"
          ></span>
        </button>
      </nav>
    `;
  }

  override render() {
    const generated = this.generated;
    const totalRows = generated ? this.parsedRows().length : 0;
    const showFooter =
      this.hasFooterSlot || (generated && this.pageSize > 0 && !this.hidePagination);

    return html`
      <div class="frame k3-scroll k3-scroll--x" part="container">
        ${this.caption
          ? html`<div class="caption" part="caption">${this.caption}</div>`
          : nothing}
        ${generated ? this.renderGeneratedTable() : html`<slot></slot>`}
      </div>
      <div class="footer ${showFooter ? 'has' : ''}" part="footer">
        ${generated ? this.renderPagination(totalRows) : nothing}
        <slot name="footer"></slot>
      </div>
    `;
  }
}
export default K3Table;

if (!customElements.get('k3-table')) {
  customElements.define('k3-table', K3Table);
}
