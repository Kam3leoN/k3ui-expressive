import { expect, test, type Page } from '@playwright/test';

async function ready(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const el = document.querySelector('.comp-page[data-page="buttons-group"]');
    if (!el || el.hasAttribute('hidden') || !el.classList.contains('is-active')) return false;
    return el.getAttribute('data-buttons-group-shell') === 'ready';
  }, undefined, { timeout: 60_000 });
}

test.describe('Buttons Group md3 doc shell', () => {
  test('hero + official/expressive chips + four sticky tabs', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons-group');
    await ready(page);

    await expect(page.locator('#page-buttons-group .doc-hero')).toBeVisible();
    await expect(
      page.locator('#page-buttons-group .doc-hero__badges k3-chip'),
    ).toHaveCount(2);
    await expect(page.locator('#buttons-group-doc-tabs')).toBeVisible();

    const labels = await page.locator('#buttons-group-doc-tabs').evaluate((el) => {
      const tabs = el as HTMLElement & { labels?: string };
      return String(tabs.labels ?? el.getAttribute('labels') ?? '');
    });
    expect(labels.split(',').filter(Boolean)).toHaveLength(4);
    expect(labels.toLowerCase()).toMatch(/guideline/);

    await expect(page.locator('[data-bgrp-tab="overview"]')).toBeVisible();
  });

  test('deep link Specs + Guidelines + Accessibility', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    await page.goto('/#/buttons-group/specs');
    await ready(page);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/buttons-group/specs');
    await expect(page.locator('[data-bgrp-tab="specs"]')).toBeVisible();
    await expect(page.locator('#bgrp-specs-variants')).toBeVisible();

    await page.goto('/#/buttons-group/guidelines');
    await ready(page);
    await expect(page.locator('[data-bgrp-tab="guidelines"]')).toBeVisible();
    await expect(page.locator('#bgrp-guidelines-when')).toBeVisible();

    await page.goto('/#/buttons-group/accessibility');
    await ready(page);
    await expect(page.locator('[data-bgrp-tab="accessibility"]')).toBeVisible();
  });

  test('sticky tabs host pins under shell chrome', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons-group');
    await ready(page);

    const sticky = page.locator('#buttons-group-tabs-sticky');
    await expect(sticky).toBeVisible();
    await page.locator('#bgrp-overview-size').scrollIntoViewIfNeeded();
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const el = document.getElementById('buttons-group-tabs-sticky');
          return el?.hasAttribute('data-stuck') ?? false;
        }),
      )
      .toBe(true);
  });

  test('TOC jumps clear sticky tabs via shell-scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons-group');
    await ready(page);

    const landing = await page.evaluate(async () => {
      const toc = document.getElementById('buttons-group-doc-toc') as HTMLElement & {
        scrollRoot?: string;
        shadowRoot: ShadowRoot | null;
      };
      if (!toc || toc.scrollRoot !== '.shell-scroll') {
        return { ok: false, reason: 'missing-scroll-root' as const };
      }
      const scroll = document.querySelector('.shell-scroll') as HTMLElement | null;
      const sticky = document.getElementById('buttons-group-tabs-sticky');
      const link = toc.shadowRoot?.querySelectorAll('a')[3] as HTMLAnchorElement | undefined;
      if (!scroll || !sticky || !link) {
        return { ok: false, reason: 'missing-dom' as const };
      }
      link.click();
      await new Promise((r) => setTimeout(r, 500));
      const target = document.getElementById('bgrp-overview-shape');
      if (!target) return { ok: false, reason: 'missing-target' as const };
      const stickyBottom = sticky.getBoundingClientRect().bottom;
      const targetTop = target.getBoundingClientRect().top;
      return {
        ok: targetTop >= stickyBottom - 2,
        reason: 'landed' as const,
        targetTop,
        stickyBottom,
        scrollTop: scroll.scrollTop,
      };
    });

    expect(landing.ok).toBe(true);
    expect(landing.reason).toBe('landed');
  });
});
