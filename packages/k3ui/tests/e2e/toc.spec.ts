import { test, expect } from '@playwright/test';

test('toc page mounts layout + sticky rail', async ({ page }) => {
  await page.goto('/#/toc');
  const article = page.locator('#page-toc');
  await expect(article).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => !!customElements.get('k3-toc'), null, { timeout: 30_000 });
  const toc = page.locator('#demo-toc');
  await expect(toc).toBeVisible();
  await expect(page.locator('#toc-demo-layout .k3-toc-layout__content')).toBeVisible();
  await expect(toc).toHaveAttribute('sticky', '');
  await expect(toc.locator('a.link').first()).toBeVisible();
  await expect(toc.locator('[part="progress"]')).toBeVisible();
  await expect(toc.locator('[part="percent"]')).toContainText('%');
  await expect(toc.locator('[part="back"]')).toBeVisible();
  await expect(toc.locator('[part="rail"]')).toBeVisible();
  await expect
    .poll(async () =>
      toc.evaluate((host) => host.shadowRoot?.querySelector('.rail path')?.getAttribute('d') ?? ''),
    )
    .toMatch(/M /);
  const rail = await toc.evaluate((host) => {
    const stops = [...(host.shadowRoot?.querySelectorAll('.stop') ?? [])];
    const path = host.shadowRoot?.querySelector('.rail path')?.getAttribute('d') ?? '';
    const idle = stops.filter((s) => !s.hasAttribute('data-active'));
    const idleStyle = idle[0] ? getComputedStyle(idle[0]) : null;
    return {
      path,
      idleSvg: idle.filter((s) => s.querySelector('svg')).length,
      idleRadius: idleStyle?.borderRadius ?? '',
      idleBorder: idleStyle?.borderTopWidth ?? '',
      idleSize: idleStyle?.width ?? '',
      activeShape: host.shadowRoot
        ?.querySelector('.stop[data-active]')
        ?.getAttribute('data-shape'),
      activeSvg: !!host.shadowRoot?.querySelector('.stop[data-active] svg'),
      panelBg: getComputedStyle(host.shadowRoot!.querySelector('.panel')!).backgroundColor,
      percentWeight: getComputedStyle(host.shadowRoot!.querySelector('.percent')!).fontWeight,
    };
  });
  expect(rail.path).not.toMatch(/ C /);
  expect(rail.idleSvg).toBe(0);
  expect(rail.idleBorder).toBe('2px');
  expect(Number.parseFloat(rail.idleRadius)).toBeGreaterThan(4);
  expect(Number.parseFloat(rail.idleSize)).toBeGreaterThanOrEqual(10);
  expect(rail.activeSvg).toBe(true);
  expect(rail.activeShape).toBeTruthy();
  expect(rail.activeShape).not.toBe('Circle');
  expect(rail.percentWeight).toBe('700');
  expect(rail.panelBg).not.toBe('rgba(0, 0, 0, 0)');
  expect(rail.panelBg).not.toBe('transparent');

  const motion = await toc.evaluate(async (host) => {
    const el = host as HTMLElement & { updateComplete: Promise<unknown> };
    const links = [...(el.shadowRoot?.querySelectorAll('a.link') ?? [])];
    const current = el.shadowRoot?.querySelector('a.link[aria-current="location"]');
    const next = links.find((link) => link !== current) ?? links[1];
    next?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await el.updateComplete;
    const active = el.shadowRoot?.querySelector('.stop[data-active]');
    const leaving = el.shadowRoot?.querySelector('.stop[data-leaving]');
    const svg = active?.querySelector('svg');
    return {
      enter: active?.hasAttribute('data-enter') ?? false,
      leaving: !!leaving,
      anim: svg ? getComputedStyle(svg).animationName : '',
    };
  });
  expect(motion.enter).toBe(true);
  expect(motion.leaving).toBe(true);
  expect(motion.anim).toContain('k3-toc-stop-in');
});
