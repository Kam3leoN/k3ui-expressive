import { test, expect, type Page } from '@playwright/test';

const ready = (page: Page, id: string) =>
  page.waitForFunction(
    (id) =>
      document.documentElement.classList.contains('k3-ready') &&
      document.querySelector(`.comp-page[data-page="${id}"]`)?.classList.contains('is-active') &&
      !document.documentElement.hasAttribute('data-k3-deeplink') &&
      !document.documentElement.hasAttribute('data-k3-booting') &&
      (document.getElementById('doc-page-loading') as HTMLElement | null)?.hidden,
    id,
    { timeout: 20_000 },
  );

test('drawer-layout demo shell mounts with mode switcher', async ({ page }) => {
  await page.goto('/#/drawer-layout');
  await ready(page, 'drawer-layout');
  const layout = page.locator('#demo-drawer-layout');
  await expect(layout).toBeVisible();
  await expect(page.locator('#demo-drawer-mode')).toBeVisible();
});

test('a11y showcase toggles direction on preview', async ({ page }) => {
  await page.goto('/#/a11y');
  await ready(page, 'a11y');
  const preview = page.locator('#a11y-preview');
  await expect(preview).toBeVisible();
  await page.locator('#page-a11y [data-a11y-dir="rtl"]').first().click();
  await expect(preview).toHaveAttribute('dir', 'rtl');
  await page.locator('#page-a11y [data-a11y-dir="ltr"]').first().click();
  await expect(preview).toHaveAttribute('dir', 'ltr');
});

test('nav-menu + content-pane pages load', async ({ page }) => {
  await page.goto('/#/nav-menu');
  await ready(page, 'nav-menu');
  await expect(page.locator('#page-nav-menu k3-nav-menu').first()).toBeVisible();

  await page.goto('/#/content-pane');
  await ready(page, 'content-pane');
  await expect(page.locator('#page-content-pane k3-content-pane').first()).toBeVisible();
});
