/**
 * Chart state — series resolution, stacking, legend toggles, keyboard scrub.
 */

import {
  MATERIAL_SHAPE_NAMES,
  type MaterialShapeName,
} from '../../shapes/material-shapes-svg.js';
import {
  CHART_COLOR_ROLES,
  CHART_DEFAULT_COLORS,
  CHART_DEFAULT_HEIGHT,
  CHART_DEFAULT_SHAPES,
  CHART_SPARKLINE_HEIGHT,
  type ChartColorRole,
} from './chart.specs.js';

export type ChartType = 'area' | 'line' | 'bar' | 'donut' | 'pie' | 'sparkline';
export type ChartLayout = 'vertical' | 'horizontal';
export type ChartCurve = 'monotone' | 'linear' | 'step';
export type ChartVariant = 'plain' | 'outlined' | 'filled';
export type ChartSparklineVariant = 'area' | 'line' | 'bar';
export type ChartLegendMarker = 'shape' | 'dot' | 'line';
export type ChartLegendAlign = 'start' | 'center' | 'end';
export type ChartMotion = 'expressive' | 'standard' | 'fluid' | 'none';

export interface ChartSeriesConfig {
  readonly label: string;
  readonly color?: ChartColorRole | (string & {});
  readonly shape?: MaterialShapeName | (string & {});
  readonly dashed?: boolean;
}

export type ChartConfig = Record<string, ChartSeriesConfig>;
export type ChartDatum = Record<string, string | number | null | undefined>;

export interface DonutDatum {
  readonly name: string;
  readonly value: number;
  readonly key?: string;
  readonly color?: string;
  readonly shape?: string;
}

export interface ResolvedSeries {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly shape: MaterialShapeName;
  readonly dashed: boolean;
}

export interface ChartPoint {
  readonly index: number;
  readonly label: string;
  readonly values: Readonly<Record<string, number>>;
}

export interface ChartScrubState {
  readonly activeIndex: number;
  readonly focused: boolean;
}

export type ChartScrubEvent =
  | { readonly type: 'move'; readonly delta: number; readonly count: number }
  | { readonly type: 'edge'; readonly to: 'start' | 'end'; readonly count: number }
  | { readonly type: 'set'; readonly index: number; readonly count: number }
  | { readonly type: 'clear' }
  | { readonly type: 'focus'; readonly focused: boolean };

const ROLE_SET = new Set<string>(CHART_COLOR_ROLES);
const SHAPE_SET = new Set<string>(MATERIAL_SHAPE_NAMES);

/**
 * Resolves a config color to a CSS color / custom property.
 * @param color - Role name or CSS color.
 * @param fallbackIndex - Cycle index when color is omitted.
 */
export function resolveChartColor(color: string | undefined, fallbackIndex: number): string {
  if (!color) return CHART_DEFAULT_COLORS[fallbackIndex % CHART_DEFAULT_COLORS.length]!;
  if (ROLE_SET.has(color)) return `var(--k3-sys-color-${color})`;
  return color;
}

/**
 * Maps a shape token (PascalCase or kebab-case) to a Material shape name.
 * @param shape - Incoming shape id.
 * @param fallbackIndex - Cycle index when shape is omitted or unknown.
 */
export function resolveChartShape(
  shape: string | undefined,
  fallbackIndex: number,
): MaterialShapeName {
  if (shape) {
    if (SHAPE_SET.has(shape)) return shape as MaterialShapeName;
    const pascal = shape
      .split(/[-_\s]+/)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join('');
    if (SHAPE_SET.has(pascal)) return pascal as MaterialShapeName;
  }
  return CHART_DEFAULT_SHAPES[fallbackIndex % CHART_DEFAULT_SHAPES.length]!;
}

/**
 * Collects series keys from config, explicit list, or datum fields.
 * @param data - Row dataset.
 * @param indexKey - Category field to exclude.
 * @param config - Series map.
 * @param series - Optional explicit order.
 */
export function seriesKeysOf(
  data: readonly ChartDatum[],
  indexKey: string,
  config: ChartConfig,
  series?: readonly string[],
): string[] {
  if (series?.length) return [...series];
  const fromConfig = Object.keys(config);
  if (fromConfig.length) return fromConfig;
  const keys = new Set<string>();
  for (const row of data) {
    for (const key of Object.keys(row)) {
      if (key !== indexKey) keys.add(key);
    }
  }
  return [...keys];
}

