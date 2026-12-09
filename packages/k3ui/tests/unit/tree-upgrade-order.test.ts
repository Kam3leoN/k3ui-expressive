import { describe, expect, it } from 'vitest';
import { init } from '../../src/index.js';
import type { K3TreeItem } from '../../src/components/containment/tree-item.js';

/**
 * Markup parsed before the elements are defined upgrades parent-first: when a
 * k3-tree-item connects, its children are still plain HTMLElements.
 */
describe('k3-tree-item upgrade order', () => {
  it('upgrades nested items already in the document without throwing', async () => {
    document.body.innerHTML = `
      <k3-tree>
        <k3-tree-item label="Parent" open>
          <k3-tree-item label="Child A"></k3-tree-item>
          <k3-tree-item label="Child B"></k3-tree-item>
        </k3-tree-item>
      </k3-tree>
    `;
    const errors: unknown[] = [];
    const onError = (e: ErrorEvent): void => {
      errors.push(e.error ?? e.message);
      e.preventDefault();
    };
    window.addEventListener('error', onError);
    try {
      window.K3UI_MANUAL = true;
      await init({ components: ['k3-tree', 'k3-tree-item'], theme: { mode: 'light' } });
      const items = [...document.querySelectorAll('k3-tree-item')] as K3TreeItem[];
      await Promise.all(items.map((i) => i.updateComplete));
      expect(errors).toEqual([]);
      const parent = items[0]!;
      expect(parent.hasAttribute('data-with-items')).toBe(true);
      expect(parent.getAttribute('aria-expanded')).toBe('true');
    } finally {
      window.removeEventListener('error', onError);
      document.body.replaceChildren();
    }
  });
});
