import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  TABS_CUT_ATTR,
  TABS_CUT_VARS,
  applyTabsCut,
  computeTabsCut,
  findStuckPill,
  scrollbarGutters,
  wireShellTabsCut,
  type CutRect,
} from '../../playground/shell-tabs-cut.js';

const css = fs.readFileSync(path.resolve(__dirname, '../../playground/playground.css'), 'utf8');
const app = fs.readFileSync(path.resolve(__dirname, '../../playground/app.ts'), 'utf8');

const rect = (left: number, top: number, width: number, height: number): CutRect => ({
  left,
  top,
  width,
  height,
});

/** DOMRect-like stub for getBoundingClientRect. */
function stubRect(el: Element, r: CutRect): void {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    ...r,
    x: r.left,
    y: r.top,
    right: r.left + r.width,
    bottom: r.top + r.height,
    toJSON: () => r,
  } as DOMRect);
}

/** Shell: app bar + scrollport with one doc page whose pill tabs can stick. */
function mountShell(): {
  scroll: HTMLElement;
  appBar: HTMLElement;
  page: HTMLElement;
  sticky: HTMLElement;
  pill: HTMLElement;
} {
  document.body.innerHTML = `
    <div class="shell-content">
      <k3-top-app-bar id="shell-appbar"></k3-top-app-bar>
      <div class="shell-scroll">
        <main class="main">
          <article class="comp-page" id="page-a">
            <div class="doc-page-tabs-sticky" id="a-tabs-sticky">
              <div class="doc-page-tabs-inner"><k3-tabs class="doc-page-tabs"></k3-tabs></div>
            </div>
          </article>
        </main>
      </div>
    </div>`;
  const scroll = document.querySelector<HTMLElement>('.shell-scroll')!;
  const appBar = document.getElementById('shell-appbar')!;
  const page = document.getElementById('page-a')!;
  const sticky = document.getElementById('a-tabs-sticky')!;
  const pill = sticky.querySelector<HTMLElement>('k3-tabs')!;
  stubRect(scroll, rect(96, 0, 1184, 800));
  stubRect(appBar, rect(0, 0, 1280, 64));
  /* Stuck: 64 (scroll pad) + 20 (gap), 80 tall → middle at 124 */
  stubRect(pill, rect(392, 84, 764, 80));
  pill.style.borderTopLeftRadius = '40px';
  return { scroll, appBar, page, sticky, pill };
}

const flush = async (): Promise<void> => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

describe('computeTabsCut — geometry', () => {
  const base = { pillRadius: 40, appBar: null, gutterLeft: 0, gutterRight: 0 };

  it('nothing stuck, opaque bar → no mask', () => {
    expect(computeTabsCut({ ...base, scroll: rect(96, 0, 1184, 800), pill: null })).toBeNull();
  });

  it('stuck pill → cut at its middle, hole relative to the scrollport', () => {
    const cut = computeTabsCut({
      ...base,
      scroll: rect(96, 0, 1184, 800),
      pill: rect(392, 84, 764, 80),
    });
    expect(cut).toEqual({
      cut: 124,
      pill: { x: 296, y: 84, width: 764, height: 80, radius: 40 },
      gutterLeft: 0,
      gutterRight: 0,
    });
  });

  it('follows a scrollport pushed down by a banner (rects are viewport px)', () => {
    const cut = computeTabsCut({
      ...base,
      scroll: rect(0, 56, 390, 788),
      pill: rect(20, 140, 350, 80),
    });
    expect(cut?.cut).toBe(124);
    expect(cut?.pill).toMatchObject({ x: 20, y: 84 });
  });

  it('clamps the corner radius to half the pill (stadium)', () => {
    const cut = computeTabsCut({
      ...base,
      pillRadius: 9999,
      scroll: rect(0, 0, 400, 800),
      pill: rect(20, 84, 360, 56),
    });
    expect(cut?.pill?.radius).toBe(28);
  });

  it('transparent app bar alone → band at the bar bottom, no hole', () => {
    const cut = computeTabsCut({
      ...base,
      scroll: rect(96, 0, 1184, 800),
      pill: null,
      appBar: rect(0, 0, 1280, 64),
    });
    expect(cut).toEqual({ cut: 64, pill: null, gutterLeft: 0, gutterRight: 0 });
  });

  it('transparent bar + stuck pill → the lower line wins, hole kept', () => {
    const cut = computeTabsCut({
      ...base,
      scroll: rect(96, 0, 1184, 800),
      pill: rect(392, 84, 764, 80),
      appBar: rect(0, 0, 1280, 64),
    });
    expect(cut?.cut).toBe(124);
    expect(cut?.pill).not.toBeNull();
  });

  it('keeps gutters non-negative and rounds to 1/100 px', () => {
    const cut = computeTabsCut({
      ...base,
      scroll: rect(0, 0.333, 1000, 800),
      pill: rect(10.1234, 84.5678, 500.4444, 80),
      gutterLeft: -3,
      gutterRight: 6,
    });
    expect(cut?.gutterLeft).toBe(0);
    expect(cut?.gutterRight).toBe(6);
    expect(cut?.pill?.x).toBe(10.12);
    expect(cut?.cut).toBe(124.23);
  });
});

