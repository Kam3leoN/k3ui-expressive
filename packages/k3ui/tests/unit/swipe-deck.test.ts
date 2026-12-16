import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/animation/cards/swipe-deck.js';
import type { K3SwipeDeck } from '../../src/components/animation/cards/swipe-deck.js';

const ITEMS = JSON.stringify([
  { id: '1', title: 'Alpha', body: 'First' },
  { id: '2', title: 'Beta', body: 'Second' },
  { id: '3', title: 'Gamma', body: 'Third' },
]);

describe('k3-swipe-deck', () => {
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

  async function mount(html: string): Promise<K3SwipeDeck> {
    host.innerHTML = html;
    const el = host.querySelector('k3-swipe-deck') as K3SwipeDeck;
    await el.updateComplete;
    return el;
  }

  it('renders items', async () => {
    const el = await mount(`<k3-swipe-deck items='${ITEMS}'></k3-swipe-deck>`);
    expect(customElements.get('k3-swipe-deck')).toBeTruthy();
    const cards = el.shadowRoot!.querySelectorAll('.card');
    expect(cards.length).toBeGreaterThanOrEqual(1);
    expect(el.shadowRoot!.querySelector('.card.is-front')?.getAttribute('data-id')).toBe('1');
    expect(el.shadowRoot!.querySelector('.title')?.textContent).toBe('Alpha');
  });

  it('swipeLeft / swipeRight fire k3-swipe', async () => {
    const el = await mount(`<k3-swipe-deck items='${ITEMS}'></k3-swipe-deck>`);
    const onSwipe = vi.fn();
    el.addEventListener('k3-swipe', onSwipe as EventListener);

    el.swipeLeft();
    await el.updateComplete;
    expect(onSwipe).toHaveBeenCalledTimes(1);
    expect((onSwipe.mock.calls[0]![0] as CustomEvent).detail).toEqual({
      id: '1',
      direction: 'left',
    });

    el.swipeRight();
    await el.updateComplete;
    expect(onSwipe).toHaveBeenCalledTimes(2);
    expect((onSwipe.mock.calls[1]![0] as CustomEvent).detail).toEqual({
      id: '2',
      direction: 'right',
    });

    expect(el.shadowRoot!.querySelector('.card.is-front')?.getAttribute('data-id')).toBe('3');
  });

  it('reset restores the full queue', async () => {
    const el = await mount(`<k3-swipe-deck items='${ITEMS}'></k3-swipe-deck>`);
    el.swipeLeft();
    el.swipeLeft();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.card.is-front')?.getAttribute('data-id')).toBe('3');

    el.reset();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.card.is-front')?.getAttribute('data-id')).toBe('1');
    expect(el.shadowRoot!.querySelectorAll('.card').length).toBeGreaterThanOrEqual(1);
  });
});
