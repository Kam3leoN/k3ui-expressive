import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/animation/cards/photo-stack.js';
import type { K3PhotoStack } from '../../src/components/animation/cards/photo-stack.js';

const PHOTOS = JSON.stringify([
  { id: 'a', src: '/a.jpg', alt: 'A', name: 'Ada' },
  { id: 'b', src: '/b.jpg', alt: 'B', name: 'Bea' },
  { id: 'c', src: '/c.jpg', alt: 'C', name: 'Cy' },
]);

describe('k3-photo-stack', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  async function mount(html: string): Promise<K3PhotoStack> {
    host.innerHTML = html;
    const el = host.querySelector('k3-photo-stack') as K3PhotoStack;
    await el.updateComplete;
    return el;
  }

  it('parses photos JSON and renders cards', async () => {
    const el = await mount(`<k3-photo-stack photos='${PHOTOS}'></k3-photo-stack>`);
    expect(customElements.get('k3-photo-stack')).toBeTruthy();
    const cards = el.shadowRoot!.querySelectorAll('.card');
    expect(cards).toHaveLength(3);
    const imgs = [...el.shadowRoot!.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(imgs).toEqual(['/a.jpg', '/b.jpg', '/c.jpg']);
    expect(el.shadowRoot!.querySelector('.card.is-front')).toBeTruthy();
  });

  it('cycles on click and fires k3-cycle', async () => {
    const el = await mount(`<k3-photo-stack photos='${PHOTOS}'></k3-photo-stack>`);
    const onCycle = vi.fn();
    el.addEventListener('k3-cycle', onCycle as EventListener);

    (el.shadowRoot!.querySelector('.card.is-front') as HTMLElement).click();
    await el.updateComplete;

    expect(onCycle).toHaveBeenCalledTimes(1);
    const detail = (onCycle.mock.calls[0]![0] as CustomEvent).detail;
    expect(detail.order).toEqual(['b', 'c', 'a']);

    const frontImg = el.shadowRoot!.querySelector('.card.is-front img') as HTMLImageElement;
    expect(frontImg.getAttribute('src')).toBe('/b.jpg');
  });
});
