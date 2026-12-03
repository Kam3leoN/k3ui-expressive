import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/inputs/chip.js';
import type { K3Chip } from '../../src/components/inputs/chip.js';

describe('k3-chip filter check animation', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('keeps the check slot mounted when unselected (for width/scale spring)', async () => {
    host.innerHTML = `<k3-chip variant="filter" value="a">A</k3-chip>`;
    const el = host.querySelector('k3-chip') as K3Chip;
    await customElements.whenDefined('k3-chip');
    await el.updateComplete;
    const check = el.shadowRoot?.querySelector('.icon.check-slot .check');
    expect(check).toBeTruthy();
    expect(el.hasAttribute('selected')).toBe(false);
    expect(el.hasAttribute('has-icon')).toBe(true);
  });

  it('keeps check-slot when selected', async () => {
    host.innerHTML = `<k3-chip variant="filter" value="a" selected>A</k3-chip>`;
    const el = host.querySelector('k3-chip') as K3Chip;
    await customElements.whenDefined('k3-chip');
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.icon.check-slot .check')).toBeTruthy();
  });

  it('does not mount check-slot when a custom leading icon is slotted', async () => {
    host.innerHTML = `
      <k3-chip variant="filter" value="a">
        <span class="ms" slot="icon" data-k3-icon="star"></span>
        Star
      </k3-chip>`;
    const el = host.querySelector('k3-chip') as K3Chip;
    await customElements.whenDefined('k3-chip');
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.icon.check-slot')).toBeNull();
  });
});