/**
 * Builds resolved series (label, color, shape) for visible keys.
 * @param keys - Series keys.
 * @param config - Series map.
 */
export function resolveSeries(keys: readonly string[], config: ChartConfig): ResolvedSeries[] {
  return keys.map((key, i) => {
    const cfg = config[key];
    return {
      key,
      label: cfg?.label ?? key,
      color: resolveChartColor(cfg?.color, i),
      shape: resolveChartShape(cfg?.shape, i),
      dashed: Boolean(cfg?.dashed),
    };
  });
}

/**
 * Reads a numeric cell; non-finite values become 0.
 * @param value - Raw cell.
 */
export function numericCell(value: string | number | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

/**
 * Normalizes cartesian rows into labeled points.
 * @param data - Dataset.
 * @param indexKey - Category field.
 * @param keys - Series keys.
 */
export function toChartPoints(
  data: readonly ChartDatum[],
  indexKey: string,
  keys: readonly string[],
): ChartPoint[] {
  return data.map((row, index) => {
    const values: Record<string, number> = {};
    for (const key of keys) values[key] = numericCell(row[key]);
    const raw = row[indexKey];
    return { index, label: raw == null ? String(index + 1) : String(raw), values };
  });
}

/**
 * Sparkline numbers from a numeric array or a single-series dataset.
 * @param data - Numbers or rows.
 */
export function sparklineValues(data: unknown): number[] {
  if (!Array.isArray(data)) return [];
  return data.map((item) => {
    if (typeof item === 'number' || typeof item === 'string') return numericCell(item);
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      for (const value of Object.values(item as ChartDatum)) {
        if (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) {
          const n = numericCell(value);
          if (typeof value === 'number' || Number.isFinite(Number(value))) return n;
        }
      }
    }
    return 0;
  });
}

/**
 * Sparkline category labels when data is a row dataset.
 * @param data - Numbers or rows.
 * @param indexKey - Category field.
 */
export function sparklineLabels(data: unknown, indexKey: string): string[] {
  if (!Array.isArray(data)) return [];
  return data.map((item, i) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const raw = (item as ChartDatum)[indexKey];
      if (raw != null && raw !== '') return String(raw);
    }
    return String(i + 1);
  });
}

/**
 * Domain covering unstacked series (min/max of visible values).
 * @param points - Plot points.
 * @param keys - Visible series.
 * @param stacked - When true, domain uses stacked totals.
 */
