import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/#/text-field');
  await page.waitForFunction(
    () =>
      !!window.K3UI &&
      document.documentElement.classList.contains('k3-ready') &&
      !document.getElementById('page-text-field')?.hidden,
  );
  await page.evaluate(() => window.K3UI!.registry.registerAll(['k3-text-field', 'k3-textarea']));
});

test('text-field page documents multiline and aliases /#/textarea', async ({ page }) => {
  await expect(page.locator('#page-text-field')).toBeVisible();
  await expect(page.locator('#page-textarea')).toHaveCount(0);
  await expect(page.locator('#page-text-field k3-text-field[multiline]').first()).toBeVisible();

  /* Query change forces a document load; hash-only goto can skip hashchange. */
  await page.goto('/?from=textarea#/textarea');
  await page.waitForFunction(
    () =>
      document.documentElement.classList.contains('k3-ready') &&
      !document.getElementById('page-text-field')?.hidden,
  );
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/text-field');
  await expect(page.locator('#page-text-field')).toBeVisible();
  await expect(page.locator('#page-textarea')).toHaveCount(0);
});

test('multiline text-field wraps and grows with content', async ({ page }) => {
  const metrics = await page.evaluate(async () => {
    const host = document.createElement('div');
    host.style.cssText = 'width:240px';
    host.innerHTML =
      '<k3-text-field id="ml" multiline grow variant="outlined" label="Bio" rows="3"></k3-text-field>';
    document.body.append(host);
    const el = host.querySelector('#ml') as HTMLElement & {
      value: string;
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    const field = el.shadowRoot!.querySelector('.field') as HTMLElement;
    const ta = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement;
    const before = field.getBoundingClientRect().height;
    el.value =
      'This is a single long sentence without newline that should wrap onto several lines inside a 240px field.';
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    const after = field.getBoundingClientRect().height;
    const wrap = getComputedStyle(ta).whiteSpace;
    const grew = after > before + 8;
    const hostW = el.getBoundingClientRect().width;
    const fieldW = field.getBoundingClientRect().width;
    const scrollW = ta.scrollWidth;
    const clientW = ta.clientWidth;
    host.remove();
    return {
      before,
      after,
      wrap,
      grew,
      hostW,
      fieldW,
      scrollW,
      clientW,
    };
  });

  expect(metrics.wrap).toBe('pre-wrap');
  expect(metrics.grew).toBe(true);
  expect(metrics.scrollW).toBeLessThanOrEqual(metrics.clientW + 2);
  expect(metrics.clientW).toBeLessThanOrEqual(metrics.hostW + 2);
});

test('playground multiline demo wraps inside the case column', async ({ page }) => {
  await page.waitForFunction(() =>
    [...document.querySelectorAll('#page-text-field k3-text-field[multiline]')].some(
      (node) => (node as HTMLElement).getBoundingClientRect().width > 0,
    ),
  );
  const metrics = await page.evaluate(async () => {
    const el = [
      ...document.querySelectorAll('#page-text-field k3-text-field[multiline]'),
    ].find((node) => (node as HTMLElement).getBoundingClientRect().width > 0) as
      | (HTMLElement & { value: string; updateComplete: Promise<unknown> })
      | undefined;
    if (!el) throw new Error('missing multiline demo');
    const demoCase = el.closest('.demo-case') as HTMLElement;
    const before = el.getBoundingClientRect().height;
    el.value = `WrapCheckStart ${'mot '.repeat(60)}WrapCheckEnd`;
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    const ta = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement;
    return {
      hostW: el.getBoundingClientRect().width,
      caseW: demoCase.getBoundingClientRect().width,
      after: el.getBoundingClientRect().height,
      before,
      clientW: ta.clientWidth,
      scrollW: ta.scrollWidth,
      grew: el.getBoundingClientRect().height > before + 8,
    };
  });

  expect(metrics.hostW).toBeLessThanOrEqual(metrics.caseW + 2);
  expect(metrics.scrollW).toBeLessThanOrEqual(metrics.clientW + 2);
  expect(metrics.grew).toBe(true);
});

test('rows sets the multiline field minimum height', async ({ page }) => {
  const heights = await page.evaluate(async () => {
    const host = document.createElement('div');
    host.style.cssText = 'width:320px';
    host.innerHTML = `
      <k3-text-field id="r3" multiline variant="outlined" label="Three" rows="3" value="A"></k3-text-field>
      <k3-text-field id="r6" multiline variant="outlined" label="Six" rows="6" value="A"></k3-text-field>
    `;
    document.body.append(host);
    const a = host.querySelector('#r3') as HTMLElement & { updateComplete: Promise<unknown> };
    const b = host.querySelector('#r6') as HTMLElement & { updateComplete: Promise<unknown> };
    await a.updateComplete;
    await b.updateComplete;
    const h3 = a.shadowRoot!.querySelector('textarea')!.getBoundingClientRect().height;
    const h6 = b.shadowRoot!.querySelector('textarea')!.getBoundingClientRect().height;
    host.remove();
    return { h3, h6 };
  });
  expect(heights.h6).toBeGreaterThan(heights.h3 + 24);
});

test('multiline Enter inserts a newline instead of submitting', async ({ page }) => {
  const submitted = await page.evaluate(async () => {
    const form = document.createElement('form');
    form.innerHTML =
      '<k3-text-field name="bio" multiline label="Bio" rows="3"></k3-text-field>';
    document.body.append(form);
    const el = form.querySelector('k3-text-field') as HTMLElement & {
      updateComplete: Promise<unknown>;
      value: string;
    };
    await el.updateComplete;
    let count = 0;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      count++;
    });
    const ta = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement;
    ta.focus();
    ta.value = 'Hello';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    return count;
  });
  expect(submitted).toBe(0);
});
