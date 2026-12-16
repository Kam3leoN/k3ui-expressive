import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { init } from '../../src/index.js';

/**
 * Elements moved in the DOM run disconnectedCallback → connectedCallback, but
 * never firstUpdated again: shared observeResize subscriptions must be
 * re-attached on reconnect (doc shells, drag-and-drop, framework reparenting).
 *
 * With a single shared ResizeObserver, we spy observe/unobserve counts rather
 * than expecting a new observer instance per host.
 */
type SpyRec = {
  observeCalls: number;
  unobserveCalls: number;
};

let spy: SpyRec;
let original: typeof ResizeObserver;

class SpyResizeObserver {
  constructor(_cb: ResizeObserverCallback) {}
  observe(): void {
    spy.observeCalls++;
  }
  unobserve(): void {
    spy.unobserveCalls++;
  }
  disconnect(): void {}
}

describe('resize observers survive a DOM move', () => {
  beforeEach(async () => {
    spy = { observeCalls: 0, unobserveCalls: 0 };
    original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = SpyResizeObserver as unknown as typeof ResizeObserver;
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-tabs', 'k3-carousel', 'k3-quote', 'k3-codeblock'],
      theme: { mode: 'light' },
    });
  });

  afterEach(() => {
    globalThis.ResizeObserver = original;
    document.body.replaceChildren();
  });

  for (const [tag, markup] of [
    ['k3-tabs', '<k3-tabs labels="One,Two"></k3-tabs>'],
    ['k3-carousel', '<k3-carousel><div>A</div><div>B</div></k3-carousel>'],
    ['k3-quote', '<k3-quote><span slot="name">Ada</span>Quote</k3-quote>'],
    ['k3-codeblock', '<k3-codeblock language="html" code="&lt;p&gt;Hi&lt;/p&gt;"></k3-codeblock>'],
  ] as const) {
    it(`${tag} re-observes after being moved`, async () => {
      const a = document.createElement('div');
      const b = document.createElement('div');
      document.body.append(a, b);
      a.innerHTML = markup;
      const el = a.firstElementChild as HTMLElement & { updateComplete: Promise<unknown> };
      await el.updateComplete;
      await Promise.resolve();
      const observedAfterMount = spy.observeCalls;
      expect(observedAfterMount, 'observing after first render').toBeGreaterThan(0);

      b.append(el);
      await el.updateComplete;
      await Promise.resolve();

      /* Disconnect unobserves; reconnect observes again on the shared observer. */
      expect(spy.unobserveCalls, 'unobserve on disconnect').toBeGreaterThan(0);
      expect(spy.observeCalls, 'observe again after the move').toBeGreaterThan(observedAfterMount);
    });
  }
});
