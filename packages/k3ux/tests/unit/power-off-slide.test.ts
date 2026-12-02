import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/inputs/power-off-slide.js';
import type { K3PowerOffSlide } from '../../src/components/inputs/power-off-slide.js';

describe('k3-power-off-slide', () => {
  let el: K3PowerOffSlide;

  beforeEach(async () => {
    el = document.createElement('k3-power-off-slide') as K3PowerOffSlide;
    document.body.appendChild(el);
    await el.updateComplete;
  });

  afterEach(() => {
    el.remove();
  });

  it('renders the track and thumb', async () => {
    expect(customElements.get('k3-power-off-slide')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.track')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.thumb')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.label')?.textContent).toContain('power');
  });

  it('reflects disabled and blocks power-off', async () => {
    el.disabled = true;
    await el.updateComplete;
    expect(el.hasAttribute('disabled')).toBe(true);
    const thumb = el.shadowRoot!.querySelector('.thumb') as HTMLElement;
    expect(thumb.getAttribute('aria-disabled')).toBe('true');
    expect(thumb.tabIndex).toBe(-1);

    const onOff = vi.fn();
    el.addEventListener('k3-power-off', onOff);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    expect(onOff).not.toHaveBeenCalled();
  });

  it('fires k3-power-off via keyboard End', async () => {
    const onOff = vi.fn();
    el.addEventListener('k3-power-off', onOff);
    const thumb = el.shadowRoot!.querySelector('.thumb') as HTMLElement;
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await el.updateComplete;
    expect(onOff).toHaveBeenCalledTimes(1);
  });

  it('fires k3-power-off via keyboard Enter', async () => {
    const onOff = vi.fn();
    el.addEventListener('k3-power-off', onOff);
    const thumb = el.shadowRoot!.querySelector('.thumb') as HTMLElement;
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    expect(onOff).toHaveBeenCalledTimes(1);
  });
});
