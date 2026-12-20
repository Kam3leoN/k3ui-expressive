import { html, nothing, svg, type PropertyValues, type TemplateResult } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  K3Element,
  focusRingStyles,
  isRtl,
  observeResize,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import { MATERIAL_SHAPE_SVG } from '../../shapes/material-shapes-svg.js';
import { chartStyles } from './chart.styles.js';
import {
  CHART_BAR_GAP,
  CHART_BAR_RADIUS,
  CHART_CORNER_RADIUS,
  CHART_DEFAULT_HEIGHT,
  CHART_DONUT_SIZE,
  CHART_DONUT_THICKNESS,
  CHART_HOVER_PAD,
  CHART_MARKER_SIZE,
  CHART_PAD_ANGLE,
  CHART_PIE_INNER_CORNER,
  CHART_SLICE_EXPLODE,
  CHART_SLICE_GAP,
  CHART_Y_TICKS,
} from './chart.specs.js';
import {
  asChartConfig,
  asChartData,
  chartActiveDetail,
  chartAnnounce,
  chartCategoryCount,
  chartDomain,
  chartDonutRows,
  chartKeyboardAction,
  chartMinPlotWidth,
  chartResolvedHeight,
  chartSeriesDimmed,
  chartTooltipOffset,
  donutCenterSlice,
  normalizeChartLayout,
  normalizeChartType,
  parseJsonAttr,
  parsedChartAttr,
  polarVisibleIndexes,
  reduceChartScrub,
  resolveChartColor,
  resolveDonutSeries,
  resolveSeries,
  seriesKeysOf,
  sparkLabelsOf,
  sparklineSeries,
  sparklineValues,
  stackedRange,
  stringListOf,
  toChartPoints,
  toggleHiddenSeries,
  visibleChartSeries,
  type ChartConfig,
  type ChartCurve,
  type ChartLayout,
  type ChartLegendAlign,
  type ChartLegendMarker,
  type ChartMotion,
  type ChartPoint,
  type ChartScrubState,
  type ChartSparklineVariant,
  type ChartType,
  type ChartVariant,
  type DonutDatum,
  type ResolvedSeries,
} from './chart.state.js';
import {
  arcSlices,
  areaPath,
  bandCenters,
  barRects,
  chartCategoryCenters,
  chartPlotBox,
  chartXLabelAnchor,
  formatTick,
  hitPolarSlice,
  linePath,
  nearestIndex,
  niceTicks,
  polarPointerDeg,
  polarSlicePath,
  roundedRectPath,
  scaleLinear,
  type PlotBox,
  type Point2,
} from './chart.geometry.js';

export type {
  ChartConfig,
  ChartCurve,
  ChartDatum,
  ChartLayout,
  ChartLegendAlign,
  ChartLegendMarker,
  ChartMotion,
  ChartSeriesConfig,
  ChartSparklineVariant,
  ChartType,
  ChartVariant,
  DonutDatum,
} from './chart.state.js';
export type { ChartColorRole } from './chart.specs.js';

const jsonConverter = {
  fromAttribute: (value: string | null): unknown => parseJsonAttr(value ?? ''),
  toAttribute: (value: unknown): string | null =>
    value == null ? null : JSON.stringify(value),
};

const defaultOnConverter = {
  fromAttribute: (v: string | null): boolean => {
    if (v === null) return true;
    const s = v.trim().toLowerCase();
    return s !== 'false' && s !== '0' && s !== 'off';
  },
  toAttribute: (v: boolean): string => (v ? '' : 'false'),
};

let chartUid = 0;

/**
 * Native SVG chart — area, line, bar (grouped / stacked, vertical / horizontal),
 * gapped donut / pie, and sparkline. Colors come from HCT system roles;
 * legend markers use Material shapes. Keyboard scrubbing inspects points.
 *
 * ```html
 * <k3-chart type="area" index="month" variant="outlined"
 *   data='[{"month":"Jan","revenue":28,"expenses":17}]'
 *   config='{"revenue":{"label":"Revenue","color":"primary","shape":"Circle"},
 *            "expenses":{"label":"Expenses","color":"tertiary","shape":"Clover4Leaf"}}'>
 * </k3-chart>
 * ```
 *
 * @slot title - Heading above the plot
 * @slot description - Supporting text under the title
 * @fires k3-chart-active - `{ index, label, values }` while scrubbing
 * @fires k3-chart-select - `{ index, label, values }` on click or Enter
 * @fires k3-hidden-series - `{ hidden }` when the legend toggles a series
 * @csspart frame - Outer chrome
 * @csspart plot - Focusable plot
 * @csspart legend - Series toggles
 * @csspart tooltip - Floating readout (fixed, escapes overflow)
 * @cssprop --k3-chart-height - Plot height (default 260px)
 * @cssprop --k3-chart-spark-height - Sparkline height (default 40px)
 */
