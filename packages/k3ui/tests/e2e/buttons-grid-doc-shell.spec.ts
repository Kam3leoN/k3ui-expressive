import { expect, test, type Page } from '@playwright/test';

async function ready(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const el = document.querySelector('.comp-page[data-page="buttons-grid"]');
    if (!el || el.hasAttribute('hidden') || !el.classList.contains('is-active')) return false;
    return el.getAttribute('data-buttons-grid-shell') === 'ready';
  }, undefined, { timeout: 60_000 });
}

test.describe('Buttons Grid md3 doc shell', () => {
  test('hero + custom ribbon + four sticky tabs', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons-grid');
    await ready(page);

    await expect(page.locator('#page-buttons-grid .doc-hero')).toBeVisible();
    await expect(
      page.locator('#page-buttons-grid .doc-hero__badges k3-chip').first(),
    ).toBeVisible();
    await expect(page.locator('#buttons-grid-doc-tabs')).toBeVisible();

    const labels = await page.locator('#buttons-grid-doc-tabs').evaluate((el) => {
      const tabs = el as HTMLElement & { labels?: string };
      return String(tabs.labels ?? el.getAttribute('labels') ?? '');
    });
    expect(labels.split(',').filter(Boolean)).toHaveLength(4);
    expect(labels.toLowerCase()).toMatch(/guideline/);

    await expect(page.locator('[data-bg-tab="overview"]')).toBeVisible();
  });

  test('deep link Specs + Guidelines + Accessibility', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    await page.goto('/#/buttons-grid/specs');
    await ready(page);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/buttons-grid/specs');
    await expect(page.locator('[data-bg-tab="specs"]')).toBeVisible();
    await expect(page.locator('#bg-specs-variants')).toBeVisible();

    await page.goto('/#/buttons-grid/guidelines');
    await ready(page);
    await expect(page.locator('[data-bg-tab="guidelines"]')).toBeVisible();
    await expect(page.locator('#bg-guidelines-limits')).toBeVisible();

    await page.goto('/#/buttons-grid/accessibility');
    await ready(page);
    await expect(page.locator('[data-bg-tab="accessibility"]')).toBeVisible();
  });

  test('sticky tabs host pins under shell chrome', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons-grid');
    await ready(page);

    const sticky = page.locator('#buttons-grid-tabs-sticky');
    await expect(sticky).toBeVisible();
    await page.locator('#bg-overview-count').scrollIntoViewIfNeeded();
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const el = document.getElementById('buttons-grid-tabs-sticky');
          return el?.hasAttribute('data-stuck') ?? false;
        }),
      )
      .toBe(true);
  });
});
