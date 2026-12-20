import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { init } from '../../src/index.js';
import '../../src/components/navigation/toc.js';
import type { K3Toc } from '../../src/components/navigation/toc.js';
import {
  buildTocRailPath,
  parseTocItems,
  pickTocActiveShape,
  tocHrefToId,
} from '../../src/components/navigation/toc.specs.js';
import {
  isTocPageTopTarget,
  nextTocStopTransition,
  spyActiveHref,
  tocProgressDash,
  tocRailPoints,
  tocRailSize,
  tocReadingProgress,
  tocScrollTop,
  tocStopMotionMs,
  tocStopVisual,
} from '../../src/components/navigation/toc.state.js';

describe('toc.specs', () => {
  it('parses items JSON with levels', () => {
    const items = parseTocItems(
      '[{"text":"A","href":"#a"},{"text":"B","href":"#b","level":2}]',
    );
    expect(items).toEqual([
      { text: 'A', href: '#a' },
      { text: 'B', href: '#b', level: 2 },
    ]);
  });

  it('tocHrefToId reads hash targets', () => {
    expect(tocHrefToId('#examples')).toBe('examples');
    expect(tocHrefToId('/docs#states')).toBe('states');
    expect(tocHrefToId('')).toBeNull();
  });

  it('draws a straight rail through every stop', () => {
    const d = buildTocRailPath([
      { x: 10, y: 8 },
      { x: 10, y: 36 },
      { x: 10, y: 64 },
      { x: 10, y: 92 },
    ]);
    expect(d).toBe('M 10.00 8.00 L 10.00 36.00 L 10.00 64.00 L 10.00 92.00');
    expect(d).not.toContain(' C ');
  });

  it('picks a non-circle active shape and avoids repeating the previous one', () => {
    const first = pickTocActiveShape(null, () => 0);
    expect(first).not.toBe('Circle');
    const second = pickTocActiveShape(first, () => 0);
    expect(second).not.toBe(first);
    expect(second).not.toBe('Circle');
  });
});

describe('toc.state', () => {
  it('rounds reading progress and clamps empty scrollports', () => {
    expect(tocReadingProgress(0, 0)).toBe(0);
    expect(tocReadingProgress(50, 100)).toBe(50);
    expect(tocReadingProgress(-10, 100)).toBe(0);
    expect(tocReadingProgress(200, 100)).toBe(100);
  });

  it('maps percent onto the progress ring dash', () => {
    const { ring, dash } = tocProgressDash(25, 8);
    expect(ring).toBeCloseTo(2 * Math.PI * 8);
    expect(dash).toBeCloseTo(ring / 4);
  });

  it('spies the last heading that crossed the marker', () => {
    expect(spyActiveHref(['#a', '#b', '#c'], [10, 40, 90], 50)).toBe('#b');
    expect(spyActiveHref(['#a', '#b'], [80, 120], 20)).toBe('#a');
    expect(spyActiveHref(['#a', '#b'], [null, 40], 10)).toBe('#a');
  });

  it('re-rolls the active shape and leaves the previous stop', () => {
    const shape = pickTocActiveShape(null, () => 0);
    const first = nextTocStopTransition(null, '#a', shape, () => 0);
    expect(first.enter).toBe(false);
    expect(first.leavingHref).toBeNull();
    expect(first.activeShape).not.toBe('Circle');
    const next = nextTocStopTransition('#a', '#b', first.activeShape, () => 0);
    expect(next.enter).toBe(true);
    expect(next.leavingHref).toBe('#a');
    expect(next.leavingShape).toBe(first.activeShape);
    expect(next.activeShape).not.toBe(first.activeShape);
    const visual = tocStopVisual('#b', '#b', '#a', next.leavingShape, next.activeShape, true);
    expect(visual).toEqual({
      active: true,
      leaving: false,
      enter: true,
      shape: next.activeShape,
    });
    expect(tocStopMotionMs(false)).toBe(350);
    expect(tocStopMotionMs(true)).toBe(0);
  });

  it('measures rail points and scroll targets', () => {
    const pts = tocRailPoints(
      { left: 0, top: 0 },
      [{ left: 5, top: 8, width: 10, height: 10 }],
    );
    expect(pts).toEqual([{ x: 10, y: 13 }]);
    expect(tocRailSize({ width: 12, height: 20 }, pts)).toEqual({ width: 20, height: 21 });
    expect(tocScrollTop(false, 120, 260, 0, 80)).toBe(300);
    expect(tocScrollTop(true, 300, 40, 0, 80)).toBe(0);
    const hero = document.createElement('div');
    hero.classList.add('doc-hero');
    expect(isTocPageTopTarget(hero)).toBe(true);
  });
});

