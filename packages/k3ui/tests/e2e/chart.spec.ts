import { expect, test, type Locator, type Page } from '@playwright/test';

async function liveBlock(page: Page, inner: string): Promise<Locator> {
  return page.locator('#page-chart .demo-block[data-m3-live-block]').filter({
    has: page.locator(inner),
  });
}

async function showCase(block: Locator, index: number): Promise<Locator> {
  await block.locator(`[data-m3-live-opt="${index}"]`).click();
  const demoCase = block.locator(`.demo-case[data-m3-live-case="${index}"]`);
  await expect(demoCase).not.toHaveAttribute('hidden');
  const chart = demoCase.locator('k3-chart');
  await expect(chart).toBeVisible();
  return chart;
}

test.describe('k3-chart', () => {
  test('playground page renders variants and keyboard-scrubs the plot', async ({ page }) => {
    await page.goto('/#/chart');
    await page.waitForFunction(() => !!customElements.get('k3-chart') && !!window.K3UI);
    await page.waitForSelector('#page-chart [data-m3-live-opt]');

    const charts = page.locator('.comp-page[data-page="chart"] k3-chart');
    await expect(charts.first()).toBeVisible();
    expect(await charts.count()).toBeGreaterThanOrEqual(8);

    const areaBlock = await liveBlock(page, '#chart-area');
    const area = areaBlock.locator('#chart-area');
    await expect(area).toBeVisible();
    expect(await area.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(240);

    const line = await showCase(areaBlock, 1);
    expect(await line.getAttribute('type')).toBe('line');
    await line.locator('.plot').focus();
    const halo = await line.evaluate((host) => {
      const node = host.shadowRoot?.querySelector('.halo-pad');
      return {
        tag: node?.tagName.toLowerCase() ?? '',
        r: Number(node?.getAttribute('r') ?? 0),
      };
    });
    expect(halo.tag).toBe('circle');
    expect(halo.r).toBe(11);
    const lineBox = await line.evaluate((el) => {
      const stage = el.parentElement;
      return {
        chart: el.getBoundingClientRect().width,
        stage: stage?.getBoundingClientRect().width ?? 0,
        dashed: !!el.shadowRoot?.querySelector('.series-line[data-dashed]'),
      };
    });
    expect(lineBox.chart).toBeGreaterThan(240);
    expect(lineBox.stage - lineBox.chart).toBeLessThan(24);
    expect(lineBox.dashed).toBe(true);

    const barBlock = await liveBlock(page, 'k3-chart[type="bar"]');
    const expected = [
      { layout: 'vertical', stacked: false },
      { layout: 'vertical', stacked: true },
      { layout: 'horizontal', stacked: false },
      { layout: 'horizontal', stacked: true },
    ];
    for (let i = 0; i < 4; i++) {
      const bar = await showCase(barBlock, i);
      expect(await bar.getAttribute('layout')).toBe(expected[i]!.layout);
      expect(await bar.evaluate((el) => el.hasAttribute('stacked'))).toBe(expected[i]!.stacked);
      expect(await bar.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(240);
      expect(
        await bar.evaluate((host) => host.shadowRoot?.querySelectorAll('.plot path').length ?? 0),
      ).toBeGreaterThanOrEqual(10);
    }

    const polarBlock = await liveBlock(page, 'k3-chart[type="donut"]');
    const donut = polarBlock.locator('.demo-case:not([hidden]) k3-chart[type="donut"]');
    await expect(donut).toBeVisible();
    const donutSvg = await donut.evaluate((host) => {
      const svg = host.shadowRoot?.querySelector('.plot svg');
      const marker = host.shadowRoot?.querySelector('svg.marker');
      const r = svg?.getBoundingClientRect();
      const m = marker?.getBoundingClientRect();
      return {
        w: r?.width ?? 0,
        h: r?.height ?? 0,
        hostW: host.getBoundingClientRect().width,
        markerW: m?.width ?? 0,
      };
    });
    expect(donutSvg.w).toBeGreaterThan(160);
    expect(donutSvg.w).toBeLessThan(280);
    expect(Math.abs(donutSvg.w - donutSvg.h)).toBeLessThan(8);
    expect(donutSvg.w).toBeLessThan(donutSvg.hostW);
    expect(donutSvg.markerW).toBeLessThan(24);

    const pie = await showCase(polarBlock, 1);
    expect(await pie.getAttribute('type')).toBe('pie');

    const donutAgain = await showCase(polarBlock, 0);
    const sliceCount = async () =>
      donutAgain.evaluate((host) => host.shadowRoot?.querySelectorAll('.plot .donut-seg').length ?? 0);
    expect(await sliceCount()).toBe(4);
    await donutAgain.locator('.legend button').first().click();
    expect(await sliceCount()).toBe(3);
    await donutAgain.locator('.legend button').first().click();
    expect(await sliceCount()).toBe(4);

    const liveArea = await showCase(areaBlock, 0);
    await liveArea.evaluate(async (host: HTMLElement & { updateComplete: Promise<unknown> }) => {
      await host.updateComplete;
    });
    const edges = await liveArea.evaluate((host) => {
      const root = host.shadowRoot;
      const svg = root?.querySelector('.plot svg');
      const grid = root?.querySelector('.plot line.grid');
      const line = root?.querySelector('.series-line');
      const d = line?.getAttribute('d') ?? '';
      const pairs = [...d.matchAll(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g)];
      return {
        x1: Number(grid?.getAttribute('x1') ?? NaN),
        x2: Number(grid?.getAttribute('x2') ?? NaN),
        first: Number(pairs[0]?.[1] ?? NaN),
        last: Number(pairs[pairs.length - 1]?.[1] ?? NaN),
        viewW: Number(svg?.getAttribute('viewBox')?.split(/\s+/)[2] ?? 0),
      };
    });
    expect(Math.abs(edges.first - edges.x1)).toBeLessThan(1.5);
    expect(Math.abs(edges.last - edges.x2)).toBeLessThan(1.5);
    const plot = liveArea.locator('.plot');
    await plot.focus();
    await page.keyboard.press('ArrowRight');
    const live = await liveArea.evaluate((host) => {
      const root = host.shadowRoot;
      return root?.querySelector('[aria-live="polite"]')?.textContent ?? '';
    });
    expect(live.length).toBeGreaterThan(0);

    const legend = liveArea.locator('.legend button').first();
    await expect(legend).toBeVisible();
    await legend.click();
    await expect(legend).toHaveAttribute('aria-pressed', 'false');
  });
});
