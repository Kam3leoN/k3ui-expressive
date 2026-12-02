import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/animation/price-flow.js';
import type { K3PriceFlow } from '../../src/components/animation/price-flow.js';
import { PriceFlowSpecs } from '../../src/components/animation/price-flow.js';

describe('k3-price-flow', () => {
  let el: K3PriceFlow;

  beforeEach(async () => {
    el = document.createElement('k3-price-flow') as K3PriceFlow;
    document.body.appendChild(el);
    await el.updateComplete;
  });

  afterEach(() => {
    el.remove();
  });

  it('defaults to value 0 and 2 digits', async () => {
    expect(customElements.get('k3-price-flow')).toBeTruthy();
    expect(el.value).toBe(PriceFlowSpecs.defaultValue);
    expect(el.digits).toBe(PriceFlowSpecs.defaultDigits);
    expect(el.getAttribute('role')).toBe('text');
    const label = el.shadowRoot!.querySelector('.root')?.getAttribute('aria-label');
    expect(label).toBe('00');
    expect(el.shadowRoot!.querySelectorAll('.digit')).toHaveLength(2);
  });

  it('formats with padStart digits', async () => {
    el.digits = 4;
    el.value = 42;
    // `updated` writes displayNext state → second paint
    await el.updateComplete;
    await el.updateComplete;
    const label = el.shadowRoot!.querySelector('.root')?.getAttribute('aria-label');
    expect(label).toBe('0042');
    expect(el.shadowRoot!.querySelectorAll('.digit')).toHaveLength(4);
    const nextDigits = [...el.shadowRoot!.querySelectorAll('.digit-next')].map(
      (n) => n.textContent,
    );
    expect(nextDigits).toEqual(['0', '0', '4', '2']);
  });

  it('updates value display', async () => {
    el.value = 7;
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.root')?.getAttribute('aria-label')).toBe('07');

    el.value = 99;
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.root')?.getAttribute('aria-label')).toBe('99');
  });
});
