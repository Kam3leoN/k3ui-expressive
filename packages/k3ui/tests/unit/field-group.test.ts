import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { catalog } from '../../src/registry/catalog.js';
import '../../src/components/inputs/field-group.js';
import '../../src/components/inputs/field-row.js';
import '../../src/components/inputs/text-field.js';
import type { K3FieldGroup } from '../../src/components/inputs/field-group.js';
import type { K3FieldRow } from '../../src/components/inputs/field-row.js';
import type { K3TextField } from '../../src/components/inputs/text-field.js';

describe('k3-field-group', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('is registered in the lazy catalog', () => {
    expect(catalog.some((c) => c.tag === 'k3-field-group')).toBe(true);
    expect(catalog.some((c) => c.tag === 'k3-field-row')).toBe(true);
  });

  it('renders a fieldset legend and slotted fields', async () => {
    host.innerHTML = `<k3-field-group label="Account">
      <k3-text-field label="Email"></k3-text-field>
      <k3-text-field label="Password" type="password"></k3-text-field>
    </k3-field-group>`;
    const el = host.querySelector('k3-field-group') as K3FieldGroup;
    await el.updateComplete;

    const legend = el.shadowRoot!.querySelector('[part="legend"]');
    expect(legend?.textContent).toBe('Account');
    expect(el.shadowRoot!.querySelector('fieldset')).toBeTruthy();
    expect(el.querySelectorAll('k3-text-field')).toHaveLength(2);
  });

  it('shows group error as alert and sets data-error', async () => {
    host.innerHTML = `<k3-field-group label="Login" error="Check the fields">
      <k3-text-field label="Email"></k3-text-field>
    </k3-field-group>`;
    const el = host.querySelector('k3-field-group') as K3FieldGroup;
    await el.updateComplete;

    const supporting = el.shadowRoot!.querySelector('[part="supporting"]');
    expect(supporting?.textContent?.trim()).toBe('Check the fields');
    expect(supporting?.getAttribute('role')).toBe('alert');
    expect(el.hasAttribute('data-error')).toBe(true);
  });

  it('error replaces supporting-text', async () => {
    host.innerHTML = `<k3-field-group
      label="Login"
      supporting-text="Hint"
      error="Bad"
    ><k3-text-field label="Email"></k3-text-field></k3-field-group>`;
    const el = host.querySelector('k3-field-group') as K3FieldGroup;
    await el.updateComplete;
    const supporting = el.shadowRoot!.querySelector('[part="supporting"]');
    expect(supporting?.textContent?.trim()).toBe('Bad');
  });

  it('disabled syncs onto slotted text fields', async () => {
    host.innerHTML = `<k3-field-group label="Account" disabled>
      <k3-text-field label="Email"></k3-text-field>
    </k3-field-group>`;
    const el = host.querySelector('k3-field-group') as K3FieldGroup;
    await el.updateComplete;
    const field = el.querySelector('k3-text-field') as K3TextField;
    expect(field.disabled).toBe(true);
  });

  it('recreates after destroy without leaking the host', async () => {
    host.innerHTML = `<k3-field-group label="A"><k3-text-field label="One"></k3-text-field></k3-field-group>`;
    let el = host.querySelector('k3-field-group') as K3FieldGroup;
    await el.updateComplete;
    host.replaceChildren();
    host.innerHTML = `<k3-field-group label="B"><k3-text-field label="Two"></k3-text-field></k3-field-group>`;
    el = host.querySelector('k3-field-group') as K3FieldGroup;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part="legend"]')?.textContent).toBe('B');
  });
});

describe('k3-field-row', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('renders a side label and slotted control', async () => {
    host.innerHTML = `<k3-field-row label="Name" supporting-text="Legal name">
      <k3-text-field></k3-text-field>
    </k3-field-row>`;
    const el = host.querySelector('k3-field-row') as K3FieldRow;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part="label"]')?.textContent).toBe('Name');
    expect(el.shadowRoot!.querySelector('[part="supporting"]')?.textContent?.trim()).toBe(
      'Legal name',
    );
    expect(el.querySelector('k3-text-field')).toBeTruthy();
  });
});
