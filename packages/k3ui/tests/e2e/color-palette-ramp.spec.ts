import { test, expect } from '@playwright/test';

test('color palette swatch expands on hover', async ({ page }) => {
  await page.goto('/#/color-palettes');
  await expect(page.locator('#page-color-palettes')).toBeVisible();

  const row = page.locator('#color-palettes .color-tone-row').first();
  await expect(row).toBeVisible();

  const swatch = row.locator('.color-swatch').nth(5);
  const idle = await swatch.boundingBox();
  expect(idle).toBeTruthy();

  await swatch.hover();
  // Wait for flex-grow spring (~550ms)
  await page.waitForTimeout(650);

  const expanded = await swatch.boundingBox();
  expect(expanded).toBeTruthy();
  expect(expanded!.width).toBeGreaterThan(idle!.width * 1.3);
});
