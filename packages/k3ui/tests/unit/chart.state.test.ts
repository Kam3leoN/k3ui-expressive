import { describe, expect, it } from 'vitest';
import {
  asChartConfig,
  asChartData,
  asDonutData,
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
  reduceChartScrub,
  resolveChartColor,
  resolveChartShape,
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
} from '../../src/components/containment/chart.state.js';

const rows = [
  { month: 'Jan', revenue: 28, expenses: 17 },
  { month: 'Feb', revenue: 32, expenses: 19 },
];

describe('chart state', () => {
  it('resolves HCT roles and kebab shape names', () => {
    expect(resolveChartColor('primary', 0)).toBe('var(--k3-sys-color-primary)');
    expect(resolveChartColor(undefined, 1)).toContain('tertiary');
    expect(resolveChartShape('clover-4-leaf', 0)).toBe('Clover4Leaf');
    expect(resolveChartShape('Circle', 0)).toBe('Circle');
  });

  it('collects series keys from config then data', () => {
    const config = asChartConfig({
      revenue: { label: 'Revenue', color: 'primary', shape: 'circle' },
      expenses: { label: 'Expenses', color: 'tertiary' },
    });
    expect(seriesKeysOf(asChartData(rows), 'month', config)).toEqual(['revenue', 'expenses']);
    expect(seriesKeysOf(asChartData(rows), 'month', {}, ['expenses'])).toEqual(['expenses']);
    const series = resolveSeries(['revenue', 'expenses'], config);
    expect(series[0]?.label).toBe('Revenue');
    expect(series[0]?.shape).toBe('Circle');
  });

  it('builds points, stacked ranges and domains', () => {
    const points = toChartPoints(asChartData(rows), 'month', ['revenue', 'expenses']);
    expect(points[0]?.label).toBe('Jan');
    expect(stackedRange(points[0]!, ['revenue', 'expenses'], 'expenses')).toEqual({
      y0: 28,
      y1: 45,
    });
    expect(chartDomain(points, ['revenue', 'expenses'], false).max).toBe(32);
    expect(chartDomain(points, ['revenue', 'expenses'], true).max).toBe(51);
  });

  it('keeps at least one series visible when toggling the legend', () => {
    expect(toggleHiddenSeries([], 'revenue', ['revenue', 'expenses'])).toEqual(['revenue']);
    expect(toggleHiddenSeries(['revenue'], 'expenses', ['revenue', 'expenses'])).toEqual(['revenue']);
    expect(toggleHiddenSeries(['revenue'], 'revenue', ['revenue', 'expenses'])).toEqual([]);
  });

  it('scrubs with arrows, edges and clear', () => {
    let state = { activeIndex: -1, focused: true };
    state = reduceChartScrub(state, { type: 'move', delta: 1, count: 4 });
    expect(state.activeIndex).toBe(0);
    state = reduceChartScrub(state, { type: 'move', delta: 1, count: 4 });
    expect(state.activeIndex).toBe(1);
    state = reduceChartScrub(state, { type: 'edge', to: 'end', count: 4 });
    expect(state.activeIndex).toBe(3);
    state = reduceChartScrub(state, { type: 'clear' });
    expect(state.activeIndex).toBe(-1);
  });

  it('reads sparkline numbers and donut slices', () => {
    expect(sparklineValues([12, 18, 15])).toEqual([12, 18, 15]);
    expect(asDonutData([{ name: 'Organic', value: 10 }])).toEqual([
      { name: 'Organic', value: 10, key: undefined, color: undefined, shape: undefined },
    ]);
  });

  it('normalizes type, layout, height and JSON lists', () => {
    expect(normalizeChartType('radar')).toBe('area');
    expect(normalizeChartType('bar')).toBe('bar');
    expect(normalizeChartLayout('horizontal')).toBe('horizontal');
    expect(normalizeChartLayout('diagonal')).toBe('vertical');
    expect(chartResolvedHeight('sparkline', 0, 220)).toBe(40);
    expect(chartResolvedHeight('donut', 0, 180)).toBe(180);
    expect(chartResolvedHeight('area', 120, 220)).toBe(120);
    expect(chartMinPlotWidth('sparkline')).toBe(24);
    expect(stringListOf('["a","b"]')).toEqual(['a', 'b']);
  });

  it('falls back cartesian rows to donut slices and keeps one visible series', () => {
    const slices = chartDonutRows([{ month: 'Jan', value: 4 }], 'month');
    expect(slices[0]?.name).toBe('Jan');
    expect(slices[0]?.value).toBe(4);
    const series = resolveDonutSeries(
      [{ name: 'Organic', value: 10, key: 'organic', color: 'primary' }],
      {},
    );
    expect(series[0]?.color).toBe('var(--k3-sys-color-primary)');
    expect(sparklineSeries('tertiary', 'Value')[0]?.shape).toBe('Circle');
    expect(visibleChartSeries(series, ['organic'])).toEqual(series);
    expect(chartSeriesDimmed('organic', [], 'direct')).toBe(true);
    expect(chartCategoryCount('donut', 3, 2, 9)).toBe(2);
    expect(sparkLabelsOf(['A'], [1, 2], 'month')).toEqual(['A']);
  });

  it('builds the active readout, announce text and keyboard actions', () => {
    const points = toChartPoints(asChartData(rows), 'month', ['revenue', 'expenses']);
    const detail = chartActiveDetail('area', 0, [], [], [], [], points, ['revenue']);
    expect(detail?.label).toBe('Jan');
    expect(detail?.values).toEqual({ revenue: 28 });
    expect(
      chartAnnounce(detail!, resolveSeries(['revenue'], { revenue: { label: 'Revenue' } }), (l) => l, String),
    ).toBe('Jan: Revenue 28');
    expect(chartKeyboardAction('ArrowRight', 3, false)).toEqual({
      kind: 'scrub',
      event: { type: 'move', delta: 1, count: 3 },
    });
    expect(chartKeyboardAction('Enter', 3, false)).toEqual({ kind: 'select' });
    expect(chartKeyboardAction('Tab', 3, false)).toBeNull();
    expect(chartTooltipOffset(10, 20, 800)).toEqual({ left: 22, top: 8 });
    expect(
      donutCenterSlice(false, 0, [1], [
        { name: 'A', value: 1 },
        { name: 'B', value: 2 },
      ])?.slice.name,
    ).toBe('B');
  });
});
