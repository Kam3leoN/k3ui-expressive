import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/bootstrap/init.js';

describe('k3-list-item swipe-reveal', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    await init({ components: ['k3-list-item'], theme: { mode: 'light' } });
  });

  afterEach(() => host.remove());

  it('auto-enables swipe-actions when action slots are present', async () => {
    host.innerHTML = `
      <k3-list-item>
        <span slot="headline">Mail</span>
        <button slot="trailing-actions" type="button">Archive</button>
      </k3-list-item>`;
    const item = host.querySelector('k3-list-item') as HTMLElement & {
      swipeActions: boolean;
      updateComplete: Promise<boolean>;
    };
    await item.updateComplete;
    /* slot sync is microtask */
    await new Promise<void>((r) => queueMicrotask(r));
    await item.updateComplete;
    expect(item.swipeActions).toBe(true);
    expect(item.hasAttribute('data-swipe-actions') || item.swipeActions).toBe(true);
  });
});
