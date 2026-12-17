import { describe, expect, it, afterEach } from 'vitest';
import { init } from '../../src/index.js';
import {
  collectOpenMenuFlyouts,
  isNodeInMenuSubtree,
} from '../../src/components/containment/menu-subtree-hit.js';

type MenuEl = HTMLElement & {
  updateComplete: Promise<unknown>;
  show: (focus?: 'menu' | 'none', opts?: { fast?: boolean }) => Promise<boolean>;
  hide: (source?: string, opts?: { fast?: boolean }) => Promise<boolean>;
};

type MenuItemEl = HTMLElement & {
  updateComplete: Promise<unknown>;
  submenuOpen: boolean;
  openSubmenu: () => void;
  shadowRoot: ShadowRoot | null;
};

describe('menu-subtree-hit', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('treats level-3 popover flyout content as inside the root menu tree', async () => {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-menu', 'k3-menu-item'],
      theme: { mode: 'light' },
    });
    if (typeof globalThis.requestAnimationFrame !== 'function') {
      globalThis.requestAnimationFrame = (cb: FrameRequestCallback): number =>
        window.setTimeout(() => cb(performance.now()), 0) as unknown as number;
    }

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <k3-menu>
        <k3-menu-item value="more" has-submenu>More
          <k3-menu-item slot="submenu" value="move" has-submenu>Move
            <k3-menu-item slot="submenu" value="docs">Documents</k3-menu-item>
          </k3-menu-item>
        </k3-menu-item>
      </k3-menu>`;
    const menu = wrap.firstElementChild as MenuEl;
    document.body.append(menu);
    await menu.updateComplete;
    await menu.show('none', { fast: true });

    const l1 = menu.querySelector('k3-menu-item[value="more"]') as MenuItemEl;
    const l2 = menu.querySelector('k3-menu-item[value="move"]') as MenuItemEl;
    const leaf = menu.querySelector('k3-menu-item[value="docs"]') as MenuItemEl;
    l1.openSubmenu();
    await l1.updateComplete;
    l2.openSubmenu();
    await l2.updateComplete;

    const l2Fly = l2.shadowRoot!.querySelector('.flyout') as HTMLElement;
    const flyouts = collectOpenMenuFlyouts(menu);
    expect(flyouts.length).toBeGreaterThanOrEqual(2);
    expect(flyouts).toContain(l2Fly);

    expect(isNodeInMenuSubtree(menu, l2Fly, flyouts)).toBe(true);
    expect(isNodeInMenuSubtree(menu, leaf, flyouts)).toBe(true);
    expect(isNodeInMenuSubtree(menu, document.body, flyouts)).toBe(false);

    await menu.hide('api', { fast: true });
  });
});
