import { test, expect } from '@playwright/test';

test.describe('navigation-drawer doc shell', () => {
  test('loads overview and deep-links to specs', async ({ page }) => {
    await page.goto('/#/navigation-drawer');
    await expect(page.locator('#page-navigation-drawer')).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.locator('#navigation-drawer-doc-tabs')).toBeVisible();
    await expect(
      page.locator('k3-navigation-drawer').first(),
    ).toBeVisible();

    await page.goto('/#/navigation-drawer/specs');
    await expect(page.locator('#page-navigation-drawer [data-nd-tab="specs"]')).toBeVisible({
      timeout: 15_000,
    });
  });
});