export class K3Chart extends K3Element {
  static override styles = [hostReset, focusRingStyles, chartStyles];

  /** `area` · `line` · `bar` · `donut` · `pie` · `sparkline` */
  @property({ reflect: true }) type: ChartType = 'area';
  /** Bar orientation: `vertical` (default) · `horizontal` */
  @property({ reflect: true }) layout: ChartLayout = 'vertical';
  /** Stack series. Off with multiple series → grouped bars. */
  @property({ type: Boolean, reflect: true }) stacked = false;
  /** Area fill fade into the surface. */
  @property({ converter: defaultOnConverter, attribute: 'gradient', reflect: true })
  gradient = true;
  /** Resting point markers on line / area. */
  @property({ type: Boolean, reflect: true, attribute: 'show-dots' }) showDots = false;
  /** Point marker style when dots are shown. */
  @property({ reflect: true }) marker: 'dot' | 'shape' = 'dot';
  /** Cartesian grid lines. */
  @property({ converter: defaultOnConverter, attribute: 'show-grid', reflect: true })
  showGrid = true;
  /** Category axis labels. */
  @property({ converter: defaultOnConverter, attribute: 'show-x-axis', reflect: true })
  showXAxis = true;
  /** Value axis labels. */
  @property({ converter: defaultOnConverter, attribute: 'show-y-axis', reflect: true })
  showYAxis = true;
  /** Pointer / keyboard tooltip. */
  @property({ converter: defaultOnConverter, attribute: 'show-tooltip', reflect: true })
  showTooltip = true;
  /** Numeric labels on bars. */
  @property({ type: Boolean, reflect: true, attribute: 'show-values' }) showValues = false;
  /** Sparkline pointer / keyboard inspection. */
  @property({ type: Boolean, reflect: true }) interactive = false;
  /** Donut center stays at the total instead of following the active slice. */
  @property({ type: Boolean, reflect: true, attribute: 'static-center' }) staticCenter = false;
  /** Legend can hide / isolate series. */
  @property({ converter: defaultOnConverter, attribute: 'legend-interactive', reflect: true })
  legendInteractive = true;
  /** Show the series legend. */
  @property({ converter: defaultOnConverter, attribute: 'show-legend', reflect: true })
  showLegend = true;
  /** `plain` · `outlined` · `filled` chrome. */
  @property({ reflect: true }) variant: ChartVariant = 'plain';
  /** Interpolation: `monotone` · `linear` · `step` */
  @property({ reflect: true }) curve: ChartCurve = 'monotone';
  /** Sparkline style. */
  @property({ reflect: true, attribute: 'sparkline-variant' })
  sparklineVariant: ChartSparklineVariant = 'area';
  /** Legend marker: `shape` · `dot` · `line` */
  @property({ reflect: true, attribute: 'legend-marker' })
  legendMarker: ChartLegendMarker = 'shape';
  /** Legend alignment. */
  @property({ reflect: true, attribute: 'legend-align' })
  legendAlign: ChartLegendAlign = 'start';
  /** Motion scheme. `none` skips transitions. */
  @property({ reflect: true }) motion: ChartMotion = 'expressive';
  /** Category field on each row. */
  @property() index = 'label';
  /** Plot height in px (0 = type default). */
  @property({ type: Number }) height = 0;
  /** Donut / pie diameter in px. */
  @property({ type: Number }) size = CHART_DONUT_SIZE;
  /** Donut ring thickness in px. */
  @property({ type: Number }) thickness = CHART_DONUT_THICKNESS;
  /** Angular gap between slices, in degrees. */
  @property({ type: Number, attribute: 'pad-angle' }) padAngle = CHART_PAD_ANGLE;
  /** Slice / bar corner radius in px. */
  @property({ type: Number, attribute: 'corner-radius' }) cornerRadius = CHART_CORNER_RADIUS;
  /** Outer bar cap radius in px. */
  @property({ type: Number }) radius = CHART_BAR_RADIUS;
  /** Gap between grouped bars in px. */
  @property({ type: Number, attribute: 'bar-gap' }) barGap = CHART_BAR_GAP;
  /** Sparkline stroke color (role or CSS). */
  @property() color = 'primary';
  /** Donut center label. */
  @property({ attribute: 'center-label' }) centerLabel = '';
  /** Donut center value override (otherwise sum / active slice). */
  @property({ attribute: 'center-value' }) centerValue = '';
  /** Accessible name for the plot and data table (mirrors `aria-label`). */
  @property({ attribute: 'aria-label' }) chartLabel = '';
  /** Dataset: rows, donut slices, or sparkline numbers. */
  @property({ converter: jsonConverter }) data: unknown = [];
  /** Series map `{ key: { label, color?, shape?, dashed? } }`. */
  @property({ converter: jsonConverter }) config: unknown = {};
  /** Explicit series order. */
  @property({ converter: jsonConverter }) series: unknown = [];
  /** Hidden series keys. */
  @property({ converter: jsonConverter, attribute: 'hidden-series' })
  hiddenSeries: unknown = [];
  /** Optional sparkline labels when `data` is numeric. */
  @property({ converter: jsonConverter }) labels: unknown = [];
  /** Formats numeric readouts. */
  @property({ attribute: false }) valueFormatter: ((value: number, key?: string) => string) | null =
    null;
  /** Formats category labels. */
  @property({ attribute: false }) labelFormatter: ((label: string) => string) | null = null;

