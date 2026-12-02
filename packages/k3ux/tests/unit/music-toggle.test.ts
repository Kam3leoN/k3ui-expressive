import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/media/music-toggle.js';
import type { K3MusicToggle } from '../../src/components/media/music-toggle.js';

describe('k3-music-toggle', () => {
  let el: K3MusicToggle;

  beforeEach(async () => {
    el = document.createElement('k3-music-toggle') as K3MusicToggle;
    el.title = 'Night Drive';
    el.artist = 'K3';
    document.body.appendChild(el);
    await el.updateComplete;
  });

  afterEach(() => {
    el.remove();
  });

  it('registers paused by default', async () => {
    expect(customElements.get('k3-music-toggle')).toBeTruthy();
    expect(el.playing).toBe(false);
    const btn = el.shadowRoot!.querySelector('.center') as HTMLButtonElement;
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.getAttribute('aria-label')).toBe('Play');
  });

  it('toggle playing fires k3-playing-change', async () => {
    const onChange = vi.fn();
    el.addEventListener('k3-playing-change', onChange as EventListener);

    (el.shadowRoot!.querySelector('.center') as HTMLButtonElement).click();
    await el.updateComplete;

    expect(el.playing).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((onChange.mock.calls[0]![0] as CustomEvent).detail).toEqual({ playing: true });

    el.toggle();
    await el.updateComplete;
    expect(el.playing).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect((onChange.mock.calls[1]![0] as CustomEvent).detail).toEqual({ playing: false });
  });
});