export function chartDomain(
  points: readonly ChartPoint[],
  keys: readonly string[],
  stacked: boolean,
): { min: number; max: number } {
  let min = 0;
  let max = 0;
  for (const point of points) {
    if (stacked) {
      let sum = 0;
      for (const key of keys) sum += Math.max(0, point.values[key] ?? 0);
      max = Math.max(max, sum);
    } else {
      for (const key of keys) {
        const v = point.values[key] ?? 0;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
  }
  if (min === max) max = min + 1;
  return { min: Math.min(0, min), max };
}

/**
 * Stacked baseline/top for one series at a category.
 * @param point - Category point.
 * @param keys - Series order.
 * @param key - Target series.
 */
export function stackedRange(
  point: ChartPoint,
  keys: readonly string[],
  key: string,
): { y0: number; y1: number } {
  let y0 = 0;
  for (const k of keys) {
    const v = Math.max(0, point.values[k] ?? 0);
    if (k === key) return { y0, y1: y0 + v };
    y0 += v;
  }
  return { y0: 0, y1: 0 };
}

/**
 * Toggles a series key in the hidden list. Keeps at least one series visible.
 * @param hidden - Current hidden keys.
 * @param key - Series to toggle.
 * @param allKeys - Full series list.
 */
export function toggleHiddenSeries(
  hidden: readonly string[],
  key: string,
  allKeys: readonly string[],
): string[] {
  const set = new Set(hidden);
  if (set.has(key)) set.delete(key);
  else {
    const visible = allKeys.filter((k) => !set.has(k));
    if (visible.length <= 1 && visible[0] === key) return [...hidden];
    set.add(key);
  }
  return allKeys.filter((k) => set.has(k));
}

/**
 * Pure keyboard / pointer scrub transitions.
 * @param state - Current scrub.
 * @param event - Scrub event.
 */
export function reduceChartScrub(state: ChartScrubState, event: ChartScrubEvent): ChartScrubState {
  switch (event.type) {
    case 'clear':
      return { ...state, activeIndex: -1 };
    case 'focus':
      return { ...state, focused: event.focused };
    case 'set': {
      if (event.count <= 0) return { ...state, activeIndex: -1 };
      const index = Math.max(0, Math.min(event.count - 1, event.index));
      return { ...state, activeIndex: index };
    }
    case 'edge': {
      if (event.count <= 0) return { ...state, activeIndex: -1 };
      return { ...state, activeIndex: event.to === 'start' ? 0 : event.count - 1 };
    }
    case 'move': {
      if (event.count <= 0) return { ...state, activeIndex: -1 };
      const start = state.activeIndex < 0 ? (event.delta >= 0 ? -1 : event.count) : state.activeIndex;
      const next = Math.max(0, Math.min(event.count - 1, start + event.delta));
      return { ...state, activeIndex: next };
    }
    default: {
      const _never: never = event;
      return _never;
    }
  }
}

/**
 * Parses a JSON attribute into an unknown value.
 * @param raw - Attribute string or already-parsed value.
 */
export function parseJsonAttr(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  const text = raw.trim();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Narrows unknown JSON to chart rows.
 * @param raw - Parsed value.
 */
export function asChartData(raw: unknown): ChartDatum[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((row): row is ChartDatum => row !== null && typeof row === 'object' && !Array.isArray(row));
}

/**
 * Narrows unknown JSON to donut slices.
 * @param raw - Parsed value.
 */
export function asDonutData(raw: unknown): DonutDatum[] {
  if (!Array.isArray(raw)) return [];
  const out: DonutDatum[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const name = typeof rec.name === 'string' ? rec.name : typeof rec.label === 'string' ? rec.label : '';
    const value = numericCell(rec.value as string | number | null | undefined);
    if (!name) continue;
    out.push({
      name,
      value,
      key: typeof rec.key === 'string' ? rec.key : undefined,
      color: typeof rec.color === 'string' ? rec.color : undefined,
      shape: typeof rec.shape === 'string' ? rec.shape : undefined,
    });
  }
  return out;
}

/**
 * Narrows unknown JSON to a series config map.
 * @param raw - Parsed value.
 */
export function asChartConfig(raw: unknown): ChartConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: ChartConfig = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      out[key] = { label: key };
      continue;
    }
    const rec = value as Record<string, unknown>;
    out[key] = {
      label: typeof rec.label === 'string' ? rec.label : key,
      color: typeof rec.color === 'string' ? rec.color : undefined,
      shape: typeof rec.shape === 'string' ? rec.shape : undefined,
      dashed: Boolean(rec.dashed),
    };
  }
  return out;
}

/** True when `v` is a supported chart type. */
export function isChartType(v: string): v is ChartType {
  return (
    v === 'area' ||
    v === 'line' ||
    v === 'bar' ||
    v === 'donut' ||
    v === 'pie' ||
    v === 'sparkline'
  );
}

/**
 * Falls back to `area` when the type attribute is unknown.
 * @param v - Raw type.
 */
export function normalizeChartType(v: string): ChartType {
  return isChartType(v) ? v : 'area';
}

/**
 * Falls back to `vertical` unless the layout is `horizontal`.
 * @param v - Raw layout.
 */
export function normalizeChartLayout(v: string): ChartLayout {
  return v === 'horizontal' ? 'horizontal' : 'vertical';
}

/**
 * Plot height: explicit `height`, else the type default.
 * @param type - Chart type.
 * @param height - Host height in px (`0` = default).
 * @param size - Donut / pie diameter.
 */
export function chartResolvedHeight(type: ChartType, height: number, size: number): number {
  if (height > 0) return height;
  if (type === 'sparkline') return CHART_SPARKLINE_HEIGHT;
  if (type === 'donut' || type === 'pie') return size;
  return CHART_DEFAULT_HEIGHT;
}

/**
 * Minimum host width before a measure is applied.
 * @param type - Chart type.
 */
export function chartMinPlotWidth(type: ChartType): number {
  return type === 'sparkline' ? 24 : 80;
}

/**
 * Parses a JSON attribute when the property is still a string.
 * @param value - Property value.
 */
export function parsedChartAttr(value: unknown): unknown {
  return typeof value === 'string' ? parseJsonAttr(value) : value;
}

/**
 * String list from a JSON array property.
 * @param raw - Property value.
 */
export function stringListOf(raw: unknown): string[] {
  const parsed = parsedChartAttr(raw);
  return Array.isArray(parsed) ? parsed.map(String) : [];
}

/**
 * Donut / pie slices from slice rows, or cartesian rows as a fallback.
 * @param parsed - Dataset.
 * @param indexKey - Category field for the cartesian fallback.
 */
