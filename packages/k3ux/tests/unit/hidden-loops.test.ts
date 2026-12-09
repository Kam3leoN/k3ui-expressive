/**
 * Continuous loops must stop burning frames while their host is hidden
 * (inactive doc page, off-screen, background tab).
 */
import { describe, it, expect, beforeEach, afterEach, vi, type MockInstance } from 'vitest';

type IOCallback = (records: Array<{ target: Element; isIntersecting: boolean }>) => void;

/** Minimal IntersectionObserver we can drive by hand. */
class FakeIO {
  static last: FakeIO | null = null;
  readonly targets = new Set<Element>();
  constructor(private readonly cb: IOCallback) {
    FakeIO.last = this;
  }
  observe(el: Element): void {
    this.targets.add(el);
  }
  unobserve(el: Element): void {
    this.targets.delete(el);
  }
  disconnect(): void {
    this.targets.clear();
  }
  report(el: Element, isIntersecting: boolean): void {
    this.cb([{ target: el, isIntersecting }]);
  }
}

describe('hidden hosts do not keep rAF loops alive', () => {
  let host: HTMLElement;
  let rafSpy: MockInstance<(callback: FrameRequestCallback) => number>;

  beforeEach(async () => {
    vi.stubGlobal('IntersectionObserver', FakeIO);
    /* Fake timers also fake requestAnimationFrame — spy on that one. */
    vi.useFakeTimers();
    rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    window.K3UI_MANUAL = true;
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
    vi.restoreAllMocks();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('k3-countdown ticks once a second (no rAF) while not visible, per frame again when shown', async () => {
    await import('../../src/components/feedback/countdown.js');
    const el = document.createElement('k3-countdown') as HTMLElement & {
      start: () => void;
      updateComplete: Promise<unknown>;
    };
    el.setAttribute('time', '60000');
    host.append(el);
    await el.updateComplete;
    el.start();
    FakeIO.last!.report(el, false);
    await vi.advanceTimersByTimeAsync(0);
    rafSpy.mockClear();
    const changes: number[] = [];
    el.addEventListener('k3-change', (e) =>
      changes.push((e as CustomEvent<{ remaining: number }>).detail.remaining),
    );
    await vi.advanceTimersByTimeAsync(3000);
    expect(rafSpy).not.toHaveBeenCalled();
    /* Still counting down (events keep flowing, ~1 per second). */
    expect(changes.length).toBeGreaterThanOrEqual(2);
    expect(changes.length).toBeLessThanOrEqual(4);

    FakeIO.last!.report(el, true);
    await vi.advanceTimersByTimeAsync(0);
    expect(rafSpy).toHaveBeenCalled();
  });

  it('k3-power-off-slide stops its label shimmer while hidden', async () => {
    await import('../../src/components/inputs/power-off-slide.js');
    const el = document.createElement('k3-power-off-slide') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    host.append(el);
    await el.updateComplete;
    FakeIO.last!.report(el, false);
    await vi.advanceTimersByTimeAsync(0);
    rafSpy.mockClear();
    await vi.advanceTimersByTimeAsync(500);
    expect(rafSpy).not.toHaveBeenCalled();
    FakeIO.last!.report(el, true);
    await vi.advanceTimersByTimeAsync(0);
    expect(rafSpy).toHaveBeenCalled();
  });
});
