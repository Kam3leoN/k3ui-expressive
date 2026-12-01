import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { DOC_COMPONENTS } from '../../playground/catalog.js';
import { START_HUB_PAGES } from '../../playground/nav-destinations.js';

/** Playground hashes for axe — hubs + full component catalog (excl. Resources). */
function playgroundAxeRoutes(): string[] {
  const ids = new Set<string>(['home', 'overview']);
  for (const p of START_HUB_PAGES) ids.add(p.id);
  for (const c of DOC_COMPONENTS) {
    if (c.category === 'Resources') continue;
    ids.add(c.id);
  }
  return [...ids].sort();
}

const ROUTES = playgroundAxeRoutes();

async function bootPage(page: import('@playwright/test').Page, route: string): Promise<void> {
  await page.goto(`/#/${route}`);
  await page.waitForFunction(() => !!window.K3UI);
  await page.waitForSelector('#page-shell, .shell-scroll, body', { timeout: 30_000 });
}

test.describe('playground axe (serious/critical)', () => {
  for (const route of ROUTES) {
    test(`#/${route}`, async ({ page }) => {
      await bootPage(page, route);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const bad = results.violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact ?? ''),
      );
      expect(
        bad,
        bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`).join('\n'),
      ).toEqual([]);
    });
  }
});