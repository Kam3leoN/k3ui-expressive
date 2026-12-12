import { expect, test, type Page } from '@playwright/test';

/**
 * Stuck doc tabs cut the scrollport (shell-tabs-cut.ts) — pixel contract.
 *
 * A magenta probe scrolls behind the stuck pill over a lime backdrop:
 * above the pill's middle the backdrop must show untouched (no probe, no
 * extended bar), below it the probe shows, and the pill stays whole.
 * Pixels are read from a real screenshot, decoded in the page (no deps).
 */

const PROBE = 'tabs-cut-probe';

interface Box {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

interface Geometry {
  readonly mode: string | null;
  readonly cut: number;
  readonly barBottom: number;
  readonly left: number;
  readonly right: number;
  readonly pill: { readonly left: number; readonly right: number; readonly top: number };
}

interface Share {
  readonly probe: number;
  readonly lime: number;
}

async function ready(page: Page): Promise<void> {
  await page.waitForFunction(
    () => {
      const el = document.querySelector('.comp-page[data-page="buttons"]');
      return (
        !!el &&
        !el.hasAttribute('hidden') &&
        el.classList.contains('is-active') &&
        el.getAttribute('data-buttons-shell') === 'ready'
      );
    },
    undefined,
    { timeout: 60_000 },
  );
}

/** Lime backdrop, magenta full-bleed probe after the tabs, scrolled under them. */
async function stage(
  page: Page,
  opts: { rtl?: boolean; transparentBar?: boolean } = {},
): Promise<Geometry> {
  return page.evaluate(
    async ({ probeId, rtl, transparentBar }) => {
      const html = document.documentElement;
      html.setAttribute('data-k3-motion', 'standard'); /* stuck chrome snaps */
      if (rtl) {
        html.dir = 'rtl';
        document.body.dir = 'rtl';
      }
      document.body.style.background = '#00ff00';
      const bar = document.getElementById('shell-appbar');
      if (transparentBar) bar?.setAttribute('transparent', '');
      const sticky = document.getElementById('buttons-tabs-sticky');
      const scroll = document.querySelector<HTMLElement>('.shell-scroll');
      if (!sticky || !scroll || !bar) throw new Error('shell missing');
      let probe = document.getElementById(probeId);
      if (!probe) {
        probe = document.createElement('div');
        probe.id = probeId;
        /* Full bleed (clipped by the scrollport), painted under the sticky tabs */
        probe.style.cssText =
          'height:600px;background:#ff00ff;margin-inline:-100vw;position:relative;z-index:0';
        sticky.after(probe);
      }
      const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
      const sr = scroll.getBoundingClientRect();
      scroll.scrollTop += probe.getBoundingClientRect().top - sr.top + 100;
      scroll.dispatchEvent(new Event('scroll'));
      for (let i = 0; i < 12; i += 1) await frame();
      sticky.getAnimations({ subtree: true }).forEach((a) => a.finish());
      for (let i = 0; i < 6; i += 1) await frame();
      const pill = sticky.querySelector('k3-tabs')!.getBoundingClientRect();
      const s = scroll.getBoundingClientRect();
      const gutter = scroll.offsetWidth - scroll.clientWidth;
      /* Overlay rail (96dp, inline-start) covers the scrollport edge — skip it. */
      const overlayRail =
        document.querySelector('.app')?.getAttribute('data-nav') === 'rail' && s.left < 1 ? 96 : 0;
      return {
        mode: scroll.getAttribute('data-tabs-cut'),
        cut: s.top + (parseFloat(scroll.style.getPropertyValue('--doc-cut-y')) || 0),
        barBottom: bar.getBoundingClientRect().bottom,
        left: s.left + (rtl ? gutter : overlayRail),
        right: s.right - (rtl ? overlayRail : gutter),
        pill: { left: pill.left, right: pill.right, top: pill.top },
      };
    },
    { probeId: PROBE, rtl: !!opts.rtl, transparentBar: !!opts.transparentBar },
  );
}

/** Share of probe-magenta and backdrop-lime pixels in each box of a screenshot. */
async function shares(page: Page, boxes: readonly Box[]): Promise<Share[]> {
  const png = (await page.screenshot()).toString('base64');
  return page.evaluate(
    async ({ b64, list }) => {
      const blob = await (await fetch(`data:image/png;base64,${b64}`)).blob();
      const bmp = await createImageBitmap(blob);
      const canvas = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bmp, 0, 0);
      return list.map((b) => {
        const x0 = Math.round(b.x0);
        const y0 = Math.round(b.y0);
        const w = Math.max(1, Math.round(b.x1) - x0);
        const h = Math.max(1, Math.round(b.y1) - y0);
        const d = ctx.getImageData(x0, y0, w, h).data;
        let probe = 0;
        let lime = 0;
        for (let i = 0; i < d.length; i += 4) {
          const [r, g, bl] = [d[i]!, d[i + 1]!, d[i + 2]!];
          if (r > 200 && g < 70 && bl > 200) probe += 1;
          else if (r < 70 && g > 200 && bl < 70) lime += 1;
        }
        const n = d.length / 4;
        return { probe: probe / n, lime: lime / n };
      });
    },
    { b64: png, list: boxes },
  );
}

