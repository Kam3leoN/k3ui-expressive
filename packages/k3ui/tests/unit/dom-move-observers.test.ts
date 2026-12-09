import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { init } from '../../src/index.js';

/**
 * Elements moved in the DOM run disconnectedCallback → connectedCallback, but
 * never firstUpdated again: observers created there must be re-attached on
 * reconnect (doc shells, drag-and-drop and framework reparenting move nodes).
 */
type Rec = { observed: number; disconnected: boolean };
const created: Rec[] = [];
let original: typeof ResizeObserver;

class SpyResizeObserver {
  private rec: Rec = { observed: 0, disconnected: false };
  constructor(_cb: ResizeObserverCallback) {
    created.push(this.rec);
  }
  observe(): void {
    this.rec.observed++;
  }
  unobserve(): void {}
  disconnect(): void {
    this.rec.disconnected = true;
  }
}

const live = (): number => created.filter((r) => r.observed > 0 && !r.disconnected).length;

describe('resize observers survive a DOM move', () => {
  beforeEach(async () => {
    original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = SpyResizeObserver as unknown as typeof ResizeObserver;
    created.length = 0;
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
      const before = live();
      const made = created.length;
      expect(before, 'observing after first render').toBeGreaterThan(0);
      b.append(el);
      await el.updateComplete;
      await Promise.resolve();
      /* Every observer dropped by disconnectedCallback is back. */
      expect(live(), 'observing again after the move').toBe(before);
      expect(created.length).toBeGreaterThan(made);
    });
  }
});
