import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { catalog } from '../../src/registry/catalog.js';
import '../../src/components/navigation/slide-group.js';
import type { K3SlideGroup } from '../../src/components/navigation/slide-group.js';

describe('k3-slide-group', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('is registered in the lazy catalog', () => {
    expect(catalog.some((c) => c.tag === 'k3-slide-group')).toBe(true);
  });

  it('renders a horizontal k3-scroll track and slotted children', async () => {
    host.innerHTML = `<k3-slide-group label="Filters">
      <button type="button">One</button>
      <button type="button">Two</button>
    </k3-slide-group>`;
    const el = host.querySelector('k3-slide-group') as K3SlideGroup;
    await el.updateComplete;

    const track = el.shadowRoot!.querySelector('.track');
    expect(track?.classList.contains('k3-scroll')).toBe(true);
    expect(track?.classList.contains('k3-scroll--x')).toBe(true);
    expect(el.querySelectorAll('button').length).toBe(2);

    const region = el.shadowRoot!.querySelector('[role="region"]');
    expect(region?.getAttribute('aria-label')).toBe('Filters');
  });

  it('exposes slidePrev / slideNext that scroll by ~80% clientWidth', async () => {
    host.innerHTML = `<k3-slide-group label="Filters" style="width:120px">
      <span style="display:inline-block;width:200px">A</span>
      <span style="display:inline-block;width:200px">B</span>
    </k3-slide-group>`;
    const el = host.querySelector('k3-slide-group') as K3SlideGroup;
    await el.updateComplete;

    const track = el.shadowRoot!.querySelector('.track') as HTMLElement;
    Object.defineProperty(track, 'clientWidth', { configurable: true, get: () => 100 });
    Object.defineProperty(track, 'scrollWidth', { configurable: true, get: () => 400 });
    Object.defineProperty(track, 'scrollLeft', {
      configurable: true,
      get: () => mockLeft,
      set: (v: number) => {
        mockLeft = v;
      },
    });
    let mockLeft = 0;
    const scrollBy = vi.fn((opts: ScrollToOptions) => {
      mockLeft += opts.left ?? 0;
    });
    track.scrollBy = scrollBy as typeof track.scrollBy;

    el.updateOverflow();
    await el.updateComplete;

    el.slideNext();
    expect(scrollBy).toHaveBeenCalledWith(
      expect.objectContaining({ left: 80 }),
    );

    el.slidePrev();
    expect(scrollBy).toHaveBeenCalledWith(
      expect.objectContaining({ left: -80 }),
    );
  });

  it('hides nav buttons when content does not overflow', async () => {
    host.innerHTML = `<k3-slide-group label="Filters">
      <span>Only</span>
    </k3-slide-group>`;
    const el = host.querySelector('k3-slide-group') as K3SlideGroup;
    await el.updateComplete;

    const track = el.shadowRoot!.querySelector('.track') as HTMLElement;
    Object.defineProperty(track, 'clientWidth', { configurable: true, get: () => 200 });
    Object.defineProperty(track, 'scrollWidth', { configurable: true, get: () => 100 });
    Object.defineProperty(track, 'scrollLeft', { configurable: true, get: () => 0 });
    el.updateOverflow();
    await el.updateComplete;

    const prev = el.shadowRoot!.querySelector('.prev') as HTMLElement;
    const next = el.shadowRoot!.querySelector('.next') as HTMLElement;
    expect(prev.hasAttribute('hidden')).toBe(true);
    expect(next.hasAttribute('hidden')).toBe(true);
  });
});
