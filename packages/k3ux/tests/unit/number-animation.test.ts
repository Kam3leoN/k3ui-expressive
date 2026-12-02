import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/animation/number-animation.js';
import type { K3NumberAnimation } from '../../src/components/animation/number-animation.js';

const AVATARS = JSON.stringify([
  { src: '/a.png', alt: 'A' },
  { src: '/b.png', alt: 'B', href: 'https://example.com/b' },
]);

describe('k3-number-animation', () => {
  let host: HTMLElement;

  beforeEach(() => {
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
    document.documentElement.removeAttribute('data-k3-reduce-motion');
  });

  async function mount(html: string): Promise<K3NumberAnimation> {
    host.innerHTML = html;
    const el = host.querySelector('k3-number-animation') as K3NumberAnimation;
    await el.updateComplete;
    return el;
  }

  it('displays value immediately under reduced motion', async () => {
    const el = await mount(
      `<k3-number-animation value="1280" label="stars"></k3-number-animation>`,
    );
    expect(customElements.get('k3-number-animation')).toBeTruthy();
    expect(el.getDisplayValue()).toBe(1280);
    const shown = el.shadowRoot!.querySelector('.value')?.textContent ?? '';
    expect(shown.replace(/[^\d]/g, '')).toBe('1280');
    expect(el.shadowRoot!.querySelector('.label')?.textContent).toBe('stars');
  });

  it('parses avatars JSON', async () => {
    const el = await mount(
      `<k3-number-animation value="10" avatars='${AVATARS}' show-avatars></k3-number-animation>`,
    );
    await el.updateComplete;
    const imgs = el.shadowRoot!.querySelectorAll('.avatars img');
    expect(imgs).toHaveLength(2);
    expect(imgs[0]!.getAttribute('src')).toBe('/a.png');
    expect(imgs[0]!.getAttribute('alt')).toBe('A');
    const link = el.shadowRoot!.querySelector('.avatar-link') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('https://example.com/b');
  });
});
