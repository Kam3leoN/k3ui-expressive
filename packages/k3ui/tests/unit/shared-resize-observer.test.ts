import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

describe('observeResize', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shares one ResizeObserver across elements', async () => {
    const observe = vi.fn();
    const unobserve = vi.fn();
    const RO = vi.fn(function (this: unknown, cb: ResizeObserverCallback) {
      (this as { cb: ResizeObserverCallback }).cb = cb;
      return { observe, unobserve, disconnect: vi.fn() };
    });
    vi.stubGlobal('ResizeObserver', RO);

    const { observeResize } = await import('../../src/core/shared-resize-observer.js');
    const el = document.createElement('div');
    const cb1 = vi.fn();
    const cb2 = vi.fn();
    const stop1 = observeResize(el, cb1);
    const stop2 = observeResize(el, cb2);
    expect(RO).toHaveBeenCalledTimes(1);
    expect(observe).toHaveBeenCalledTimes(1);

    stop1();
    expect(unobserve).not.toHaveBeenCalled();
    stop2();
    expect(unobserve).toHaveBeenCalledTimes(1);
  });

  it('invokes all callbacks for the same element', async () => {
    let roCb: ResizeObserverCallback | undefined;
    const observe = vi.fn();
    const unobserve = vi.fn();
    const RO = vi.fn(function (this: unknown, cb: ResizeObserverCallback) {
      roCb = cb;
      return { observe, unobserve, disconnect: vi.fn() };
    });
    vi.stubGlobal('ResizeObserver', RO);

    const { observeResize } = await import('../../src/core/shared-resize-observer.js');
    const el = document.createElement('div');
    const cb1 = vi.fn();
    const cb2 = vi.fn();
    observeResize(el, cb1);
    observeResize(el, cb2);

    const entry = { target: el } as unknown as ResizeObserverEntry;
    roCb?.([entry], {} as ResizeObserver);
    expect(cb1).toHaveBeenCalledWith(entry);
    expect(cb2).toHaveBeenCalledWith(entry);
  });

  it('unsubscribe removes only that callback', async () => {
    let roCb: ResizeObserverCallback | undefined;
    const observe = vi.fn();
    const unobserve = vi.fn();
    const RO = vi.fn(function (this: unknown, cb: ResizeObserverCallback) {
      roCb = cb;
      return { observe, unobserve, disconnect: vi.fn() };
    });
    vi.stubGlobal('ResizeObserver', RO);

    const { observeResize } = await import('../../src/core/shared-resize-observer.js');
    const el = document.createElement('div');
    const cb1 = vi.fn();
    const cb2 = vi.fn();
    const stop1 = observeResize(el, cb1);
    observeResize(el, cb2);
    stop1();

    const entry = { target: el } as unknown as ResizeObserverEntry;
    roCb?.([entry], {} as ResizeObserver);
    expect(cb1).not.toHaveBeenCalled();
    expect(cb2).toHaveBeenCalledWith(entry);
  });
});