describe('k3-toc', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({ components: [], theme: { mode: 'light' } });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('mounts items from JSON and marks sticky', async () => {
    host.innerHTML = `<k3-toc
      sticky
      items='[{"text":"Examples","href":"#ex"},{"text":"States","href":"#st","level":2}]'
    ></k3-toc>`;
    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    expect(el.hasAttribute('sticky')).toBe(true);
    const links = el.shadowRoot!.querySelectorAll('a.link');
    expect(links.length).toBe(2);
    expect(links[0]!.textContent).toContain('Examples');
    expect(links[1]!.classList.contains('link--level-2')).toBe(true);
    expect(el.shadowRoot!.querySelector('.progress')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.percent')?.textContent).toMatch(/%$/);
    expect(el.shadowRoot!.querySelector('.stop')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.stop[data-active] svg')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.stop:not([data-active]) svg')).toBeNull();
    expect(el.shadowRoot!.querySelector('.stop[data-active]')?.getAttribute('data-shape')).toBeTruthy();
    expect(
      el.shadowRoot!.querySelector('.stop[data-active]')?.getAttribute('data-shape'),
    ).not.toBe('Circle');
    const firstShape = el.shadowRoot!.querySelector('.stop[data-active]')?.getAttribute('data-shape');
    el.shadowRoot!.querySelectorAll('a.link')[1]!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    const nextShape = el.shadowRoot!.querySelector('.stop[data-active]')?.getAttribute('data-shape');
    expect(nextShape).toBeTruthy();
    expect(nextShape).not.toBe('Circle');
    expect(nextShape).not.toBe(firstShape);
    expect(el.shadowRoot!.querySelector('.stop[data-active][data-enter] svg')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.stop[data-leaving] svg')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.stop:not([data-active]):not([data-leaving]) svg')).toBeNull();
    expect(el.shadowRoot!.querySelector('.back')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.back [data-k3-icon]')?.getAttribute('data-k3-icon')).toBe(
      'arrow_upward',
    );
  });

  it('scrollToTopToc scrolls the configured root', async () => {
    host.innerHTML = `<div id="toc-top-root" style="height:80px;overflow:auto">
      <div style="height:400px"></div>
      <k3-toc scroll-root="#toc-top-root" items='[{"text":"A","href":"#a"}]'></k3-toc>
    </div>`;
    const root = host.querySelector('#toc-top-root') as HTMLElement;
    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    root.scrollTop = 120;
    root.scrollTo = ((opts?: ScrollToOptions | number) => {
      root.scrollTop = typeof opts === 'object' ? Number(opts.top ?? 0) : Number(opts ?? 0);
    }) as typeof root.scrollTo;
    el.scrollToTopToc();
    expect(root.scrollTop).toBe(0);
  });

  it('uses shared k3-focus-escape so the ring is not clipped by k3-scroll', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const tocSrc = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/toc.ts'),
      'utf8',
    );
    const escapeSrc = fs.readFileSync(
      path.resolve(__dirname, '../../src/core/focus-ring.ts'),
      'utf8',
    );
    expect(tocSrc).toContain('focusRingEscapeStyles');
    expect(tocSrc).toContain('k3-focus-escape');
    expect(escapeSrc).toMatch(/\.k3-focus-escape:focus-within\s*\{[\s\S]*?overflow:\s*visible/);
  });

  it('draws idle stops as round metro markers with a theme outline', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/toc.styles.ts'),
      'utf8',
    );
    expect(css).toMatch(
      /\.stop\s*\{[\s\S]*?border:\s*2px solid var\(--k3-sys-color-outline\)/,
    );
    expect(css).toMatch(
      /\.stop\s*\{[\s\S]*?background:\s*var\(--k3-sys-color-surface-container-highest\)/,
    );
    expect(css).toMatch(/\.stop\[data-active\][\s\S]*?border-color:\s*transparent/);
  });

  it('uses a tonal filled-card shell and emphasized percent type', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/toc.styles.ts'),
      'utf8',
    );
    expect(css).toMatch(
      /\.panel\s*\{[\s\S]*?background:\s*var\(--k3-sys-color-surface-container-highest\)/,
    );
    expect(css).toMatch(
      /\.percent\s*\{[\s\S]*?font-weight:\s*var\(--k3-sys-typescale-label-medium-emphasized-weight/,
    );
  });

  it('spins the active stop a half turn with expressive overshoot', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/toc.styles.ts'),
      'utf8',
    );
    expect(css).toContain('rotate(-180deg)');
    expect(css).toContain('rotate(180deg)');
    expect(css).toContain('--k3-sys-motion-easing-spatial-fast');
    expect(css).toContain('k3-toc-stop-in');
    expect(css).toContain('prefers-reduced-motion');
  });

  it('sets aria-current on the first item by default', async () => {
    host.innerHTML = `<k3-toc
      items='[{"text":"One","href":"#one"},{"text":"Two","href":"#two"}]'
    ></k3-toc>`;
    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    const current = el.shadowRoot!.querySelector('[aria-current="location"]');
    expect(current?.textContent).toContain('One');
  });

  it('emits k3-select when an entry is clicked', async () => {
    host.innerHTML = `<div>
      <h2 id="two">Two</h2>
      <k3-toc
        items='[{"text":"One","href":"#one"},{"text":"Two","href":"#two"}]'
      ></k3-toc>
    </div>`;
    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    const onSelect = vi.fn();
    el.addEventListener('k3-select', onSelect as EventListener);
    const anchors = el.shadowRoot!.querySelectorAll('a.link');
    (anchors[1] as HTMLAnchorElement).click();
    await el.updateComplete;
    expect(onSelect).toHaveBeenCalledTimes(1);
    const detail = (onSelect.mock.calls[0][0] as CustomEvent).detail as {
      index: number;
      item: { text: string };
    };
    expect(detail.index).toBe(1);
    expect(detail.item.text).toBe('Two');
    expect(
      el.shadowRoot!.querySelector('[aria-current="location"]')?.textContent,
    ).toContain('Two');
  });

  it('keeps aria-current on the clicked item while scroll-spy would pick an earlier section', async () => {
    host.innerHTML = `<div id="toc-scroll" style="height:120px;overflow:auto">
      <div style="height:200px"></div>
      <h2 id="api">API</h2>
      <div style="height:400px"></div>
      <h2 id="mesures">Mesures</h2>
      <div style="height:800px"></div>
      <k3-toc
        scroll-root="#toc-scroll"
        scroll-offset="80"
        items='[{"text":"API","href":"#api"},{"text":"Mesures","href":"#mesures"}]'
      ></k3-toc>
    </div>`;
    const root = host.querySelector('#toc-scroll') as HTMLElement;
    root.scrollTo = (() => {
      /* no-op — spy must not steal click selection */
    }) as typeof root.scrollTo;
    root.getBoundingClientRect = () =>
      ({ top: 0, left: 0, bottom: 120, right: 100, width: 100, height: 120 }) as DOMRect;
    const api = host.querySelector('#api') as HTMLElement;
    const mesures = host.querySelector('#mesures') as HTMLElement;
    /* Both sections sit under the marker — old spy would pick API (first) */
    api.getBoundingClientRect = () =>
      ({ top: 40, left: 0, bottom: 80, right: 100, width: 100, height: 40 }) as DOMRect;
    mesures.getBoundingClientRect = () =>
      ({ top: 84, left: 0, bottom: 124, right: 100, width: 100, height: 40 }) as DOMRect;

    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    el.shadowRoot!.querySelectorAll('a.link')[1]!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    /* Simulate IO / scroll tick that used to overwrite active → API */
    root.dispatchEvent(new Event('scroll'));
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    expect(
      el.shadowRoot!.querySelector('[aria-current="location"]')?.textContent,
    ).toContain('Mesures');
    const status = el.shadowRoot!.querySelector('[part="status"]');
    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(status?.textContent).toMatch(/Mesures/);
  });

  it('scroll-offset clears sticky chrome when activating an anchor', async () => {
    host.innerHTML = `<div id="toc-scroll" style="height:120px;overflow:auto">
      <div style="height:400px"></div>
      <h2 id="sec-a">A</h2>
      <div style="height:200px"></div>
      <h2 id="sec-b">Section B</h2>
      <div style="height:800px"></div>
      <k3-toc
        scroll-root="#toc-scroll"
        scroll-offset="80"
        items='[{"text":"A","href":"#sec-a"},{"text":"B","href":"#sec-b"}]'
      ></k3-toc>
    </div>`;
    const root = host.querySelector('#toc-scroll') as HTMLElement & {
      scrollTo: (opts: ScrollToOptions) => void;
    };
    const calls: ScrollToOptions[] = [];
    root.scrollTo = ((opts: ScrollToOptions) => {
      calls.push(opts);
    }) as typeof root.scrollTo;
    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    expect(el.scrollOffset).toBe(80);
    /* Second item applies sticky chrome offset */
    el.shadowRoot!.querySelectorAll('a.link')[1]!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    expect(calls.length).toBe(1);
    const target = host.querySelector('#sec-b')!;
    const expected =
      root.scrollTop +
      (target.getBoundingClientRect().top - root.getBoundingClientRect().top) -
      80;
    expect(calls[0]!.top).toBe(Math.max(0, expected));
  });

  it('doc-hero TOC target scrolls to absolute page top (scrollTop 0)', async () => {
    host.innerHTML = `<div id="toc-scroll" style="height:120px;overflow:auto">
      <div id="hero" class="doc-hero" style="height:200px">Hero</div>
      <div style="height:800px"></div>
      <k3-toc
        scroll-root="#toc-scroll"
        scroll-offset="80"
        items='[{"text":"Overview","href":"#hero"},{"text":"Next","href":"#hero"}]'
      ></k3-toc>
    </div>`;
    const root = host.querySelector('#toc-scroll') as HTMLElement & {
      scrollTo: (opts: ScrollToOptions) => void;
    };
    const calls: ScrollToOptions[] = [];
    root.scrollTo = ((opts: ScrollToOptions) => {
      calls.push(opts);
    }) as typeof root.scrollTo;
    root.scrollTop = 300;
    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    el.shadowRoot!.querySelector('a.link')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    expect(calls[0]!.top).toBe(0);
  });

  it('first TOC item that is not a hero still applies scroll-offset', async () => {
    host.innerHTML = `<div id="toc-scroll" style="height:120px;overflow:auto">
      <div style="height:400px">pad</div>
      <div id="sec-a" style="height:200px">A</div>
      <div id="sec-b" style="height:200px">B</div>
      <k3-toc
        scroll-root="#toc-scroll"
        scroll-offset="80"
        items='[{"text":"A","href":"#sec-a"},{"text":"B","href":"#sec-b"}]'
      ></k3-toc>
    </div>`;
    const root = host.querySelector('#toc-scroll') as HTMLElement & {
      scrollTo: (opts: ScrollToOptions) => void;
    };
    const calls: ScrollToOptions[] = [];
    root.scrollTo = ((opts: ScrollToOptions) => {
      calls.push(opts);
    }) as typeof root.scrollTo;
    /* jsdom rects are 0 — stub geometry so first item is mid-scrollport */
    root.scrollTop = 120;
    root.getBoundingClientRect = () =>
      ({ top: 0, left: 0, bottom: 120, right: 100, width: 100, height: 120 }) as DOMRect;
    const target = host.querySelector('#sec-a') as HTMLElement;
    target.getBoundingClientRect = () =>
      ({ top: 260, left: 0, bottom: 460, right: 100, width: 100, height: 200 }) as DOMRect;
    const el = host.querySelector('k3-toc') as K3Toc;
    await el.updateComplete;
    el.shadowRoot!.querySelector('a.link')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    expect(calls.length).toBe(1);
    /* 120 + (260 - 0) - 80 = 300 — must not collapse to page-top 0 */
    expect(calls[0]!.top).toBe(300);
    expect(calls[0]!.top).not.toBe(0);
  });
});
