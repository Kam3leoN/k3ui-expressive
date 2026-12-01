import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/inputs/chip-set.js';
import '../../src/components/inputs/chip.js';
import type { K3ChipSet } from '../../src/components/inputs/chip-set.js';

describe('k3-chip-set form value', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('reflects selected filter chips into ElementInternals', async () => {
    host.innerHTML = `
      <k3-chip-set selection="multi" name="tags">
        <k3-chip variant="filter" value="a" selected>A</k3-chip>
        <k3-chip variant="filter" value="b">B</k3-chip>
      </k3-chip-set>`;
    const el = host.querySelector('k3-chip-set') as K3ChipSet;
    await el.updateComplete;
    await customElements.whenDefined('k3-chip');
    const chips = [...host.querySelectorAll('k3-chip')];
    await Promise.all(chips.map((c) => (c as HTMLElement & { updateComplete: Promise<void> }).updateComplete));

    expect(el.selectedValues()).toEqual(['a']);
    expect(el.name).toBe('tags');
  });
});