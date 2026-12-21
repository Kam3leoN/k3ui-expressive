import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { catalog } from '../../src/registry/catalog.js';
import '../../src/components/inputs/form-field.js';
import '../../src/components/inputs/text-field.js';
import type { K3FormField } from '../../src/components/inputs/form-field.js';

describe('k3-form-field (compatibility wrapper)', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('is registered in the lazy catalog', () => {
    expect(catalog.some((c) => c.tag === 'k3-form-field')).toBe(true);
  });

  it('renders label, supporting text, and slotted control', async () => {
    host.innerHTML = `<k3-form-field label="Email" supporting-text="Work address">
      <k3-text-field></k3-text-field>
    </k3-form-field>`;
    const el = host.querySelector('k3-form-field') as K3FormField;
    await el.updateComplete;

    const label = el.shadowRoot!.querySelector('[part="label"]');
    const supporting = el.shadowRoot!.querySelector('[part="supporting"]');
    expect(label?.textContent).toBe('Email');
    expect(supporting?.textContent?.trim()).toBe('Work address');
    expect(supporting?.getAttribute('role')).toBeNull();
    expect(el.hasAttribute('data-error')).toBe(false);
    expect(el.querySelector('k3-text-field')).toBeTruthy();
  });

  it('shows error as alert and sets data-error', async () => {
    host.innerHTML = `<k3-form-field label="Email" error="Required">
      <k3-text-field></k3-text-field>
    </k3-form-field>`;
    const el = host.querySelector('k3-form-field') as K3FormField;
    await el.updateComplete;

    const supporting = el.shadowRoot!.querySelector('[part="supporting"]');
    expect(supporting?.textContent?.trim()).toBe('Required');
    expect(supporting?.getAttribute('role')).toBe('alert');
    expect(el.hasAttribute('data-error')).toBe(true);
  });

  it('error replaces supporting-text', async () => {
    host.innerHTML = `<k3-form-field
      label="Email"
      supporting-text="Hint"
      error="Bad"
    ><k3-text-field></k3-text-field></k3-form-field>`;
    const el = host.querySelector('k3-form-field') as K3FormField;
    await el.updateComplete;
    const supporting = el.shadowRoot!.querySelector('[part="supporting"]');
    expect(supporting?.textContent?.trim()).toBe('Bad');
  });
});
