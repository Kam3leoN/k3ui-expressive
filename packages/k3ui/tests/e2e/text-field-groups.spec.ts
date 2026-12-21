import { test, expect, type Page } from '@playwright/test';

test.describe.configure({ timeout: 60_000 });

async function waitForTextFieldPage(page: Page): Promise<void> {
  await page.waitForFunction(
    () =>
      !!window.K3UI &&
      document.documentElement.classList.contains('k3-ready') &&
      !document.getElementById('page-text-field')?.hidden &&
      location.hash === '#/text-field',
    undefined,
    { timeout: 20_000 },
  );
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#/text-field');
  await waitForTextFieldPage(page);
  await page.evaluate(() =>
    window.K3UI!.registry.registerAll(['k3-text-field', 'k3-field-group']),
  );
});

test('text-field page documents groups and aliases old form hashes', async ({ page }) => {
  await expect(page.locator('#page-text-field')).toBeVisible();
  await expect(page.locator('#page-form-field')).toHaveCount(0);
  await expect(page.locator('#page-field-group')).toHaveCount(0);
  await expect(page.locator('#page-text-field k3-field-group').first()).toBeVisible();
  await expect(page.locator('#page-text-field k3-form-field')).toHaveCount(0);

  await page.goto('/?from=form-field#/form-field');
  await waitForTextFieldPage(page);
  await expect(page.locator('#page-text-field')).toBeVisible();

  await page.goto('/?from=field-group#/field-group');
  await waitForTextFieldPage(page);
  await expect(page.locator('#page-text-field k3-field-group').first()).toBeVisible();
});

test('field group error and disabled states render on the text-field page', async ({ page }) => {
  const states = await page.evaluate(() => {
    const groups = [...document.querySelectorAll('#page-text-field k3-field-group')] as Array<
      HTMLElement & { error?: string; disabled?: boolean }
    >;
    const errored = groups.find((g) => !!g.error);
    const disabled = groups.find((g) => g.hasAttribute('disabled') || !!g.disabled);
    const row = errored?.shadowRoot?.querySelector('[part="supporting"]');
    const field = disabled?.querySelector('k3-text-field') as
      | (HTMLElement & { disabled?: boolean })
      | null;
    return {
      error: errored?.error ?? '',
      text: row?.textContent?.trim() ?? '',
      role: row?.getAttribute('role') ?? null,
      childDisabled: !!field?.disabled,
    };
  });
  expect(states.error.length).toBeGreaterThan(0);
  expect(states.role).toBe('alert');
  expect(states.text.length).toBeGreaterThan(0);
  expect(states.childDisabled).toBe(true);
});

test('k3-text-field owns label, supporting text, and error without a wrapper', async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const host = document.createElement('div');
    host.innerHTML =
      '<k3-text-field label="Email" supporting-text="Work address" error="Required"></k3-text-field>';
    document.body.append(host);
    const el = host.querySelector('k3-text-field') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    const supporting = el.shadowRoot!.querySelector('.supporting-text');
    const input = el.shadowRoot!.querySelector('input');
    return {
      supporting: supporting?.textContent?.trim() ?? '',
      invalid: input?.getAttribute('aria-invalid'),
      wrappers: document.querySelectorAll('k3-form-field').length,
    };
  });
  expect(result.supporting).toBe('Required');
  expect(result.invalid).toBe('true');
});
