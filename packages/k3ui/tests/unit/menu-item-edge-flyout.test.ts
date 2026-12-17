import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { init } from '../../src/index.js';
import {
  clearMenuTreeEdges,
  markMenuItemEdges,
  markMenuTreeEdges,
} from '../../src/components/containment/menu-edges.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const itemStyles = readFileSync(
  join(root, 'src/components/containment/menu-item.styles.ts'),
  'utf8',
);
const menuStyles = readFileSync(
  join(root, 'src/components/containment/menu.styles.ts'),
  'utf8',
);

describe('menu-item flyout edge isolation', () => {
  it('isolates row radius via --k3-menu-row-radius (no host edge custom prop leak)', () => {
    expect(menuStyles).toMatch(/--k3-menu-row-radius:\s*var\(--k3-sys-shape-corner-extra-small\)/);
    expect(itemStyles).toMatch(
      /--k3-menu-item-radius:\s*var\(\s*--k3-menu-row-radius/,
    );
    /* Edge morph paints .item — must not assign --k3-menu-item-radius on :host([data-menu-edge]) */
    expect(itemStyles).toMatch(/:host\(\[data-menu-edge='first'\]\) \.item/);
    expect(itemStyles).toMatch(/:host\(\[data-menu-edge='last'\]\) \.item/);
    expect(itemStyles).not.toMatch(
      /:host\(\[data-menu-edge='first'\]\)(?! \.item)[^\{]*\{\s*--k3-menu-item-radius:/,
    );
  });

  it('uses short hover fade (not short4 / spatial-fast trail)', () => {
    expect(itemStyles).toMatch(
      /background-color var\(--k3-sys-motion-duration-short2/,
    );
    expect(itemStyles).not.toMatch(
      /background-color var\(--k3-sys-motion-duration-short4/,
    );
    expect(itemStyles).not.toMatch(
      /border-radius var\(--k3-sys-motion-duration-spatial-fast/,
    );
  });

  it('drops submenu-open tertiary fill while data-closing (no parent trail)', () => {
    expect(itemStyles).toMatch(
      /:host\(\[submenu-open\]:not\(\[selected\]\):not\(\[data-closing\]\)\) \.item/,
    );
    expect(itemStyles).not.toMatch(
      /:host\(\[submenu-open\]:not\(\[selected\]\)\) \.item \{/,
    );
  });

  it('neutralizes UA popover inset on nested flyouts (level-3 top-layer)', () => {
    expect(itemStyles).toMatch(/\.flyout\[popover\]\s*\{[^}]*inset:\s*unset/s);
  });

  it('marks first/last only among submenu siblings (not parent edge)', async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-menu', 'k3-menu-item'], theme: { mode: 'light' } });
    const menu = document.createElement('k3-menu');
    menu.innerHTML = `
      <k3-menu-item value="first" has-submenu>
        First parent
        <k3-menu-item slot="submenu" value="a">A</k3-menu-item>
        <k3-menu-item slot="submenu" value="b">B</k3-menu-item>
        <k3-menu-item slot="submenu" value="c">C</k3-menu-item>
      </k3-menu-item>
      <k3-menu-item value="mid">Mid</k3-menu-item>
      <k3-menu-item value="last" has-submenu>
        Last parent
        <k3-menu-item slot="submenu" value="x">X</k3-menu-item>
        <k3-menu-item slot="submenu" value="y">Y</k3-menu-item>
        <k3-menu-item slot="submenu" value="z">Z</k3-menu-item>
      </k3-menu-item>
    `;
    document.body.appendChild(menu);
    await (menu as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;

    const firstParent = menu.querySelector('k3-menu-item[value="first"]')!;
    const lastParent = menu.querySelector('k3-menu-item[value="last"]')!;
    markMenuTreeEdges(menu);
    markMenuItemEdges(firstParent);
    markMenuItemEdges(lastParent);

    expect(firstParent.getAttribute('data-menu-edge')).toBe('first');
    expect(lastParent.getAttribute('data-menu-edge')).toBe('last');
    expect(menu.querySelector('k3-menu-item[value="mid"]')!.hasAttribute('data-menu-edge')).toBe(
      false,
    );

    const sub = [...firstParent.querySelectorAll(':scope > k3-menu-item[slot="submenu"]')];
    expect(sub).toHaveLength(3);
    expect(sub[0]!.getAttribute('data-menu-edge')).toBe('first');
    expect(sub[1]!.hasAttribute('data-menu-edge')).toBe(false);
    expect(sub[2]!.getAttribute('data-menu-edge')).toBe('last');

    const subLast = [...lastParent.querySelectorAll(':scope > k3-menu-item[slot="submenu"]')];
    expect(subLast[0]!.getAttribute('data-menu-edge')).toBe('first');
    expect(subLast[1]!.hasAttribute('data-menu-edge')).toBe(false);
    expect(subLast[2]!.getAttribute('data-menu-edge')).toBe('last');

    menu.remove();
  });

  it('clearMenuTreeEdges drops root edges (connected path)', () => {
    const menu = document.createElement('div');
    menu.innerHTML = `
      <k3-menu-item data-menu-edge="first"></k3-menu-item>
      <k3-menu-item></k3-menu-item>
      <k3-menu-item data-menu-edge="last"></k3-menu-item>
    `;
    clearMenuTreeEdges(menu);
    expect(menu.querySelectorAll('[data-menu-edge]')).toHaveLength(0);
  });
});