export function chartDonutRows(parsed: unknown, indexKey: string): DonutDatum[] {
  const slices = asDonutData(parsed);
  if (slices.length) return slices;
  return asChartData(parsed).map((row, i) => ({
    name: String(row.name ?? row.label ?? row[indexKey] ?? i + 1),
    value: Number(row.value ?? 0) || 0,
    key: typeof row.key === 'string' ? row.key : undefined,
    color: typeof row.color === 'string' ? row.color : undefined,
    shape: typeof row.shape === 'string' ? row.shape : undefined,
  }));
}

/**
 * Resolves polar series from slices and the optional config map.
 * @param rows - Donut slices.
 * @param config - Series map.
 */
export function resolveDonutSeries(
  rows: readonly DonutDatum[],
  config: ChartConfig,
): ResolvedSeries[] {
  return rows.map((slice, i) => {
    const key = slice.key ?? slice.name;
    const entry = config[key];
    return {
      key,
      label: entry?.label ?? slice.name,
      color: resolveChartColor(slice.color ?? entry?.color, i),
      shape: resolveChartShape(slice.shape ?? entry?.shape, i),
      dashed: Boolean(entry?.dashed),
    };
  });
}

/**
 * Single sparkline series.
 * @param color - Role or CSS color.
 * @param label - Accessible series label.
 */
export function sparklineSeries(color: string, label: string): ResolvedSeries[] {
  return [
    {
      key: 'value',
      label,
      color: resolveChartColor(color, 0),
      shape: 'Circle',
      dashed: false,
    },
  ];
}

/**
 * Visible series; if every key is hidden, keeps the first series.
 * @param all - Resolved series.
 * @param hidden - Hidden keys.
 */
export function visibleChartSeries(
  all: readonly ResolvedSeries[],
  hidden: readonly string[],
): ResolvedSeries[] {
  const set = new Set(hidden);
  const visible = all.filter((s) => !set.has(s.key));
  return visible.length ? visible : all.slice(0, 1);
}

/**
 * Original polar indexes that are still shown.
 * @param series - Resolved polar series.
 * @param hidden - Hidden keys.
 */
export function polarVisibleIndexes(
  series: readonly ResolvedSeries[],
  hidden: readonly string[],
): number[] {
  const set = new Set(hidden);
  return series.map((s, i) => (set.has(s.key) ? -1 : i)).filter((i) => i >= 0);
}

/**
 * True when legend isolate should dim this series.
 * @param isolateKey - Isolated series, or empty.
 * @param hidden - Hidden keys.
 * @param key - Series to test.
 */
export function chartSeriesDimmed(
  isolateKey: string,
  hidden: readonly string[],
  key: string,
): boolean {
  if (!isolateKey) return false;
  if (hidden.includes(isolateKey)) return false;
  return isolateKey !== key;
}

/**
 * Category count for keyboard / pointer scrubbing.
 * @param type - Chart type.
 * @param cartesianCount - Cartesian point count.
 * @param polarVisibleCount - Visible polar slices.
 * @param sparkCount - Sparkline values.
 */
export function chartCategoryCount(
  type: ChartType,
  cartesianCount: number,
  polarVisibleCount: number,
  sparkCount: number,
): number {
  if (type === 'donut' || type === 'pie') return polarVisibleCount;
  if (type === 'sparkline') return sparkCount;
  return cartesianCount;
}

/**
 * Sparkline labels from the `labels` property, else the dataset.
 * @param labels - Optional labels property.
 * @param data - Sparkline dataset.
 * @param indexKey - Category field.
 */
export function sparkLabelsOf(labels: unknown, data: unknown, indexKey: string): string[] {
  const raw = parsedChartAttr(labels);
  if (Array.isArray(raw) && raw.length) return raw.map(String);
  return sparklineLabels(data, indexKey);
}

/** Active readout while scrubbing. */
export interface ChartActiveDetail {
  readonly index: number;
  readonly label: string;
  readonly values: Readonly<Record<string, number>>;
}

/**
 * Builds the active point / slice readout.
 * @param type - Chart type.
 * @param activeIndex - Scrub index, or -1.
 * @param polarVisible - Visible original polar indexes.
 * @param donutRows - Polar slices.
 * @param sparkValues - Sparkline numbers.
 * @param sparkLabels - Sparkline labels.
 * @param points - Cartesian points.
 * @param visibleKeys - Visible cartesian series keys.
 */
