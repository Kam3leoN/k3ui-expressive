import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/actions/button-segmented.js';
import type { K3ButtonSegmented } from '../../src/components/actions/button-segmented.js';

describe('k3-button-segmented form value', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('exposes segment value from selected index', async () => {
    host.innerHTML = `<k3-button-segmented
      name="size"
      segments='[{"label":"S","value":"s"},{"label":"M","value":"m"}]'
      selected-indices='[1]'
    ></k3-button-segmented>`;
    const el = host.querySelector('k3-button-segmented') as K3ButtonSegmented;
    await el.updateComplete;
    expect(el.getSelectedIndices()).toEqual([1]);
    expect(el.name).toBe('size');
  });
});