describe('scrollbarGutters', () => {
  const sized = (offsetWidth: number, clientWidth: number, clientLeft: number): HTMLElement => {
    const el = document.createElement('div');
    Object.defineProperty(el, 'offsetWidth', { value: offsetWidth });
    Object.defineProperty(el, 'clientWidth', { value: clientWidth });
    Object.defineProperty(el, 'clientLeft', { value: clientLeft });
    document.body.append(el);
    return el;
  };

  it('end-side scrollbar (LTR)', () => {
    expect(scrollbarGutters(sized(1184, 1178, 0))).toEqual({ left: 0, right: 6 });
  });

  it('start-side scrollbar shows in clientLeft (RTL)', () => {
    expect(scrollbarGutters(sized(1184, 1178, 6))).toEqual({ left: 6, right: 0 });
  });

  it('overlay scrollbars take no gutter', () => {
    expect(scrollbarGutters(sized(1184, 1184, 0))).toEqual({ left: 0, right: 0 });
  });
});

describe('findStuckPill', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('only the stuck tabs of a shown page', () => {
    const { scroll, sticky, page } = mountShell();
    expect(findStuckPill(scroll)).toBeNull();
    sticky.setAttribute('data-stuck', '');
    expect(findStuckPill(scroll)?.tagName).toBe('K3-TABS');
    page.hidden = true;
    expect(findStuckPill(scroll)).toBeNull();
  });
});

describe('applyTabsCut', () => {
  afterEach(() => document.body.replaceChildren());

  it('writes px vars + mode, then clears everything', () => {
    const el = document.createElement('div');
    applyTabsCut(el, {
      cut: 124,
      pill: { x: 296, y: 84, width: 764, height: 80, radius: 40 },
      gutterLeft: 0,
      gutterRight: 6,
    });
    expect(el.getAttribute(TABS_CUT_ATTR)).toBe('pill');
    expect(el.style.getPropertyValue('--doc-cut-y')).toBe('124px');
    expect(el.style.getPropertyValue('--doc-cut-pill-w')).toBe('764px');
    expect(el.style.getPropertyValue('--doc-cut-gutter-r')).toBe('6px');

    applyTabsCut(el, { cut: 64, pill: null, gutterLeft: 0, gutterRight: 0 });
    expect(el.getAttribute(TABS_CUT_ATTR)).toBe('band');
    expect(el.style.getPropertyValue('--doc-cut-pill-x')).toBe('');

    applyTabsCut(el, null);
    expect(el.hasAttribute(TABS_CUT_ATTR)).toBe(false);
    for (const name of TABS_CUT_VARS) expect(el.style.getPropertyValue(name)).toBe('');
  });
});

