/**
 * Execute USAGE_BY_PAGE HTML snippets in Chromium.
 * - Register listed components via K3UI / registry
 * - Assert no :not(:defined) hosts
 * - Assert no pageerror / severe console errors while mounting
 */
import { test, expect, type Page, type ConsoleMessage } from '@playwright/test';
import { USAGE_BY_PAGE, type UsageSnippet } from '../../playground/usage-snippets.js';

type SnipEntry = { page: string; snip: UsageSnippet };

const ENTRIES: SnipEntry[] = Object.entries(USAGE_BY_PAGE).map(([page, snip]) => ({
  page,
  snip,
}));

/** Batches keep Chromium warm without a 5+ minute single test. */
const BATCH = 12;

/** Playground ambient noise while mounting snippets on the live docs shell. */
const AMBIENT_CONSOLE =
  /favicon|ResizeObserver|net::ERR|Non-Error promise rejection|getSelectedIndices/i;

async function boot(page: Page): Promise<void> {
  await page.goto('/#/home');
  await page.waitForFunction(
    () =>
      document.documentElement.classList.contains('k3-ready') &&
      !!(window as unknown as { K3UI?: { init?: unknown } }).K3UI,
    undefined,
    { timeout: 20_000 },
  );
}

async function mountSnippet(
  page: Page,
  entry: SnipEntry,
): Promise<{ undefinedTags: string[]; errors: string[] }> {
  const errors: string[] = [];
  const onConsole = (msg: ConsoleMessage) => {
    if (msg.type() === 'error') errors.push(msg.text());
  };
  const onPageError = (err: Error) => errors.push(err.message);
  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  try {
    const { undefinedTags } = await page.evaluate(
      async ({ html, components, pageId }) => {
        const w = window as unknown as {
          K3UI?: { init?: (opts?: { components?: string[] }) => Promise<unknown> };
        };
        await w.K3UI?.init?.({ components });
        await Promise.all(
          components.map((tag) =>
            customElements.whenDefined(tag).catch(() => undefined),
          ),
        );
        const host = document.createElement('div');
        host.id = `usage-exec-${pageId}`;
        host.setAttribute('data-usage-exec', pageId);
        host.style.cssText =
          'position:fixed;left:0;top:0;width:24rem;max-height:40vh;overflow:auto;z-index:0;opacity:0;pointer-events:none';
        host.innerHTML = html;
        document.body.append(host);
        /* Give upgrade a frame */
        await new Promise((r) => requestAnimationFrame(() => r(undefined)));
        const undefinedTags = [...host.querySelectorAll(':not(:defined)')].map(
          (el) => el.localName,
        );
        host.remove();
        return { undefinedTags };
      },
      { html: entry.snip.html, components: entry.snip.components, pageId: entry.page },
    );
    return { undefinedTags, errors };
  } finally {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
  }
}

for (let i = 0; i < ENTRIES.length; i += BATCH) {
  const batch = ENTRIES.slice(i, i + BATCH);
  const label = batch.map((e) => e.page).join(', ');
  test(`usage snippets mount (${i + 1}–${i + batch.length}): ${label.slice(0, 80)}`, async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await boot(page);
    const failures: string[] = [];
    for (const entry of batch) {
      const { undefinedTags, errors } = await mountSnippet(page, entry);
      if (undefinedTags.length) {
        failures.push(`${entry.page}: undefined ${undefinedTags.join(', ')}`);
      }
      const severe = errors.filter((e) => !AMBIENT_CONSOLE.test(e));
      if (severe.length) {
        failures.push(`${entry.page}: console ${severe.slice(0, 2).join(' | ')}`);
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}

test('tabs + form-field usage snippets specifically', async ({ page }) => {
  await boot(page);
  for (const pageId of ['tabs', 'form-field'] as const) {
    const snip = USAGE_BY_PAGE[pageId]!;
    const { undefinedTags, errors } = await mountSnippet(page, { page: pageId, snip });
    expect(undefinedTags, pageId).toEqual([]);
    expect(errors.filter((e) => !AMBIENT_CONSOLE.test(e)), pageId).toEqual([]);
  }
});

test('form-field page: alias URL canonicalizes + title is translated', async ({ page }) => {
  await boot(page);
  await page.goto('/#/k3-form-field');
  await page.waitForFunction(
    () =>
      document.documentElement.classList.contains('k3-ready') &&
      !!document.querySelector('.comp-page[data-page="form-field"]:not([hidden])'),
    undefined,
    { timeout: 20_000 },
  );
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/form-field');
  const h1 = page.locator('.comp-page[data-page="form-field"] h1');
  await expect(h1).not.toHaveText('doc.form-field.title');
  await expect(h1).toHaveText(/Form field|Champ de formulaire/i);
});
