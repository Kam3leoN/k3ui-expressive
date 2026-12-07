import { afterEach, describe, expect, it, vi } from 'vitest';
import { revealActiveDocTab } from '../../playground/doc-tabs-reveal.js';

function mockTablist(opts: {
  scrollWidth: number;
  clientWidth: number;
  activeLeft: number;
  activeRight: number;
  rowLeft?: number;
  rowRight?: number;
}): { tabs: HTMLElement; row: HTMLElement; scrollLeftSets: number[] } {
  const scrollLeftSets: number[] = [];
  let scrollLeft = 0;
  const row = {
    scrollWidth: opts.scrollWidth,
    clientWidth: opts.clientWidth,
    get scrollLeft() {
      return scrollLeft;
    },
    set scrollLeft(v: number) {
      scrollLeft = v;
      scrollLeftSets.push(v);
    },
    getBoundingClientRect: () => ({
      left: opts.rowLeft ?? 0,
      right: opts.rowRight ?? opts.clientWidth,
      top: 0,
      bottom: 40,
      width: opts.clientWidth,
      height: 40,
      x: opts.rowLeft ?? 0,
      y: 0,
      toJSON: () => ({}),
    }),
  } as unknown as HTMLElement;

  const active = {
    getBoundingClientRect: () => ({
      left: opts.activeLeft,
      right: opts.activeRight,
      top: 0,
      bottom: 40,
      width: opts.activeRight - opts.activeLeft,
      height: 40,
      x: opts.activeLeft,
      y: 0,
      toJSON: () => ({}),
    }),
  } as unknown as HTMLElement;

  const shadowRoot = {
    querySelector(sel: string) {
      if (sel.includes('tablist')) return row;
      if (sel.includes('aria-selected')) return active;
      return null;
    },
  };

  const tabs = {
    shadowRoot,
    updateComplete: Promise.resolve(),
  } as unknown as HTMLElement;

  return { tabs, row, scrollLeftSets };
}

describe('revealActiveDocTab', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is a no-op when tabs is null', () => {
    expect(() => revealActiveDocTab(null)).not.toThrow();
  });

  it('does not scroll when the tablist fits', async () => {
    const { tabs, scrollLeftSets } = mockTablist({
      scrollWidth: 400,
      clientWidth: 400,
      activeLeft: 10,
      activeRight: 90,
    });
    revealActiveDocTab(tabs);
    await Promise.resolve();
    await Promise.resolve();
    expect(scrollLeftSets).toEqual([]);
  });

  it('scrolls right when the active tab overflows the end', async () => {
    const { tabs, scrollLeftSets } = mockTablist({
      scrollWidth: 800,
      clientWidth: 320,
      rowLeft: 0,
      rowRight: 320,
      activeLeft: 300,
      activeRight: 420,
    });
    revealActiveDocTab(tabs);
    await Promise.resolve();
    await Promise.resolve();
    expect(scrollLeftSets.length).toBe(1);
    expect(scrollLeftSets[0]).toBeGreaterThan(0);
  });

  it('scrolls left when the active tab overflows the start', async () => {
    const { tabs, scrollLeftSets } = mockTablist({
      scrollWidth: 800,
      clientWidth: 320,
      rowLeft: 100,
      rowRight: 420,
      activeLeft: 40,
      activeRight: 120,
    });
    revealActiveDocTab(tabs);
    await Promise.resolve();
    await Promise.resolve();
    expect(scrollLeftSets.length).toBe(1);
    expect(scrollLeftSets[0]).toBeLessThan(0);
  });
});
