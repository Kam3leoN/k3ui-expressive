import { expect, test, type Page } from '@playwright/test';

async function ready(page: Page, id: string): Promise<void> {
  await page.waitForFunction(
    (pageId) => {
      const el = document.querySelector(`.comp-page[data-page="${pageId}"]`);
      if (!el || el.hasAttribute('hidden') || !el.classList.contains('is-active')) return false;
      if (pageId === 'buttons') return el.getAttribute('data-buttons-shell') === 'ready';
      return true;
    },
    id,
    { timeout: 60_000 },
  );
}

test.describe('Buttons md3 doc shell', () => {
  test('hero dual-pane + scoped theme invert does not flip html mode', async ({ page }) => {
    await page.goto('/#/buttons');
    await ready(page, 'buttons');

    await expect(page.locator('#page-buttons .doc-hero')).toBeVisible();
    await expect(page.locator('#page-buttons .doc-hero__badges k3-chip')).toHaveCount(2);
    await expect(page.locator('#btn-hero-theme')).toBeVisible();
    await expect(page.locator('#buttons-doc-tabs')).toBeVisible();

    const before = await page.evaluate(() => ({
      html: document.documentElement.dataset.k3ColorMode,
      card: document.getElementById('btn-hero-theme')?.dataset.heroColorMode,
    }));
    await page.locator('#btn-hero-theme-toggle').click({ force: true });
    await expect
      .poll(async () =>
        page.evaluate(() => document.getElementById('btn-hero-theme')?.dataset.heroColorMode),
      )
      .not.toBe(before.card);
    const afterHtml = await page.evaluate(() => document.documentElement.dataset.k3ColorMode);
    expect(afterHtml).toBe(before.html);
  });

  test('size overview live playground switches XS–XL on one target', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons');
    await ready(page, 'buttons');
    await page.locator('#btn-overview-size').scrollIntoViewIfNeeded();

    const stage = page.locator('#btn-overview-size-stage');
    await expect(stage).toBeVisible();
    const target = stage.locator('[data-btn-live-target]');
    await expect(target).toHaveCount(1);
    await expect(target).toHaveAttribute('shape', 'round');
    await expect(target).toHaveAttribute('size', 'sm');

    const opts = page.locator('[data-btn-live="size"] [data-btn-live-opt]');
    await expect(opts).toHaveCount(5);
    await opts.nth(4).click();
    await expect(target).toHaveAttribute('size', 'xl');
  });

  test('deep link opens Specs (and develop alias) + Guidelines + Accessibility', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons/specs');
    await ready(page, 'buttons');
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/buttons/specs');
    await expect(page.locator('[data-buttons-tab="specs"]')).toBeVisible();
    await expect(page.locator('#btn-specs-color-matrix')).toBeVisible();
    await expect(page.locator('#page-buttons .doc-usage, #btn-develop-usage')).toBeVisible();

    await page.goto('/#/buttons/develop');
    await ready(page, 'buttons');
    await expect(page.locator('[data-buttons-tab="specs"]')).toBeVisible();

    await page.goto('/#/buttons/guidelines');
    await ready(page, 'buttons');
    await expect(page.locator('[data-buttons-tab="guidelines"]')).toBeVisible();
    await expect(page.locator('#btn-guidelines')).toBeVisible();

    await page.goto('/#/buttons/accessibility');
    await ready(page, 'buttons');
    await expect(page.locator('[data-buttons-tab="accessibility"]')).toBeVisible();
    await expect(page.locator('#buttons-doc-toc')).toBeVisible();
  });

  test('TOC hidden below 1200; outboard of content from 1280', async ({ page }) => {
    await page.goto('/#/buttons');
    await ready(page, 'buttons');

    await page.setViewportSize({ width: 1100, height: 720 });
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const toc = document.querySelector('#page-buttons .k3-toc-layout__toc');
          return toc ? getComputedStyle(toc).display : 'missing';
        }),
      )
      .toBe('none');

    await page.setViewportSize({ width: 1280, height: 720 });
    const desk = await page.evaluate(() => {
      const toc = document.querySelector('#page-buttons .k3-toc-layout__toc') as HTMLElement;
      const content = document.querySelector(
        '#page-buttons .k3-toc-layout__content',
      ) as HTMLElement;
      const shell = document.querySelector('#page-buttons .doc-tab-shell') as HTMLElement;
      const main = document.querySelector('.shell-scroll > .main') as HTMLElement;
      const tr = toc.getBoundingClientRect();
      const cr = content.getBoundingClientRect();
      const sr = shell.getBoundingClientRect();
      const mr = main.getBoundingClientRect();
      return {
        tocDisplay: getComputedStyle(toc).display,
        tocLeft: tr.left,
        contentRight: cr.right,
        shellWiderThanMain: sr.width > mr.width + 8,
        tocBeyondMain: tr.right > mr.right - 1,
      };
    });
    expect(desk.tocDisplay).not.toBe('none');
    expect(desk.tocLeft).toBeGreaterThan(desk.contentRight - 1);
    expect(desk.shellWiderThanMain).toBe(true);
    expect(desk.tocBeyondMain).toBe(true);
  });

  test('pill tabs + hero breakout; sticky shrink on scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons');
    await ready(page, 'buttons');

    const tabs = page.locator('#buttons-doc-tabs');
    await expect(tabs).toHaveAttribute('variant', 'pill');

    const hero = page.locator('#page-buttons .doc-hero');
    await expect(hero).toHaveClass(/k3-container-breakout/);

    const sticky = page.locator('#buttons-tabs-sticky');
    await expect(sticky).toHaveClass(/k3-container-breakout/);

    /* Wait breakout metrics (rail-safe) after shell sync */
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const v = getComputedStyle(document.documentElement).getPropertyValue(
            '--k3-breakout-width',
          );
          return v.trim().endsWith('px') && parseFloat(v) > 0;
        }),
      )
      .toBe(true);

    const before = await sticky.evaluate((el) => {
      const inner = el.querySelector('.doc-page-tabs-inner') as HTMLElement | null;
      const heroEl = document.querySelector('#page-buttons .doc-hero') as HTMLElement | null;
      const railRaw = getComputedStyle(document.documentElement)
        .getPropertyValue('--k3-shell-rail-inline-size')
        .trim();
      let railPx = 0;
      if (railRaw.endsWith('px')) railPx = parseFloat(railRaw) || 0;
      else if (railRaw.endsWith('rem')) railPx = (parseFloat(railRaw) || 0) * 16;
      const heroBox = heroEl?.getBoundingClientRect();
      return {
        stuck: el.hasAttribute('data-stuck'),
        innerW: inner?.getBoundingClientRect().width ?? 0,
        heroW: heroBox?.width ?? 0,
        heroLeft: heroBox?.left ?? 0,
        railPx,
        mainW: (document.querySelector('.main') as HTMLElement | null)?.getBoundingClientRect()
          .width ?? 0,
      };
    });
    expect(before.stuck).toBe(false);
    /* Never under collapsed rail (1px tolerance for subpixel) */
    expect(before.heroLeft).toBeGreaterThanOrEqual(before.railPx - 1);
    /* Breakout at least as wide as main content band */
    expect(before.heroW).toBeGreaterThanOrEqual(before.mainW - before.railPx - 4);

    /* Sticky must compute as sticky (not overridden by breakout relative) */
    await expect
      .poll(async () => sticky.evaluate((el) => getComputedStyle(el).position))
      .toBe('sticky');

    const pin = await page.evaluate(() => {
      /* Snap stuck chrome transitions before measuring geometry. */
      document.documentElement.setAttribute('data-k3-motion', 'standard');
      const scroll = document.querySelector('.shell-scroll') as HTMLElement;
      const tabs = document.getElementById('buttons-tabs-sticky')!;
      const toc = document.querySelector('#page-buttons .k3-toc-layout__toc') as HTMLElement;
      const sentinel = document.getElementById('buttons-tabs-sentinel');
      scroll.scrollTop = 0;
      scroll.dispatchEvent(new Event('scroll'));
      const t0 = tabs.getBoundingClientRect().top;
      /* Pin past sentinel (airier overview makes 700 too shallow). */
      const pad = Math.max(0, Math.round(parseFloat(getComputedStyle(scroll).paddingBlockStart) || 0));
      const layoutY = sentinel
        ? sentinel.getBoundingClientRect().top -
          scroll.getBoundingClientRect().top +
          scroll.scrollTop
        : 0;
      const pinY = Math.max(0, Math.round(layoutY - pad));
      scroll.scrollTop = pinY + 80;
      scroll.dispatchEvent(new Event('scroll'));
      tabs.getAnimations({ subtree: true }).forEach((a) => a.finish());
      const t1 = tabs.getBoundingClientRect().top;
      const toc1 = toc?.getBoundingClientRect().top ?? 0;
      const stuck = tabs.hasAttribute('data-stuck');
      const tabsPos = getComputedStyle(tabs).position;
      const tocPos = toc ? getComputedStyle(toc).position : '';
      return { t0, t1, toc1, stuck, tabsPos, tocPos, pinY, scrollTop: scroll.scrollTop };
    });
    expect(pin.tabsPos).toBe('sticky');
    expect(pin.tocPos).toBe('sticky');
    /* Pinned under appbar — top stays stable while scrolling further */
    expect(pin.t1).toBeGreaterThan(40);
    expect(pin.t1).toBeLessThan(pin.t0 - 80);
    expect(pin.stuck).toBe(true);
    expect(pin.toc1).toBeGreaterThan(pin.t1);

    /* Stuck geometry: pill aligns with content col; TOC outboard (≥1280) */
    const chrome = await page.evaluate(async () => {
      document.documentElement.setAttribute('data-k3-motion', 'standard');
      const sticky = document.getElementById('buttons-tabs-sticky')!;
      const tabs = document.getElementById('buttons-doc-tabs')!;
      const inner = sticky.querySelector('.doc-page-tabs-inner') as HTMLElement;
      const content = document.querySelector(
        '#page-buttons .k3-toc-layout__content',
      ) as HTMLElement;
      const toc = document.querySelector('#page-buttons .k3-toc-layout__toc') as HTMLElement;
      const scroll = document.querySelector('.shell-scroll') as HTMLElement;
      const sentinel = document.getElementById('buttons-tabs-sentinel');
      const pad = Math.max(0, Math.round(parseFloat(getComputedStyle(scroll).paddingBlockStart) || 0));
      const layoutY = sentinel
        ? sentinel.getBoundingClientRect().top -
          scroll.getBoundingClientRect().top +
          scroll.scrollTop
        : 0;
      scroll.scrollTop = Math.max(0, Math.round(layoutY - pad)) + 120;
      scroll.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
      scroll.dispatchEvent(new Event('scroll'));
      sticky.getAnimations({ subtree: true }).forEach((a) => a.finish());
      /* Let shell-tabs-cut.ts re-measure the settled pill (rAF loop). */
      await new Promise((r) => setTimeout(r, 120));
      const scrollRect = scroll.getBoundingClientRect();
      const cutY = parseFloat(scroll.style.getPropertyValue('--doc-cut-y')) || 0;
      const sr = sticky.getBoundingClientRect();
      const tr = tabs.getBoundingClientRect();
      const ir = inner.getBoundingClientRect();
      const cr = content.getBoundingClientRect();
      const tor = toc.getBoundingClientRect();
      return {
        stuck: sticky.hasAttribute('data-stuck'),
        stuckW: getComputedStyle(document.documentElement)
          .getPropertyValue('--doc-tabs-stuck-width')
          .trim(),
        innerLeft: ir.left,
        contentLeft: cr.left,
        innerRight: ir.right,
        contentRight: cr.right,
        tocDisplay: getComputedStyle(toc).display,
        tocLeft: tor.left,
        gapPx: tr.top - sr.top,
        tabsMid: tr.top + tr.height / 2,
        cutMode: scroll.getAttribute('data-tabs-cut'),
        cutLine: scrollRect.top + cutY,
        elev: getComputedStyle(tabs).boxShadow,
      };
    });
    expect(chrome.stuck).toBe(true);
    expect(chrome.stuckW.endsWith('px')).toBe(true);
    expect(Math.abs(chrome.innerLeft - chrome.contentLeft)).toBeLessThan(3);
    expect(Math.abs(chrome.innerRight - chrome.contentRight)).toBeLessThan(3);
    expect(chrome.tocDisplay).not.toBe('none');
    expect(chrome.tocLeft).toBeGreaterThan(chrome.contentRight - 1);
    expect(chrome.gapPx).toBeGreaterThan(12);
    /* Content above the pill's middle is masked out of the scrollport. */
    expect(chrome.cutMode).toBe('pill');
    expect(Math.abs(chrome.cutLine - chrome.tabsMid)).toBeLessThan(2);
    expect(chrome.elev).not.toBe('none');
    expect(chrome.elev).toMatch(/1px/);

    /* Appbar (Material 3 Expressive): surface at top, surface container while scrolled — no shadow */
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const appbarElev = await page.evaluate(async () => {
      const bar = document.getElementById('shell-appbar') as HTMLElement & {
        scrolled: boolean;
      };
      const scroll = document.querySelector('.shell-scroll') as HTMLElement;
      const container = bar.shadowRoot?.querySelector('[part="container"]') as HTMLElement;
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      const resolve = (token: string): string => {
        const probe = document.createElement('div');
        probe.style.backgroundColor = `var(${token})`;
        document.body.append(probe);
        const value = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return value;
      };
      scroll.scrollTop = 500;
      scroll.dispatchEvent(new Event('scroll'));
      await frame();
      await frame();
      const atDepth = {
        scrolled: bar.hasAttribute('scrolled'),
        shadow: getComputedStyle(bar).boxShadow,
        fill: getComputedStyle(container).backgroundColor,
      };
      scroll.scrollTop = 0;
      scroll.dispatchEvent(new Event('scroll'));
      await frame();
      await frame();
      return {
        atDepth,
        atTop: {
          scrolled: bar.hasAttribute('scrolled'),
          shadow: getComputedStyle(bar).boxShadow,
          fill: getComputedStyle(container).backgroundColor,
          scrollTop: scroll.scrollTop,
        },
        surface: resolve('--k3-sys-color-surface'),
        surfaceContainer: resolve('--k3-sys-color-surface-container'),
        scrollTarget: bar.getAttribute('scroll-target'),
      };
    });
    await page.emulateMedia({ reducedMotion: null });
    expect(appbarElev.scrollTarget).toBe('.shell-scroll');
    expect(appbarElev.atDepth.scrolled).toBe(true);
    expect(appbarElev.atDepth.shadow).toBe('none');
    expect(appbarElev.atDepth.fill).toBe(appbarElev.surfaceContainer);
    expect(appbarElev.atTop.scrollTop).toBe(0);
    expect(appbarElev.atTop.scrolled).toBe(false);
    expect(appbarElev.atTop.shadow).toBe('none');
    expect(appbarElev.atTop.fill).toBe(appbarElev.surface);

    /* Expressive: stuck width transitions animate both ways */
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-k3-motion', 'expressive');
    });
    const expressiveMs = await sticky.evaluate((el) => {
      const inner = el.querySelector('.doc-page-tabs-inner') as HTMLElement;
      return parseFloat(getComputedStyle(inner).transitionDuration) * 1000;
    });
    expect(expressiveMs).toBeGreaterThan(0);

    /* Standard: brut snap both ways */
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-k3-motion', 'standard');
    });
    const standardMs = await sticky.evaluate((el) => {
      const inner = el.querySelector('.doc-page-tabs-inner') as HTMLElement;
      return parseFloat(getComputedStyle(inner).transitionDuration) * 1000;
    });
    expect(standardMs).toBe(0);
  });

  test('tab switch while scrolled pins under stuck tabs (no hero, not mid-page)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/buttons');
    await ready(page, 'buttons');

    const metrics = await page.evaluate(async () => {
      const scroll = document.querySelector('.shell-scroll') as HTMLElement;
      const tabs = document.getElementById('buttons-doc-tabs') as HTMLElement & {
        index: number;
      };
      scroll.scrollTop = 2400;
      scroll.dispatchEvent(new Event('scroll'));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const deep = scroll.scrollTop;
      tabs.index = 1; /* Specs */
      tabs.dispatchEvent(
        new CustomEvent('k3-change', { detail: { index: 1 }, bubbles: true, composed: true }),
      );
      /* Allow shell hash + pane sync */
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const after = scroll.scrollTop;
      const sticky = document.getElementById('buttons-tabs-sticky')!;
      const hero = document.querySelector('#page-buttons .doc-hero') as HTMLElement;
      const specs = document.querySelector('[data-buttons-tab="specs"]') as HTMLElement;
      return {
        deep,
        after,
        stuck: sticky.hasAttribute('data-stuck'),
        heroBottom: hero.getBoundingClientRect().bottom,
        specsTop: specs?.getBoundingClientRect().top ?? -1,
        stickyTop: sticky.getBoundingClientRect().top,
        specsVisible: !!specs && !specs.hidden,
        tabsWired: tabs.dataset.buttonsTabsWired === '1',
      };
    });
    expect(metrics.tabsWired).toBe(true);

    expect(metrics.specsVisible).toBe(true);
    expect(metrics.after).toBeLessThan(metrics.deep);
    expect(metrics.stuck).toBe(true);
    /* Hero cards scrolled away */
    expect(metrics.heroBottom).toBeLessThanOrEqual(metrics.stickyTop + 1);
    /* Specs pane starts near the stuck tabs, not mid-viewport (airier chrome ≈ 250) */
    expect(metrics.specsTop).toBeLessThan(280);
  });
});