  @state() private plotW = 320;
  @state() private plotH = CHART_DEFAULT_HEIGHT;
  @state() private scrub: ChartScrubState = { activeIndex: -1, focused: false };
  @state() private isolateKey = '';
  private tipX = 0;
  private tipY = 0;
  @state() private live = '';

  @query('.plot') private plotEl?: HTMLElement;

  private readonly uid = `k3c${++chartUid}`;
  private unobserve: (() => void) | null = null;
  private isolateTimer = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    this.unobserve = observeResize(this, (entry) => {
      this.applyMeasuredWidth(entry.contentRect.width);
    });
    this.measureWidth();
  }

  /** Reads the host width so the SVG viewBox tracks the layout. */
  private measureWidth(): void {
    const host = this.clientWidth || this.getBoundingClientRect().width;
    const plot = this.plotEl?.clientWidth ?? 0;
    this.applyMeasuredWidth(Math.max(host, plot));
  }

  /**
   * Applies a host width when the chart is actually laid out.
   * @param raw - Measured CSS pixels.
   */
  private applyMeasuredWidth(raw: number): void {
    const w = Math.round(raw);
    if (w >= chartMinPlotWidth(this.type) && w !== this.plotW) this.plotW = w;
  }

  override disconnectedCallback(): void {
    this.unobserve?.();
    this.unobserve = null;
    window.clearTimeout(this.isolateTimer);
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.measureWidth();
    this.type = normalizeChartType(this.type);
    this.layout = normalizeChartLayout(this.layout);
    const h = this.resolvedHeight();
    if (h !== this.plotH) this.plotH = h;
    if (changed.has('hiddenSeries') && changed.get('hiddenSeries') !== undefined) {
      this.emit('k3-hidden-series', { hidden: this.hiddenKeys() });
    }
  }

  protected override firstUpdated(): void {
    this.measureWidth();
  }

  protected override updated(): void {
    this.measureWidth();
    this.syncTooltipPosition();
    if (this.type === 'donut' || this.type === 'pie') {
      this.style.setProperty('--k3-chart-donut-size', `${this.size}px`);
    }
  }

  private resolvedHeight(): number {
    return chartResolvedHeight(this.type, this.height, this.size);
  }

  private parsedData(): unknown {
    return parsedChartAttr(this.data);
  }

  private rows() {
    return asChartData(this.parsedData());
  }

  private donutRows(): DonutDatum[] {
    return chartDonutRows(this.parsedData(), this.index);
  }

  private chartConfig(): ChartConfig {
    return asChartConfig(parsedChartAttr(this.config));
  }

  private hiddenKeys(): string[] {
    return stringListOf(this.hiddenSeries);
  }

  private seriesList(): string[] {
    return stringListOf(this.series);
  }

  private resolved(): ResolvedSeries[] {
    if (this.type === 'donut' || this.type === 'pie') {
      return resolveDonutSeries(this.donutRows(), this.chartConfig());
    }
    if (this.type === 'sparkline') {
      return sparklineSeries(this.color, i18n.t('chart.value', 'Value'));
    }
    const keys = seriesKeysOf(this.rows(), this.index, this.chartConfig(), this.seriesList());
    return resolveSeries(keys, this.chartConfig());
  }

  private visibleSeries(): ResolvedSeries[] {
    return visibleChartSeries(this.resolved(), this.hiddenKeys());
  }

  /** Original polar slice indexes that are still shown. */
  private polarVisibleIndexes(): number[] {
    return polarVisibleIndexes(this.resolved(), this.hiddenKeys());
  }

  private seriesDimmed(key: string): boolean {
    return chartSeriesDimmed(this.isolateKey, this.hiddenKeys(), key);
  }

  private points(): ChartPoint[] {
    const keys = this.resolved().map((s) => s.key);
    return toChartPoints(this.rows(), this.index, keys);
  }

  private count(): number {
    return chartCategoryCount(
      this.type,
      this.points().length,
      this.polarVisibleIndexes().length,
      sparklineValues(this.parsedData()).length,
    );
  }

  private formatValue(value: number, key?: string): string {
    if (this.valueFormatter) return this.valueFormatter(value, key);
    const locale = i18n.locale === 'fr' ? 'fr-FR' : 'en-US';
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  }

  /** Compact axis ticks (`28k`) — tooltips and tables keep the full locale number. */
  private formatAxis(value: number): string {
    if (this.valueFormatter) return this.valueFormatter(value);
    return formatTick(value);
  }

  private formatLabel(label: string): string {
    return this.labelFormatter ? this.labelFormatter(label) : label;
  }

  private rtl(): boolean {
    return isRtl(this);
  }

  private applyScrub(event: Parameters<typeof reduceChartScrub>[1]): void {
    const next = reduceChartScrub(this.scrub, event);
    this.scrub = next;
    if (next.activeIndex >= 0) {
      const detail = this.activeDetail();
      if (detail) {
        this.live = this.announce(detail);
        this.emit('k3-chart-active', detail);
      }
    } else {
      this.live = '';
    }
  }

  private activeDetail() {
    return chartActiveDetail(
      this.type,
      this.scrub.activeIndex,
      this.polarVisibleIndexes(),
      this.donutRows(),
      sparklineValues(this.parsedData()),
      this.sparkLabels(),
      this.points(),
      this.visibleSeries().map((s) => s.key),
    );
  }

  private sparkLabels(): string[] {
    return sparkLabelsOf(this.labels, this.parsedData(), this.index);
  }

  private announce(detail: { label: string; values: Record<string, number> }): string {
    return chartAnnounce(
      detail,
      this.resolved(),
      (label) => this.formatLabel(label),
      (value, key) => this.formatValue(value, key),
    );
  }

  private onPlotKey(e: KeyboardEvent): void {
    const action = chartKeyboardAction(e.key, this.count(), this.rtl());
    if (!action) return;
    if (action.kind === 'select') {
      const detail = this.activeDetail();
      if (detail) this.emit('k3-chart-select', detail);
    } else {
      this.applyScrub(action.event);
    }
    e.preventDefault();
    e.stopPropagation();
  }

  private onPlotPointer(e: PointerEvent): void {
    if (this.type === 'sparkline' && !this.interactive) return;
    const plot = this.plotEl;
    if (!plot) return;
    const rect = plot.getBoundingClientRect();
    this.tipX = e.clientX;
    this.tipY = e.clientY;
    if (this.type === 'donut' || this.type === 'pie') {
      const slices = this.polarSlices();
      const hit = hitPolarSlice(
        polarPointerDeg(e.clientX, e.clientY, rect),
        slices,
        this.resolved(),
        this.hiddenKeys(),
      );
      if (hit >= 0) {
        const vis = this.polarVisibleIndexes().indexOf(slices[hit]!.index);
        if (vis >= 0) this.applyScrub({ type: 'set', index: vis, count: this.count() });
      }
      return;
    }
    if (this.type === 'bar' && this.layout === 'horizontal') {
      const box = this.plotBox();
      const y = e.clientY - rect.top;
      const centers = bandCenters(this.count(), box.y, box.h, false);
      this.applyScrub({ type: 'set', index: nearestIndex(y, centers), count: this.count() });
      return;
    }
    const box = this.plotBox();
    const x = e.clientX - rect.left;
    const centers =
      this.type === 'sparkline'
        ? this.categoryCenters(this.count(), 0, Math.max(1, rect.width), this.rtl())
        : this.categoryCenters(this.count(), box.x, box.w, this.rtl());
    this.applyScrub({ type: 'set', index: nearestIndex(x, centers), count: this.count() });
  }

  private onPlotClick(): void {
    const detail = this.activeDetail();
    if (detail) this.emit('k3-chart-select', detail);
  }

  private onPlotLeave(): void {
    if (!this.scrub.focused) this.applyScrub({ type: 'clear' });
  }

  private toggleSeries(key: string): void {
    if (!this.legendInteractive) return;
    const all = this.resolved().map((s) => s.key);
    this.hiddenSeries = toggleHiddenSeries(this.hiddenKeys(), key, all);
    this.isolateKey = '';
  }

  private isolate(key: string | ''): void {
    if (!this.legendInteractive) return;
    this.isolateKey = key;
  }

  private plotBox(): PlotBox {
    return chartPlotBox(
      this.type,
      this.layout,
      this.plotW,
      this.plotH,
      this.showXAxis,
      this.showYAxis,
    );
  }

  /**
   * Band centers for bars; edge-to-edge point scale for line, area and sparkline.
   */
  private categoryCenters(count: number, start: number, size: number, rtl: boolean): number[] {
    return chartCategoryCenters(
      this.type,
      this.sparklineVariant,
      count,
      start,
      size,
      rtl,
    );
  }

  /** Keep the first / last category labels inside the plot. */
  private xLabelAnchor(
    index: number,
    count: number,
    rtl: boolean,
  ): 'start' | 'middle' | 'end' {
    return chartXLabelAnchor(index, count, rtl, this.type);
  }

  /** Slice angles from every category so hide / hover never refill the circle. */
  private polarSlices() {
    const values = this.donutRows().map((r) => r.value);
    return arcSlices(values, this.padAngle);
  }

  private shapeMarker(shape: ResolvedSeries['shape'], color: string, size: number): TemplateResult {
    return svg`<svg class="marker" viewBox="0 0 1 1" width=${size} height=${size} aria-hidden="true">
      <path d=${MATERIAL_SHAPE_SVG[shape]} fill=${color}></path>
    </svg>`;
  }

  private renderLegend(): TemplateResult | typeof nothing {
    if (!this.showLegend || this.type === 'sparkline') return nothing;
    const hidden = new Set(this.hiddenKeys());
    const items = this.resolved();
    if (items.length < 2 && this.type !== 'donut' && this.type !== 'pie') return nothing;
    return html`<ul
      class="legend"
      part="legend"
      data-align=${this.legendAlign}
      aria-label=${i18n.t('chart.legend', 'Series')}
    >
      ${items.map((s) => {
        const off = hidden.has(s.key);
        return html`<li>
          <button
            type="button"
            class="k3-focus-ring"
            aria-pressed=${off ? 'false' : 'true'}
            ?data-isolate=${this.isolateKey === s.key}
            @click=${() => this.toggleSeries(s.key)}
            @pointerenter=${() => this.isolate(s.key)}
            @pointerleave=${() => this.isolate('')}
            @focus=${() => this.isolate(s.key)}
            @blur=${() => this.isolate('')}
          >
            ${this.legendMarker === 'line'
              ? html`<span class="marker-line" style=${styleMap({ background: s.color })}></span>`
              : this.legendMarker === 'dot'
                ? html`<span class="marker-dot" style=${styleMap({ background: s.color })}></span>`
                : this.shapeMarker(s.shape, s.color, 12)}
            <span>${s.label}</span>
          </button>
        </li>`;
      })}
    </ul>`;
  }

  private renderCartesian(): TemplateResult {
    const box = this.plotBox();
    const series = this.visibleSeries();
    const keys = series.map((s) => s.key);
    const points = this.points();
    const stacked = this.stacked && (this.type === 'area' || this.type === 'bar');
    const domain = chartDomain(points, keys, stacked);
    const ticks = niceTicks(domain.min, domain.max, CHART_Y_TICKS);
    const yDomain: [number, number] = [ticks[0] ?? domain.min, ticks[ticks.length - 1] ?? domain.max];
    const rtl = this.rtl();
    const horizontal = this.type === 'bar' && this.layout === 'horizontal';
    const yScale = scaleLinear(yDomain, [box.y + box.h, box.y]);
    const xScale = scaleLinear(yDomain, rtl ? [box.x + box.w, box.x] : [box.x, box.x + box.w]);
    const centers = horizontal
      ? bandCenters(points.length, box.y, box.h, false)
      : this.categoryCenters(points.length, box.x, box.w, rtl);
    const active = this.scrub.activeIndex;
    const grid = this.showGrid
      ? ticks.map((t) =>
          horizontal
            ? svg`<line class="grid" x1=${xScale(t)} x2=${xScale(t)} y1=${box.y} y2=${box.y + box.h}></line>`
            : svg`<line class="grid" x1=${box.x} x2=${box.x + box.w} y1=${yScale(t)} y2=${yScale(t)}></line>`,
        )
      : nothing;

    const yLabels =
      this.showYAxis && !horizontal
        ? ticks.map(
            (t) =>
              svg`<text class="axis" x=${box.x - 6} y=${yScale(t) + 3} text-anchor="end">${this.formatAxis(t)}</text>`,
          )
        : nothing;
    const xLabels = this.showXAxis
      ? points.map((p, i) =>
          horizontal
            ? svg`<text class="axis" x=${box.x - 8} y=${centers[i]! + 3} text-anchor="end">${this.formatLabel(p.label)}</text>`
            : svg`<text class="axis" x=${centers[i]!} y=${box.y + box.h + 16} text-anchor=${this.xLabelAnchor(i, points.length, rtl)}>${this.formatLabel(p.label)}</text>`,
        )
      : nothing;
    const xTicksH =
      horizontal && this.showYAxis
        ? ticks.map(
            (t) =>
              svg`<text class="axis" x=${xScale(t)} y=${box.y + box.h + 16} text-anchor="middle">${this.formatAxis(t)}</text>`,
          )
        : nothing;

    let body: TemplateResult | TemplateResult[] | typeof nothing = nothing;
    if (this.type === 'bar') {
      const values = points.map((p) => keys.map((k) => p.values[k] ?? 0));
      const rects = barRects({
        plot: box,
        categories: points.length,
        seriesCount: series.length,
        values,
        domain: yDomain,
        layout: this.layout,
        stacked,
        rtl,
        barGap: this.barGap,
        radius: this.radius,
      });
      body = rects.map((r) => {
        const s = series[r.seriesIndex]!;
        const dim = active >= 0 && r.categoryIndex !== active;
        const outer = !stacked || r.seriesIndex === series.length - 1;
        const labelValue = stacked
          ? (values[r.categoryIndex] ?? []).reduce((sum, n) => sum + n, 0)
          : r.value;
        const showLabel = this.showValues && outer && r.h > 10 && r.w > 10;
        const labelX = horizontal ? r.x + r.w + 8 : r.x + r.w / 2;
        const labelY = horizontal ? r.y + r.h / 2 + 3 : r.y - 4;
        return svg`<path
          d=${roundedRectPath(r.x, r.y, r.w, r.h, r.r)}
          fill=${s.color}
          class=${classMap({ dim })}
        ></path>
        ${
          showLabel
            ? svg`<text class="axis" x=${labelX} y=${labelY} text-anchor=${horizontal ? 'start' : 'middle'}>${this.formatValue(labelValue, s.key)}</text>`
            : nothing
        }`;
      });
    } else {
      body = series.map((s, si) => {
        const pts: Point2[] = points.map((p, i) => {
          const v = stacked ? stackedRange(p, keys, s.key).y1 : (p.values[s.key] ?? 0);
          return { x: centers[i]!, y: yScale(v) };
        });
        const basePts: Point2[] | number = stacked
          ? points.map((p, i) => ({
              x: centers[i]!,
              y: yScale(stackedRange(p, keys, s.key).y0),
            }))
          : yScale(Math.max(yDomain[0], 0));
        const dim = this.seriesDimmed(s.key);
        return svg`<g class=${classMap({ dim })}>
          ${
            this.type === 'area'
              ? svg`<path d=${areaPath(pts, basePts, this.curve)} fill=${
                  this.gradient ? `url(#${this.uid}-g${si})` : s.color
                } opacity=${this.gradient ? 1 : 0.28}></path>`
              : nothing
          }
          <path
            class="series-line"
            d=${linePath(pts, this.curve)}
            stroke=${s.color}
            ?data-dashed=${s.dashed}
          ></path>
          ${
            this.showDots || active >= 0
              ? pts.map((pt, i) => this.renderPointMarker(s, pt, i === active))
              : nothing
          }
        </g>`;
      });
    }

    const cursor =
      active >= 0 && points[active]
        ? horizontal
          ? svg`<line class="cursor" x1=${box.x} x2=${box.x + box.w} y1=${centers[active]!} y2=${centers[active]!}></line>`
          : svg`<line class="cursor" x1=${centers[active]!} x2=${centers[active]!} y1=${box.y} y2=${box.y + box.h}></line>`
        : nothing;

    return svg`<svg viewBox="0 0 ${this.plotW} ${this.plotH}" role="presentation">
      <defs>
        ${series.map(
          (s, i) => svg`<linearGradient id="${this.uid}-g${i}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color=${s.color} stop-opacity="0.42"></stop>
            <stop offset="100%" stop-color=${s.color} stop-opacity="0.04"></stop>
          </linearGradient>`,
        )}
      </defs>
      ${grid}${yLabels}${xLabels}${xTicksH}${body}${cursor}
    </svg>`;
  }

  private renderPointMarker(s: ResolvedSeries, pt: Point2, active: boolean): TemplateResult {
    const halo = CHART_MARKER_SIZE / 2 + CHART_HOVER_PAD;
    return svg`<g>
      ${
        active
          ? svg`<circle class="halo-pad" cx=${pt.x} cy=${pt.y} r=${halo}></circle>`
          : nothing
      }
      ${
        this.marker === 'shape'
          ? svg`<g transform="translate(${pt.x - CHART_MARKER_SIZE / 2} ${pt.y - CHART_MARKER_SIZE / 2}) scale(${CHART_MARKER_SIZE})">
              <path d=${MATERIAL_SHAPE_SVG[s.shape]} fill=${s.color}></path>
            </g>`
          : svg`<circle cx=${pt.x} cy=${pt.y} r=${active ? 5 : 3.5} fill=${s.color}></circle>`
      }
    </g>`;
  }

  private renderPolar(): TemplateResult {
    const size = this.size;
    const cx = size / 2;
    const cy = size / 2;
    const outer = size / 2 - 12;
    const inner = this.type === 'pie' ? 0 : Math.max(8, outer - this.thickness);
    const series = this.resolved();
    const hidden = new Set(this.hiddenKeys());
    const slices = this.polarSlices();
    const vis = this.polarVisibleIndexes();
    const activeOrig = this.scrub.activeIndex >= 0 ? vis[this.scrub.activeIndex] ?? -1 : -1;
    const innerCorner = this.type === 'pie' ? CHART_PIE_INNER_CORNER : this.cornerRadius;
    return svg`<svg viewBox="0 0 ${size} ${size}" width=${size} height=${size} role="presentation">
      ${slices.map((slice) => {
        const s = series[slice.index];
        if (!s || hidden.has(s.key)) return nothing;
        const hovered = activeOrig === slice.index || this.isolateKey === s.key;
        const dim =
          this.seriesDimmed(s.key) || (activeOrig >= 0 && activeOrig !== slice.index && this.isolateKey !== s.key);
        const explode = this.type === 'donut' && hovered ? CHART_SLICE_EXPLODE : 0;
        const rad = (slice.mid * Math.PI) / 180;
        const dx = Math.cos(rad) * explode;
        const dy = Math.sin(rad) * explode;
        return svg`<g transform="translate(${dx} ${dy})">
          <path
            class=${classMap({ 'donut-seg': true, dim })}
            d=${polarSlicePath(
              cx,
              cy,
              outer,
              inner,
              slice.start,
              slice.end,
              this.cornerRadius,
              innerCorner,
              CHART_SLICE_GAP,
            )}
            fill=${s.color}
          ></path>
        </g>`;
      })}
    </svg>`;
  }

  private renderSparkline(): TemplateResult {
    const values = sparklineValues(this.parsedData());
    const w = this.plotW;
    const h = this.plotH;
    const color = resolveChartColor(this.color, 0);
    const min = Math.min(0, ...values);
    const max = Math.max(...values, min + 1);
    const y = scaleLinear([min, max], [h - 2, 2]);
    const centers = this.categoryCenters(values.length, 0, w, this.rtl());
    const pts = values.map((v, i) => ({ x: centers[i]!, y: y(v) }));
    const active = this.scrub.activeIndex;
    if (this.sparklineVariant === 'bar') {
      const rects = barRects({
        plot: { x: 2, y: 2, w: w - 4, h: h - 4 },
        categories: values.length,
        seriesCount: 1,
        values: values.map((v) => [v]),
        domain: [min, max],
        layout: 'vertical',
        stacked: false,
        rtl: this.rtl(),
        radius: 3,
        barGap: 2,
      });
      return svg`<svg viewBox="0 0 ${w} ${h}" role="presentation">
        ${rects.map(
          (r) => svg`<path d=${roundedRectPath(r.x, r.y, r.w, r.h, r.r)} fill=${color} class=${classMap({ dim: active >= 0 && r.categoryIndex !== active })}></path>`,
        )}
      </svg>`;
    }
    return svg`<svg viewBox="0 0 ${w} ${h}" role="presentation">
      ${
        this.sparklineVariant === 'area'
          ? svg`<path d=${areaPath(pts, h - 1, this.curve)} fill=${color} opacity="0.28"></path>`
          : nothing
      }
      <path class="series-line" d=${linePath(pts, this.curve)} stroke=${color}></path>
      ${
        active >= 0 && pts[active]
          ? svg`<circle cx=${pts[active]!.x} cy=${pts[active]!.y} r="3.5" fill=${color}></circle>`
          : nothing
      }
    </svg>`;
  }

  private centerReadout(): { value: string; label: string } | null {
    if (this.type !== 'donut') return null;
    const rows = this.donutRows();
    const total = rows.reduce((s, r) => s + r.value, 0);
    const hit = donutCenterSlice(
      this.staticCenter,
      this.scrub.activeIndex,
      this.polarVisibleIndexes(),
      rows,
    );
    if (hit) {
      const series = this.resolved()[hit.orig];
      return {
        value: this.centerValue || this.formatValue(hit.slice.value, series?.key),
        label: hit.slice.name,
      };
    }
    return {
      value: this.centerValue || this.formatValue(total),
      label: this.centerLabel || i18n.t('chart.total', 'Total'),
    };
  }

  private renderTable(): TemplateResult {
    if (this.type === 'donut' || this.type === 'pie') {
      const rows = this.donutRows();
      const total = rows.reduce((s, r) => s + r.value, 0) || 1;
      return html`<table class="sr-only">
        <caption>${this.chartLabel || i18n.t('chart.table', 'Chart data')}</caption>
        <thead>
          <tr>
            <th>${i18n.t('chart.segment', 'Segment')}</th>
            <th>${i18n.t('chart.value', 'Value')}</th>
            <th>${i18n.t('chart.share', 'Share')}</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(
            (r) => html`<tr>
              <td>${r.name}</td>
              <td>${this.formatValue(r.value)}</td>
              <td>${((r.value / total) * 100).toFixed(1)}%</td>
            </tr>`,
          )}
        </tbody>
      </table>`;
    }
    if (this.type === 'sparkline') {
      const values = sparklineValues(this.parsedData());
      const labels = this.sparkLabels();
      return html`<table class="sr-only">
        <caption>${this.chartLabel || i18n.t('chart.table', 'Chart data')}</caption>
        <tbody>
          ${values.map(
            (v, i) => html`<tr>
              <th>${labels[i]}</th>
              <td>${this.formatValue(v)}</td>
            </tr>`,
          )}
        </tbody>
      </table>`;
    }
    const series = this.resolved();
    const points = this.points();
    return html`<table class="sr-only">
      <caption>${this.chartLabel || i18n.t('chart.table', 'Chart data')}</caption>
      <thead>
        <tr>
          <th>${this.index}</th>
          ${series.map((s) => html`<th>${s.label}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${points.map(
          (p) => html`<tr>
            <th>${p.label}</th>
            ${series.map((s) => html`<td>${this.formatValue(p.values[s.key] ?? 0, s.key)}</td>`)}
          </tr>`,
        )}
      </tbody>
    </table>`;
  }

  private renderTooltip(): TemplateResult {
    const detail = this.activeDetail();
    const show =
      this.showTooltip &&
      detail &&
      (this.type !== 'sparkline' || this.interactive) &&
      (this.scrub.focused || this.tipX > 0);
    const offset = chartTooltipOffset(
      this.tipX,
      this.tipY,
      typeof window !== 'undefined' ? window.innerWidth : 800,
    );
    const style = {
      left: `${offset.left}px`,
      top: `${offset.top}px`,
    };
    return html`<div
      class="tooltip"
      part="tooltip"
      ?hidden=${!show}
      style=${styleMap(style)}
    >
      ${
        detail
          ? html`<p class="tooltip-title">${this.formatLabel(detail.label)}</p>
              ${Object.entries(detail.values).map(([key, value]) => {
                const s = this.resolved().find((x) => x.key === key);
                return html`<div class="tooltip-row">
                  <span>${s?.label ?? key}</span>
                  <span>${this.formatValue(value, key)}</span>
                </div>`;
              })}`
          : nothing
      }
    </div>`;
  }

  private syncTooltipPosition(): void {
    if (this.scrub.activeIndex < 0 || !this.plotEl) return;
    if (this.scrub.focused || this.tipX === 0) {
      const rect = this.plotEl.getBoundingClientRect();
      this.tipX = rect.left + rect.width / 2;
      this.tipY = rect.top + 8;
    }
  }

  override render(): TemplateResult {
    const name =
      this.forwardedAria('aria-label') ||
      this.chartLabel ||
      i18n.t('chart.aria', 'Chart');
    const polar = this.type === 'donut' || this.type === 'pie';
    const center = this.centerReadout();
    return html`
      <div class="frame" part="frame">
        ${
          this.type === 'sparkline'
            ? nothing
            : html`<div class="head">
                <div class="titles">
                  <div class="title"><slot name="title"></slot></div>
                  <div class="desc"><slot name="description"></slot></div>
                </div>
                ${this.renderLegend()}
              </div>`
        }
        <div
          class="plot k3-focus-ring"
          part="plot"
          tabindex="0"
          role="img"
          aria-label=${name}
          style=${styleMap({
            height: `${this.plotH}px`,
            minHeight: `${this.plotH}px`,
          })}
          @keydown=${this.onPlotKey}
          @pointermove=${this.onPlotPointer}
          @pointerleave=${this.onPlotLeave}
          @click=${this.onPlotClick}
          @focus=${() => {
            this.scrub = { ...this.scrub, focused: true };
            if (this.scrub.activeIndex < 0) this.applyScrub({ type: 'set', index: 0, count: this.count() });
          }}
          @blur=${() => {
            this.scrub = { ...this.scrub, focused: false };
            this.applyScrub({ type: 'clear' });
          }}
        >
          ${polar ? this.renderPolar() : this.type === 'sparkline' ? this.renderSparkline() : this.renderCartesian()}
          ${
            center
              ? html`<div class="center">
                  <div class="center-value">${center.value}</div>
                  <div class="center-label">${center.label}</div>
                </div>`
              : nothing
          }
        </div>
        ${this.renderTable()}
        <div class="status" aria-live="polite" aria-atomic="true">${this.live}</div>
        ${this.renderTooltip()}
      </div>
    `;
  }
}

export default K3Chart;

if (!customElements.get('k3-chart')) {
  customElements.define('k3-chart', K3Chart);
}
