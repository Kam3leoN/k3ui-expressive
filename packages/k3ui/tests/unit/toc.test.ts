import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { init } from '../../src/index.js';
import '../../src/components/navigation/toc.js';
import type { K3Toc } from '../../src/components/navigation/toc.js';
import { parseTocItems, tocHrefToId } from '../../src/components/navigation/toc.specs.js';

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
