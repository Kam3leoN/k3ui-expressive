import { test, expect } from '@playwright/test';

test('table page renders ligature icons and plain selectable rows', async ({ page }) => {
  await page.goto('/#/table');
  const article = page.locator('#page-table');
  await expect(article).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => !!customElements.get('k3-table'), null, { timeout: 30_000 });

  const resourceIcon = article.locator('k3-table [data-k3-icon="design_services"]').first();
  await expect(resourceIcon).toBeVisible();
  expect(await resourceIcon.evaluate((el) => getComputedStyle(el, '::before').content)).toMatch(
    /design_services/,
  );

  const paged = article.locator('k3-table[page-size="5"]');
  await expect(paged).toBeVisible();
  const pagerGlyph = await paged.evaluate((host) => {
    const icon = host.shadowRoot?.querySelector('.pager-nav [data-k3-icon="first_page"]');
    const sort = host.shadowRoot?.querySelector('.sort-icon[data-k3-icon="arrow_upward"]');
    return {
      pager: icon?.getAttribute('data-k3-icon') ?? '',
      pagerText: icon?.textContent?.trim() ?? '',
      sort: sort?.getAttribute('data-k3-icon') ?? '',
      sortText: sort?.textContent?.trim() ?? '',
    };
  });
  expect(pagerGlyph.pager).toBe('first_page');
  expect(pagerGlyph.pagerText).toBe('');
  expect(pagerGlyph.sort).toBe('arrow_upward');
  expect(pagerGlyph.sortText).toBe('');

  const plain = article.locator('k3-table[variant="plain"]');
  await expect(plain).toBeVisible();
  const selectLabel = await plain.evaluate((host) => {
    const box = host.shadowRoot?.querySelector('tbody k3-checkbox');
    return box?.getAttribute('aria-label') ?? '';
  });
  expect(selectLabel).toMatch(/^Select /);
});
