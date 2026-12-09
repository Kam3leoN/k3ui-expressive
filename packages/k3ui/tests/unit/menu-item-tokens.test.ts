/**
 * Regression — menu item layout tokens must not self-reference
 * (--x: var(--x, …) invalidates custom props → collapsed icon slots / padding).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const itemStyles = readFileSync(
  join(here, '../../src/components/containment/menu-item.styles.ts'),
  'utf8',
);
const menuStyles = readFileSync(
  join(here, '../../src/components/containment/menu.styles.ts'),
  'utf8',
);

describe('menu layout tokens', () => {
  it('menu-item.styles does not self-assign custom properties', () => {
    expect(itemStyles).not.toMatch(/--k3-menu-item-icon:\s*var\(\s*--k3-menu-item-icon/);
    expect(itemStyles).not.toMatch(/--k3-menu-item-gap:\s*var\(\s*--k3-menu-item-gap/);
    expect(itemStyles).not.toMatch(/--k3-menu-item-pad-inline:\s*var\(\s*--k3-menu-item-pad-inline/);
    expect(itemStyles).not.toMatch(/--k3-menu-item-radius:\s*var\(\s*--k3-menu-item-radius\s*,/);
  });

  it('menu host separates list gap from icon↔label gap', () => {
    expect(menuStyles).toMatch(/--k3-menu-list-gap:\s*0\.125rem/);
    expect(menuStyles).toMatch(/--k3-menu-item-gap:\s*0\.5rem/);
    expect(menuStyles).toMatch(/--k3-menu-item-icon:\s*1\.25rem/);
    expect(menuStyles).toMatch(/--k3-menu-item-pad-inline:\s*0\.75rem/);
    expect(menuStyles).toMatch(/gap:\s*var\(\s*--k3-menu-list-gap\s*\)/);
  });

  it('menu-item stretches to full max-content menu/flyout width', () => {
    /* Avoid width:100% alone — cyclic % in max-content → hover gap on end */
    expect(itemStyles).toMatch(/min-width:\s*100%/);
    expect(itemStyles).toMatch(/align-items:\s*stretch/);
    expect(itemStyles).toMatch(/\.flyout\s+::slotted\(k3-menu-item\)/);
  });
});