/** Band beside the pill (above the cut), same columns below the cut, pill top half. */
function regions(g: Geometry): { band: Box[]; below: Box[]; pill: Box } {
  const inset = 6;
  const leftCol = { x0: g.left + inset, x1: g.pill.left - 10 };
  const rightCol = { x0: g.pill.right + 10, x1: g.right - inset };
  const cols = [leftCol, rightCol].filter((c) => c.x1 - c.x0 >= 4);
  return {
    band: cols.map((c) => ({ ...c, y0: g.barBottom + 2, y1: g.cut - 2 })),
    below: cols.map((c) => ({ ...c, y0: g.cut + 3, y1: g.cut + 28 })),
    pill: { x0: g.pill.left + 48, x1: g.pill.right - 48, y0: g.pill.top + 6, y1: g.cut - 6 },
  };
}

test.describe('Doc tabs cut — scrollport mask, backdrop untouched', () => {
  for (const variant of [
    { name: 'desktop LTR', width: 1280, height: 800 },
    { name: 'desktop RTL', width: 1280, height: 800, rtl: true },
    { name: 'phone', width: 390, height: 844 },
  ]) {
    test(`${variant.name}: no content above the pill middle, backdrop shows, pill whole`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: variant.width, height: variant.height });
      await page.goto('/#/buttons');
      await ready(page);
      const g = await stage(page, { rtl: variant.rtl });
      expect(g.mode).toBe('pill');
      expect(Math.abs(g.cut - (g.pill.top + 40))).toBeLessThan(2);

      const r = regions(g);
      expect(r.band.length).toBeGreaterThan(0);
      const [pill, ...rest] = await shares(page, [r.pill, ...r.band, ...r.below]);
      const band = rest.slice(0, r.band.length);
      const below = rest.slice(r.band.length);
      for (const s of band) {
        expect(s.probe).toBe(0); /* hidden content */
        expect(s.lime).toBeGreaterThan(0.95); /* backdrop, nothing painted over it */
      }
      for (const s of below) expect(s.probe).toBeGreaterThan(0.9); /* content shows */
      expect(pill!.probe).toBe(0);
      expect(pill!.lime).toBe(0); /* the pill is not masked away */
    });
  }

  test('transparent shell bar: backdrop under the bar, no content under it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#/buttons');
    await ready(page);
    const g = await stage(page, { transparentBar: true });
    expect(g.mode).toBe('pill');
    const [under] = await shares(page, [
      { x0: g.left + 220, x1: g.right - 8, y0: 4, y1: g.barBottom - 4 },
    ]);
    expect(under!.probe).toBe(0);
    expect(under!.lime).toBeGreaterThan(0.9);
  });

  test('no mask at rest, nor on pages without stuck tabs', async ({ page }) => {
    await page.goto('/#/buttons');
    await ready(page);
    expect(
      await page.evaluate(() =>
        document.querySelector('.shell-scroll')?.hasAttribute('data-tabs-cut'),
      ),
    ).toBe(false);
    await page.goto('/#/home');
    await page.waitForTimeout(500);
    expect(
      await page.evaluate(() =>
        document.querySelector('.shell-scroll')?.hasAttribute('data-tabs-cut'),
      ),
    ).toBe(false);
  });
});
