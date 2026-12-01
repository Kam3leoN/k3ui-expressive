import fs from 'node:fs';
import path from 'node:path';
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

  it('documents swipe-to-reveal on the Lists playground page', () => {
    const root = path.resolve(__dirname, '../..');
    const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
    expect(html).toContain('slot="trailing-actions"');
    expect(html).toContain('slot="leading-actions"');
    expect(html).toContain('id="list-swipe-reveal-trailing"');
    expect(html).toContain('data-i18n="doc.list.option.swipe-reveal"');
    const css = fs.readFileSync(
      path.join(root, 'src/components/containment/list-item.styles.ts'),
      'utf8',
    );
    expect(css).toMatch(/\.swipe-actions\s+::slotted\(k3-icon-button\)/);
  });
});