export function chartActiveDetail(
  type: ChartType,
  activeIndex: number,
  polarVisible: readonly number[],
  donutRows: readonly DonutDatum[],
  sparkValues: readonly number[],
  sparkLabels: readonly string[],
  points: readonly ChartPoint[],
  visibleKeys: readonly string[],
): ChartActiveDetail | null {
  if (activeIndex < 0) return null;
  if (type === 'donut' || type === 'pie') {
    const orig = polarVisible[activeIndex];
    const slice = orig == null ? undefined : donutRows[orig];
    if (!slice) return null;
    return { index: activeIndex, label: slice.name, values: { value: slice.value } };
  }
  if (type === 'sparkline') {
    return {
      index: activeIndex,
      label: sparkLabels[activeIndex] ?? String(activeIndex + 1),
      values: { value: sparkValues[activeIndex] ?? 0 },
    };
  }
  const point = points[activeIndex];
  if (!point) return null;
  const values: Record<string, number> = {};
  for (const key of visibleKeys) values[key] = point.values[key] ?? 0;
  return { index: activeIndex, label: point.label, values };
}

/**
 * Live-region sentence for the active readout.
 * @param detail - Active detail.
 * @param series - Resolved series (for labels).
 * @param formatLabel - Category formatter.
 * @param formatValue - Value formatter.
 */
export function chartAnnounce(
  detail: { readonly label: string; readonly values: Readonly<Record<string, number>> },
  series: readonly ResolvedSeries[],
  formatLabel: (label: string) => string,
  formatValue: (value: number, key?: string) => string,
): string {
  const parts = Object.entries(detail.values).map(([key, value]) => {
    const item = series.find((s) => s.key === key);
    return `${item?.label ?? key} ${formatValue(value, key)}`;
  });
  return `${formatLabel(detail.label)}: ${parts.join(', ')}`;
}

/** Keyboard action on the plot. */
export type ChartKeyAction =
  | { readonly kind: 'scrub'; readonly event: ChartScrubEvent }
  | { readonly kind: 'select' };

/**
 * Maps a plot key to a scrub event or a select.
 * ArrowLeft / ArrowRight follow RTL. Horizontal layout uses the same deltas
 * as the previous element implementation.
 * @param key - KeyboardEvent.key.
 * @param count - Category count.
 * @param rtl - True in RTL.
 */
export function chartKeyboardAction(
  key: string,
  count: number,
  rtl: boolean,
): ChartKeyAction | null {
  switch (key) {
    case 'ArrowRight':
      return { kind: 'scrub', event: { type: 'move', delta: rtl ? -1 : 1, count } };
    case 'ArrowLeft':
      return { kind: 'scrub', event: { type: 'move', delta: rtl ? 1 : -1, count } };
    case 'ArrowDown':
      return { kind: 'scrub', event: { type: 'move', delta: 1, count } };
    case 'ArrowUp':
      return { kind: 'scrub', event: { type: 'move', delta: -1, count } };
    case 'Home':
      return { kind: 'scrub', event: { type: 'edge', to: 'start', count } };
    case 'End':
      return { kind: 'scrub', event: { type: 'edge', to: 'end', count } };
    case 'Enter':
    case ' ':
      return { kind: 'select' };
    case 'Escape':
      return { kind: 'scrub', event: { type: 'clear' } };
    default:
      return null;
  }
}

/**
 * Tooltip placement clamped to the viewport.
 * @param tipX - Pointer x.
 * @param tipY - Pointer y.
 * @param viewportW - Window width.
 */
export function chartTooltipOffset(
  tipX: number,
  tipY: number,
  viewportW: number,
): { readonly left: number; readonly top: number } {
  return {
    left: Math.min(tipX + 12, viewportW - 180),
    top: Math.max(8, tipY - 12),
  };
}

/**
 * Slice shown in the donut center, or null for the total.
 * @param staticCenter - Keep the total.
 * @param activeIndex - Scrub index.
 * @param polarVisible - Visible original indexes.
 * @param rows - Polar slices.
 */
export function donutCenterSlice(
  staticCenter: boolean,
  activeIndex: number,
  polarVisible: readonly number[],
  rows: readonly DonutDatum[],
): { readonly slice: DonutDatum; readonly orig: number } | null {
  if (staticCenter || activeIndex < 0) return null;
  const orig = polarVisible[activeIndex];
  const slice = orig == null ? undefined : rows[orig];
  if (!slice || orig == null) return null;
  return { slice, orig };
}
