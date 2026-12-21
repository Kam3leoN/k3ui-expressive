import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/inputs/text-field.js';
import '../../src/components/inputs/textarea.js';
import type { K3TextField } from '../../src/components/inputs/text-field.js';
import type { K3TextArea } from '../../src/components/inputs/textarea.js';

describe('k3-text-field multiline grow / autosize', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('mirrors grow when autosize is set on the text field', async () => {
    host.innerHTML = `<k3-text-field multiline autosize label="Notes"></k3-text-field>`;
    const el = host.querySelector('k3-text-field') as K3TextField;
    await el.updateComplete;
    expect(el.autosize).toBe(true);
    expect(el.grow).toBe(true);
    expect(el.hasAttribute('grow')).toBe(true);
  });

  it('mirrors autosize when grow is set', async () => {
    host.innerHTML = `<k3-text-field multiline grow label="Notes"></k3-text-field>`;
    const el = host.querySelector('k3-text-field') as K3TextField;
    await el.updateComplete;
    expect(el.grow).toBe(true);
    expect(el.autosize).toBe(true);
  });

  it('keeps autosize and grow in sync via property assignment', async () => {
    host.innerHTML = `<k3-text-field multiline label="Notes"></k3-text-field>`;
    const el = host.querySelector('k3-text-field') as K3TextField;
    await el.updateComplete;

    el.autosize = true;
    await el.updateComplete;
    expect(el.grow).toBe(true);

    el.grow = false;
    await el.updateComplete;
    expect(el.autosize).toBe(false);
  });

  it('maps rows onto the multiline min-height variable', async () => {
    host.innerHTML = `<k3-text-field multiline rows="6" label="Tall"></k3-text-field>`;
    const el = host.querySelector('k3-text-field') as K3TextField;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--k3-text-field-rows')).toBe('6');
  });

  it('renders a wrapping textarea when multiline', async () => {
    host.innerHTML = `<k3-text-field multiline variant="outlined" label="Bio" rows="3"></k3-text-field>`;
    const el = host.querySelector('k3-text-field') as K3TextField;
    await el.updateComplete;
    const ta = el.shadowRoot?.querySelector('textarea');
    expect(ta).toBeTruthy();
    expect(ta?.getAttribute('rows')).toBe('3');
    const style = getComputedStyle(ta!);
    expect(style.whiteSpace).toBe('pre-wrap');
    const css = readFileSync(
      resolve(__dirname, '../../src/components/inputs/text-field.styles.ts'),
      'utf8',
    );
    expect(css).toMatch(/:host\(\[multiline\]\)\s*\{[^}]*contain:\s*inline-size/);
    expect(css).toMatch(/:host\(\[multiline\]\)\s*\{[^}]*min-width:\s*0/);
  });

  it('keeps k3-textarea as a multiline alias', async () => {
    host.innerHTML = `<k3-textarea autosize label="Notes"></k3-textarea>`;
    const el = host.querySelector('k3-textarea') as K3TextArea;
    await el.updateComplete;
    expect(el.multiline).toBe(true);
    expect(el.rows).toBe(4);
    expect(el.grow).toBe(true);
    expect(el.shadowRoot?.querySelector('textarea')).toBeTruthy();
  });
});
