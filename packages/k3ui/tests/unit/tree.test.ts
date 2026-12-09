import { describe, it, expect, afterEach, vi } from 'vitest';
import { init } from '../../src/index.js';
import type { K3Tree } from '../../src/components/containment/tree.js';
import type { K3TreeItem } from '../../src/components/containment/tree-item.js';

describe('k3-tree (Material 3 Expressive parity)', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  async function mount(html: string, attrs: Partial<K3Tree> = {}): Promise<K3Tree> {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-tree', 'k3-tree-item', 'k3-checkbox'],
      theme: { mode: 'light' },
    });
    const el = document.createElement('k3-tree') as K3Tree;
    Object.assign(el, attrs);
    el.innerHTML = html;
    document.body.appendChild(el);
    await el.updateComplete;
    await Promise.resolve();
    for (const item of el.querySelectorAll('k3-tree-item')) {
      await (item as K3TreeItem).updateComplete;
    }
    return el;
  }

  it('host is role=tree; items expose aria-level', async () => {
    const el = await mount(`
      <k3-tree-item label="Root" open>
        <k3-tree-item label="Child"></k3-tree-item>
      </k3-tree-item>
    `);
    expect(el.getAttribute('role')).toBe('tree');
    const child = el.querySelector('k3-tree-item k3-tree-item') as K3TreeItem;
    expect(child.getAttribute('role')).toBe('treeitem');
    expect(child.getAttribute('aria-level')).toBe('2');
  });

  it('shows a chevron toggle before every expandable item', async () => {
    const el = await mount(`
      <k3-tree-item label="Root" open>
        <k3-tree-item label="Branch">
          <k3-tree-item label="Leaf"></k3-tree-item>
        </k3-tree-item>
      </k3-tree-item>
    `);
    expect(el.style.getPropertyValue('--k3-tree-toggle-display')).toBe('inline-flex');
    const root = el.querySelector(':scope > k3-tree-item') as K3TreeItem;
    const branch = root.querySelector(':scope > k3-tree-item') as K3TreeItem;
    const leaf = branch.querySelector(':scope > k3-tree-item') as K3TreeItem;
    await root.updateComplete;
    await branch.updateComplete;
    await leaf.updateComplete;
    expect(root.hasAttribute('data-with-items')).toBe(true);
    expect(branch.hasAttribute('data-with-items')).toBe(true);
    const rootToggle = root.shadowRoot!.querySelector('.toggle') as HTMLElement;
    const branchToggle = branch.shadowRoot!.querySelector('.toggle') as HTMLElement;
    const chevron = root.shadowRoot!.querySelector('.toggle-icon');
    expect(chevron?.getAttribute('data-k3-icon')).toBe('chevron_right');
    expect(getComputedStyle(rootToggle).display).not.toBe('none');
    expect(getComputedStyle(branchToggle).display).not.toBe('none');
  });

  it('open / multi / cascade attributes match Material 3 Expressive', async () => {
    const el = await mount(
      `
      <k3-tree-item label="Fruits">
        <k3-tree-item label="Apples"></k3-tree-item>
        <k3-tree-item label="Oranges"></k3-tree-item>
      </k3-tree-item>
    `,
      { multi: true, cascade: true },
    );
    expect(el.multi).toBe(true);
    expect(el.cascade).toBe(true);
    expect(el.hasAttribute('aria-multiselectable')).toBe(true);
    const root = el.querySelector('k3-tree-item') as K3TreeItem;
    expect(root.hasAttribute('data-multi')).toBe(true);
    expect(root.shadowRoot!.querySelector('.checkbox')).toBeTruthy();
  });

  it('select cascades to children when multi+cascade', async () => {
    const el = await mount(
      `
      <k3-tree-item label="Fruits" open>
        <k3-tree-item label="Apples"></k3-tree-item>
        <k3-tree-item label="Oranges"></k3-tree-item>
      </k3-tree-item>
    `,
      { multi: true, cascade: true },
    );
    const root = el.querySelector(':scope > k3-tree-item') as K3TreeItem;
    el.select(root);
    await Promise.resolve();
    expect(root.selected).toBe(true);
    expect([...root.querySelectorAll('k3-tree-item')].every((i) => (i as K3TreeItem).selected)).toBe(
      true,
    );
  });

  it('cancelable opening / k3-expand-start blocks expand', async () => {
    const el = await mount(`
      <k3-tree-item label="A"><k3-tree-item label="B"></k3-tree-item></k3-tree-item>
    `);
    const root = el.querySelector('k3-tree-item') as K3TreeItem;
    root.addEventListener('k3-expand-start', (e) => e.preventDefault(), { once: true });
    const ok = await root.requestExpand();
    expect(ok).toBe(false);
    expect(root.open).toBe(false);
  });

  it('ArrowDown moves aria-activedescendant', async () => {
    const el = await mount(`
      <k3-tree-item label="A" value="a"></k3-tree-item>
      <k3-tree-item label="B" value="b"></k3-tree-item>
    `);
    const [first, second] = [...el.querySelectorAll('k3-tree-item')] as K3TreeItem[];
    el.activateItem(first!);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(el.getAttribute('aria-activedescendant')).toBe(second!.id);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(second!.selected).toBe(true);
  });

  it('implicit re-activation (items added / removed) never scrolls the page; keys still reveal', async () => {
    const proto = Element.prototype as Element & { scrollIntoView?: unknown };
    const original = proto.scrollIntoView;
    const spy = vi.fn();
    proto.scrollIntoView = spy;
    try {
      const el = await mount(`
        <k3-tree-item label="A" value="a"></k3-tree-item>
        <k3-tree-item label="B" value="b"></k3-tree-item>
        <k3-tree-item label="C" value="c"></k3-tree-item>
      `);
      const [a, b, c] = [...el.querySelectorAll('k3-tree-item')] as HTMLElement[];
      expect(el.getAttribute('aria-activedescendant')).toBe(a!.id);
      spy.mockClear();
      /* Active row removed → the host re-activates the first row by itself. */
      a!.remove();
      await new Promise((r) => setTimeout(r, 0));
      await el.updateComplete;
      expect(el.getAttribute('aria-activedescendant')).toBe(b!.id);
      expect(spy).not.toHaveBeenCalled();
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(el.getAttribute('aria-activedescendant')).toBe(c!.id);
      expect(spy).toHaveBeenCalledTimes(1);
    } finally {
      proto.scrollIntoView = original;
    }
  });
  it('nests children in the group slot (not the label)', async () => {
    const el = await mount(`
      <k3-tree-item label="Projects" value="projects" open>
        <k3-tree-item label="Design" value="design"></k3-tree-item>
      </k3-tree-item>
    `);
    const root = el.querySelector(':scope > k3-tree-item') as K3TreeItem;
    const child = root.querySelector(':scope > k3-tree-item') as K3TreeItem;
    const labelSlot = root.shadowRoot!.querySelector('.label slot') as HTMLSlotElement;
    const groupSlot = root.shadowRoot!.querySelector('.group slot') as HTMLSlotElement;
    expect(labelSlot.getAttribute('name')).toBe('label');
    expect(groupSlot.assignedElements()).toContain(child);
    expect(labelSlot.assignedElements()).not.toContain(child);
    expect(root.open).toBe(true);
    expect(getComputedStyle(root.shadowRoot!.querySelector('.group')!).display).not.toBe('none');
  });

  it('selected chrome uses secondary-container token ', async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-tree-item'], theme: { mode: 'light' } });
    const { K3TreeItem: Item } = await import('../../src/components/containment/tree-item.js');
    const cssText = (Item as unknown as { styles: Array<{ cssText?: string }> }).styles
      .map((s) => s.cssText ?? '')
      .join('\n');
    expect(cssText).toContain('--k3-sys-color-secondary-container');
    expect(cssText).toContain('--k3-sys-color-on-secondary-container');
    expect(cssText).toContain('--k3-tree-item-inset');
  });
});
