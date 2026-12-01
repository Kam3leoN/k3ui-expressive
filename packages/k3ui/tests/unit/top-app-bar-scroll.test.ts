import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/bootstrap/init.js';

describe('k3-top-app-bar scroll + search', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    await init({ components: ['k3-top-app-bar'], theme: { mode: 'light' } });
  });

  afterEach(() => host.remove());

  it('exposes scrolled and search slot', async () => {
    host.innerHTML = `
      <k3-top-app-bar scroll-target="off">
        <span slot="headline">Title</span>
        <k3-search slot="search"></k3-search>
      </k3-top-app-bar>`;
    const bar = host.querySelector('k3-top-app-bar') as HTMLElement & {
      scrolled: boolean;
      updateComplete: Promise<boolean>;
    };
    await bar.updateComplete;
    await customElements.whenDefined('k3-top-app-bar');
    bar.scrolled = true;
    await bar.updateComplete;
    expect(bar.hasAttribute('scrolled')).toBe(true);
    expect(bar.shadowRoot?.querySelector('.search.has')).toBeTruthy();
  });
});
