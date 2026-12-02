import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/inputs/textarea.js';
import type { K3TextArea } from '../../src/components/inputs/textarea.js';

describe('k3-textarea autosize', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('mirrors grow when autosize is set', async () => {
    host.innerHTML = `<k3-textarea autosize label="Notes"></k3-textarea>`;
    const el = host.querySelector('k3-textarea') as K3TextArea;
    await el.updateComplete;
    expect(el.autosize).toBe(true);
    expect(el.grow).toBe(true);
    expect(el.hasAttribute('grow')).toBe(true);
  });

  it('mirrors autosize when grow is set', async () => {
    host.innerHTML = `<k3-textarea grow label="Notes"></k3-textarea>`;
    const el = host.querySelector('k3-textarea') as K3TextArea;
    await el.updateComplete;
    expect(el.grow).toBe(true);
    expect(el.autosize).toBe(true);
  });

  it('keeps autosize and grow in sync via property assignment', async () => {
    host.innerHTML = `<k3-textarea label="Notes"></k3-textarea>`;
    const el = host.querySelector('k3-textarea') as K3TextArea;
    await el.updateComplete;

    el.autosize = true;
    await el.updateComplete;
    expect(el.grow).toBe(true);

    el.grow = false;
    await el.updateComplete;
    expect(el.autosize).toBe(false);
  });
});
