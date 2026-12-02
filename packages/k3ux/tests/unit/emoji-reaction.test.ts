import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/inputs/emoji-reaction.js';
import type { K3EmojiReaction } from '../../src/components/inputs/emoji-reaction.js';

const REACTIONS = JSON.stringify([
  { id: 'fire', emoji: '🔥', label: 'Fire', count: 3, reacted: false },
  { id: 'heart', emoji: '❤️', label: 'Heart', count: 1, reacted: false },
]);

describe('k3-emoji-reaction', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  async function mount(html: string): Promise<K3EmojiReaction> {
    host.innerHTML = html;
    const el = host.querySelector('k3-emoji-reaction') as K3EmojiReaction;
    await el.updateComplete;
    return el;
  }

  it('renders reaction chips', async () => {
    const el = await mount(`<k3-emoji-reaction reactions='${REACTIONS}'></k3-emoji-reaction>`);
    expect(customElements.get('k3-emoji-reaction')).toBeTruthy();
    const chips = el.shadowRoot!.querySelectorAll('.chip:not(.add)');
    expect(chips).toHaveLength(2);
    expect(chips[0]!.getAttribute('data-id')).toBe('fire');
    expect(chips[0]!.querySelector('.emoji')?.textContent).toBe('🔥');
    expect(chips[0]!.querySelector('.count')?.textContent).toBe('3');
  });

  it('click toggles reacted and fires k3-react', async () => {
    const el = await mount(`<k3-emoji-reaction reactions='${REACTIONS}'></k3-emoji-reaction>`);
    el.burst = false;
    await el.updateComplete;
    const onReact = vi.fn();
    el.addEventListener('k3-react', onReact as EventListener);

    const fire = el.shadowRoot!.querySelector('.chip[data-id="fire"]') as HTMLButtonElement;
    fire.click();
    await el.updateComplete;

    expect(onReact).toHaveBeenCalledTimes(1);
    const detail = (onReact.mock.calls[0]![0] as CustomEvent).detail;
    expect(detail).toEqual({ id: 'fire', reacted: true });
    expect(fire.getAttribute('aria-pressed')).toBe('true');

    const reactions = el.getReactions();
    expect(reactions.find((r) => r.id === 'fire')?.reacted).toBe(true);
    expect(reactions.find((r) => r.id === 'fire')?.count).toBe(4);
  });
});
