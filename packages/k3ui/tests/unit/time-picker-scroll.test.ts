import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { K3TimePickerScroll } from '../../src/components/pickers/time-picker-scroll.js';
import type { K3ScrollWheel } from '../../src/components/pickers/scroll-wheel.js';

describe('k3-time-picker-scroll', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    await import('../../src/components/pickers/time-picker-scroll.js');
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => host.remove());

  it('renders hour and minute scroll wheels with visible labels', async () => {
    host.innerHTML = `<k3-time-picker-scroll format="12" hour="9" minute="45"></k3-time-picker-scroll>`;
    const el = host.querySelector('k3-time-picker-scroll') as K3TimePickerScroll;
    await el.updateComplete;
    await customElements.whenDefined('k3-scroll-wheel');
    const wheels = [
      ...el.shadowRoot!.querySelectorAll('k3-scroll-wheel'),
    ] as K3ScrollWheel[];
    expect(wheels.length).toBeGreaterThanOrEqual(2);
    await Promise.all(wheels.map((w) => w.updateComplete));
    expect(wheels[0]!.getValue()).toBe('09');
    expect(wheels[1]!.getValue()).toBe('45');
    const items = wheels[0]!.shadowRoot!.querySelectorAll('.item');
    expect(items.length).toBeGreaterThan(0);
    expect((items[0] as HTMLElement).textContent?.trim().length).toBeGreaterThan(0);
  });
});