describe('wireShellTabsCut — live', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
    document.documentElement.removeAttribute('dir');
  });

  it('masks while the shown page tabs are stuck, unmasks otherwise', async () => {
    const { scroll, appBar, sticky, page } = mountShell();
    const handle = wireShellTabsCut(scroll, appBar);
    expect(handle).not.toBeNull();
    expect(scroll.hasAttribute(TABS_CUT_ATTR)).toBe(false);

    sticky.setAttribute('data-stuck', '');
    await flush();
    expect(scroll.getAttribute(TABS_CUT_ATTR)).toBe('pill');
    expect(scroll.style.getPropertyValue('--doc-cut-y')).toBe('124px');
    expect(scroll.style.getPropertyValue('--doc-cut-pill-x')).toBe('296px');
    expect(scroll.style.getPropertyValue('--doc-cut-pill-r')).toBe('40px');

    page.hidden = true;
    await flush();
    expect(scroll.hasAttribute(TABS_CUT_ATTR)).toBe(false);

    page.hidden = false;
    await flush();
    sticky.removeAttribute('data-stuck');
    await flush();
    expect(scroll.hasAttribute(TABS_CUT_ATTR)).toBe(false);
    handle?.disconnect();
  });

  it('transparent shell bar cuts under it even before tabs stick', async () => {
    const { scroll, appBar } = mountShell();
    const handle = wireShellTabsCut(scroll, appBar);
    appBar.setAttribute('transparent', '');
    await flush();
    expect(scroll.getAttribute(TABS_CUT_ATTR)).toBe('band');
    expect(scroll.style.getPropertyValue('--doc-cut-y')).toBe('64px');
    appBar.removeAttribute('transparent');
    await flush();
    expect(scroll.hasAttribute(TABS_CUT_ATTR)).toBe(false);
    handle?.disconnect();
  });

  it('re-measures when the writing direction flips (pill moves)', async () => {
    const { scroll, appBar, sticky, pill } = mountShell();
    const handle = wireShellTabsCut(scroll, appBar);
    sticky.setAttribute('data-stuck', '');
    await flush();
    expect(scroll.style.getPropertyValue('--doc-cut-pill-x')).toBe('296px');
    stubRect(pill, rect(316, 84, 764, 80));
    document.documentElement.setAttribute('dir', 'rtl');
    await flush();
    expect(scroll.style.getPropertyValue('--doc-cut-pill-x')).toBe('220px');
    handle?.disconnect();
  });

  it('is idempotent and disconnect removes the mask', async () => {
    const { scroll, appBar, sticky } = mountShell();
    const a = wireShellTabsCut(scroll, appBar);
    const b = wireShellTabsCut(scroll, appBar);
    expect(b).toBe(a);
    sticky.setAttribute('data-stuck', '');
    await flush();
    expect(scroll.hasAttribute(TABS_CUT_ATTR)).toBe(true);
    a?.disconnect();
    expect(scroll.hasAttribute(TABS_CUT_ATTR)).toBe(false);
    expect(scroll.style.getPropertyValue('--doc-cut-y')).toBe('');
    /* Re-wire after disconnect is a fresh handle. */
    const c = wireShellTabsCut(scroll, appBar);
    expect(c).not.toBe(a);
    c?.disconnect();
  });

  it('no scrollport → null', () => {
    expect(wireShellTabsCut(null, null)).toBeNull();
  });
});

describe('playground wiring + CSS contract', () => {
  it('app boot wires the cut once', () => {
    expect(app).toContain("import { wireShellTabsCut } from './shell-tabs-cut.js';");
    expect(app).toMatch(/wireShellTabsCut\(\);/);
  });

  it('masks .shell-scroll: band + gutters, and pill hole (2 bars + 4 discs)', () => {
    const band = css.match(/\.shell-scroll\[data-tabs-cut='band'\]\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
    const pill = css.match(/\.shell-scroll\[data-tabs-cut='pill'\]\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
    expect(band).toMatch(/mask-image:/);
    expect(band).toMatch(/var\(--doc-cut-y/);
    expect(band).toMatch(/var\(--doc-cut-gutter-r/);
    expect(pill.match(/radial-gradient\(circle var\(--_r\)/g)?.length).toBe(4);
    expect(pill).toMatch(/max\(0px, var\(--_w\) - 2 \* var\(--_r\)\)/);
    expect(css).toMatch(/\.shell-scroll\[data-tabs-cut\]\s*\{[^}]*mask-repeat:\s*no-repeat/);
  });

  it('nothing painted over the page: no skirt fill, the band only keeps clicks', () => {
    const before = css.match(/\.doc-page-tabs-sticky::before\s*\{[^}]*\}/)?.[0] ?? '';
    expect(before).not.toMatch(/background/);
    expect(before).toMatch(/pointer-events:\s*none/);
    expect(css).toMatch(
      /\.doc-page-tabs-sticky\[data-stuck\]::before\s*\{[^}]*pointer-events:\s*auto/,
    );
    expect(css).not.toMatch(/--doc-tabs-stuck-skirt-h/);
  });

  it('transparent shell bar lets the backdrop through', () => {
    expect(css).toMatch(
      /k3-top-app-bar\.shell-appbar\[transparent\]\s*\{[^}]*background:\s*transparent/,
    );
  });

  it('stuck pill elevation fades in under the middle (no hard stop at the cut)', () => {
    expect(css).toMatch(/@supports \(mask-clip: no-clip\)/);
    expect(css).toMatch(
      /\.shell-scroll\[data-tabs-cut='pill'\] \.doc-page-tabs-sticky\[data-stuck\] k3-tabs\.doc-page-tabs\s*\{[^}]*mask-clip:\s*border-box,\s*no-clip/,
    );
  });
});
