import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { catalog } from '../../src/registry/catalog.js';
import '../../src/components/inputs/date-field.js';
import type { K3DateField } from '../../src/components/inputs/date-field.js';

describe('k3-date-field', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('is registered in the lazy catalog', () => {
    expect(catalog.some((c) => c.tag === 'k3-date-field')).toBe(true);
  });

  it('commits ISO value when all segments are complete', async () => {
    host.innerHTML = `<k3-date-field label="Date" name="d"></k3-date-field>`;
    const el = host.querySelector('k3-date-field') as K3DateField;
    await el.updateComplete;

    const day = el.shadowRoot!.querySelector('[part="day"]') as HTMLInputElement;
    const month = el.shadowRoot!.querySelector('[part="month"]') as HTMLInputElement;
    const year = el.shadowRoot!.querySelector('[part="year"]') as HTMLInputElement;

    day.value = '15';
    day.dispatchEvent(new Event('input', { bubbles: true }));
    month.value = '06';
    month.dispatchEvent(new Event('input', { bubbles: true }));
    year.value = '2024';
    year.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;

    expect(el.value).toBe('2024-06-15');
  });

  it('forwards aria-describedby onto the group', async () => {
    host.innerHTML = `<k3-date-field aria-describedby="hint" label="Date"></k3-date-field>`;
    const el = host.querySelector('k3-date-field') as K3DateField;
    await el.updateComplete;
    const group = el.shadowRoot!.querySelector('[part="container"]');
    expect(group?.getAttribute('aria-describedby')).toBe('hint');
  });
});