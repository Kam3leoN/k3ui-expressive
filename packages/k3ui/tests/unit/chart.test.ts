import { afterEach, describe, expect, it } from 'vitest';
import '../../src/components/containment/chart.js';
import type { K3Chart } from '../../src/components/containment/chart.js';

async function mount(attrs: Record<string, string> = {}): Promise<K3Chart> {
  const el = document.createElement('k3-chart') as K3Chart;
  el.setAttribute('aria-label', 'Demo chart');
  el.data = [
    { month: 'Jan', revenue: 28, expenses: 17 },
    { month: 'Feb', revenue: 32, expenses: 19 },
    { month: 'Mar', revenue: 30, expenses: 18 },
  ];
  el.config = {
    revenue: { label: 'Revenue', color: 'primary', shape: 'Circle' },
    expenses: { label: 'Expenses', color: 'tertiary', shape: 'Clover4Leaf' },
  };
  el.index = 'month';
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('k3-chart', () => {
  afterEach(() => {
    document.querySelectorAll('k3-chart').forEach((n) => n.remove());
  });

  it('renders an area plot, legend buttons and a data table', async () => {
    const el = await mount({ type: 'area', stacked: '' });
    const plot = el.shadowRoot?.querySelector('.plot');
    expect(plot?.getAttribute('role')).toBe('img');
    expect(el.shadowRoot?.querySelectorAll('.legend button').length).toBe(2);
    expect(el.shadowRoot?.querySelector('table')?.textContent).toContain('Jan');
    expect(el.shadowRoot?.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('scrubs with arrow keys and announces the active point', async () => {
    const el = await mount({ type: 'line' });
    const plot = el.shadowRoot!.querySelector<HTMLElement>('.plot')!;
    plot.focus();
    plot.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await el.updateComplete;
    const live = el.shadowRoot?.querySelector('[aria-live="polite"]');
    expect(live?.textContent).toMatch(/Jan|Feb|Revenue/);
    plot.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(live?.textContent ?? '').toBe('');
  });

  it('toggles a series from the legend without hiding the last one', async () => {
    const el = await mount({ type: 'bar' });
    const buttons = [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.legend button')];
    buttons[0]!.click();
    await el.updateComplete;
    expect(el.hiddenSeries).toEqual(['revenue']);
    buttons[1]!.click();
    await el.updateComplete;
    expect(el.hiddenSeries).toEqual(['revenue']);
  });

  it('draws grouped and stacked bars horizontally and vertically', async () => {
    for (const layout of ['vertical', 'horizontal'] as const) {
      for (const stacked of [false, true]) {
        const el = await mount({
          type: 'bar',
          layout,
          ...(stacked ? { stacked: '' } : {}),
        });
        const paths = el.shadowRoot?.querySelectorAll('.plot path') ?? [];
        expect(paths.length, `${layout} stacked=${stacked}`).toBeGreaterThanOrEqual(6);
        el.remove();
      }
    }
  });

  it('renders a gapped donut with a center readout and a sparkline', async () => {
    const donut = document.createElement('k3-chart') as K3Chart;
    donut.type = 'donut';
    donut.data = [
      { name: 'Organic', value: 46, key: 'organic' },
      { name: 'Direct', value: 28, key: 'direct' },
    ];
    donut.centerLabel = 'Visits';
    document.body.append(donut);
    await donut.updateComplete;
    expect(donut.shadowRoot?.querySelector('.center-label')?.textContent).toContain('Visits');
    expect(donut.shadowRoot?.querySelector('.center-value')?.textContent).toMatch(/74/);
    expect(donut.shadowRoot?.querySelectorAll('.plot path').length).toBe(2);
    expect(donut.shadowRoot?.querySelector('.donut-seg')).toBeTruthy();
    expect(donut.shadowRoot?.querySelector('.donut-seg')?.getAttribute('d')).toContain('Q');
    const marker = donut.shadowRoot?.querySelector('svg.marker');
    expect(marker).toBeTruthy();

    const spark = document.createElement('k3-chart') as K3Chart;
    spark.type = 'sparkline';
    spark.setAttribute('interactive', '');
    spark.data = [12, 18, 15, 24];
    document.body.append(spark);
    await spark.updateComplete;
    expect(spark.shadowRoot?.querySelector('.plot svg')).toBeTruthy();
  });

  it('hides a polar slice without filling the circle', async () => {
    const donut = document.createElement('k3-chart') as K3Chart;
    donut.type = 'donut';
    donut.data = [
      { name: 'Search', value: 32, key: 'search' },
      { name: 'Direct', value: 21, key: 'direct' },
      { name: 'Email', value: 13, key: 'email' },
    ];
    document.body.append(donut);
    await donut.updateComplete;
    const paths = () => [...(donut.shadowRoot?.querySelectorAll('.plot .donut-seg') ?? [])];
    expect(paths()).toHaveLength(3);
    const before = paths().map((p) => p.getAttribute('d'));
    donut.shadowRoot!.querySelector<HTMLButtonElement>('.legend button')!.click();
    await donut.updateComplete;
    expect(paths()).toHaveLength(2);
    expect(paths().map((p) => p.getAttribute('d'))).toEqual(before.slice(1));
  });

  it('draws a dashed line series and a 6 dp round hover pad', async () => {
    const el = await mount({ type: 'line', 'show-dots': '', marker: 'shape' });
    el.config = {
      revenue: { label: 'Revenue', color: 'primary', shape: 'Circle' },
      expenses: { label: 'Expenses', color: 'tertiary', shape: 'Diamond', dashed: true },
    };
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.series-line[data-dashed]')).toBeTruthy();
    const plot = el.shadowRoot!.querySelector<HTMLElement>('.plot')!;
    plot.focus();
    await el.updateComplete;
    const halo = el.shadowRoot?.querySelector('.halo-pad');
    expect(halo).toBeTruthy();
    expect(halo?.tagName.toLowerCase()).toBe('circle');
    expect(Number(halo?.getAttribute('r'))).toBe(11);
  });

  it('runs line and area series from the left plot edge to the right edge', async () => {
    const el = await mount({ type: 'area' });
    const grid = el.shadowRoot?.querySelector('.plot line.grid');
    const d = el.shadowRoot?.querySelector('.series-line')?.getAttribute('d') ?? '';
    const pairs = [...d.matchAll(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g)];
    const firstX = Number(pairs[0]?.[1]);
    const lastX = Number(pairs[pairs.length - 1]?.[1]);
    expect(Math.abs(firstX - Number(grid?.getAttribute('x1')))).toBeLessThan(0.6);
    expect(Math.abs(lastX - Number(grid?.getAttribute('x2')))).toBeLessThan(0.6);
  });
});
