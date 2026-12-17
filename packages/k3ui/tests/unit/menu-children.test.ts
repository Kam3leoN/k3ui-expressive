import { describe, expect, it, afterEach, vi } from 'vitest';
import { init } from '../../src/index.js';

type MenuEl = HTMLElement & {
  updateComplete: Promise<unknown>;
  open: boolean;
  show: (focus?: 'menu' | 'none', opts?: { fast?: boolean }) => Promise<boolean>;
  hide: (source?: string, opts?: { fast?: boolean }) => Promise<boolean>;
};

type MenuItemEl = HTMLElement & {
  updateComplete: Promise<unknown>;
  header: boolean;
  isHeader: boolean;
  submenuOpen: boolean;
  openSubmenu: () => void;
  closeSubmenu: () => void;
  shadowRoot: ShadowRoot | null;
};

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function mount(html: string): Promise<MenuEl> {
  await init({
    components: ['k3-menu', 'k3-menu-item', 'k3-menu-group'],
    theme: { mode: 'light' },
  });
  const wrap = document.createElement('div');
  wrap.innerHTML = html;
  const menu = wrap.firstElementChild as MenuEl;
  document.body.append(menu);
  await menu.updateComplete;
  return menu;
}

describe('k3-menu children (item · divider · header)', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('renders header without button or state layer', async () => {
    const menu = await mount(`
      <k3-menu>
        <k3-menu-item header>Section</k3-menu-item>
        <k3-menu-item value="a">Alpha</k3-menu-item>
      </k3-menu>`);
    const header = menu.querySelector('k3-menu-item[header]') as MenuItemEl;
    await header.updateComplete;
    expect(header.isHeader).toBe(true);
    expect(header.shadowRoot!.querySelector('button.item')).toBeNull();
    expect(header.shadowRoot!.querySelector('.header')).not.toBeNull();
    expect(header.shadowRoot!.querySelector('.k3-state-layer')).toBeNull();
  });

  it('keeps keyboard roving after divider="gap" promotes groups', async () => {
    const menu = await mount(`
      <k3-menu variant="vertical">
        <button slot="trigger">Open</button>
        <k3-menu-item header>One</k3-menu-item>
        <k3-menu-item value="a">Alpha</k3-menu-item>
        <k3-menu-item value="b">Beta</k3-menu-item>
        <k3-menu-item divider="gap"></k3-menu-item>
        <k3-menu-item header>Two</k3-menu-item>
        <k3-menu-item value="c">Charlie</k3-menu-item>
        <k3-menu-item value="d">Delta</k3-menu-item>
      </k3-menu>`);

    const ok = await menu.show('menu', { fast: true });
    expect(ok).toBe(true);
    expect(menu.querySelector('[data-k3-menu-elev]')).not.toBeNull();
    expect(menu.querySelectorAll('k3-menu-group').length).toBe(2);

    /* Past NAV_LOCK_MS (100) so ArrowDown is not swallowed */
    await sleep(120);

    menu.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );
    await menu.updateComplete;

    let focused = menu.querySelector('k3-menu-item:focus-within') as MenuItemEl | null;
    expect(focused).not.toBeNull();
    expect(focused!.hasAttribute('header')).toBe(false);
    expect(focused!.getAttribute('value')).toBe('a');

    menu.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );
    await menu.updateComplete;
    focused = menu.querySelector('k3-menu-item:focus-within') as MenuItemEl | null;
    expect(focused?.getAttribute('value')).toBe('b');

    /* Skip header "Two" → Charlie in the second gap surface */
    menu.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );
    await menu.updateComplete;
    focused = menu.querySelector('k3-menu-item:focus-within') as MenuItemEl | null;
    expect(focused?.getAttribute('value')).toBe('c');

    await menu.hide('api', { fast: true });
  });

  it('keeps submenu-open while data-closing so exit motion can paint', async () => {
    const menu = await mount(`
      <k3-menu>
        <k3-menu-item value="more" has-submenu
          >More
          <k3-menu-item slot="submenu" value="x">Nested</k3-menu-item>
        </k3-menu-item>
      </k3-menu>`);
    await menu.show('none', { fast: true });
    const parent = menu.querySelector('k3-menu-item[value="more"]') as MenuItemEl;
    await parent.updateComplete;
    parent.openSubmenu();
    await parent.updateComplete;
    expect(parent.submenuOpen).toBe(true);

    parent.closeSubmenu();
    expect(parent.hasAttribute('data-closing')).toBe(true);
    expect(parent.submenuOpen).toBe(true);

    await sleep(80);
    /* Still open during spring, or already settled closed — never open without closing flag mid-way wrongly */
    if (parent.submenuOpen) {
      expect(parent.hasAttribute('data-closing')).toBe(true);
    } else {
      expect(parent.hasAttribute('data-closing')).toBe(false);
    }

    await menu.hide('api', { fast: true });
  });

  it('keeps level-3 flyout on the popover top-layer flush to level-2', async () => {
    /* jsdom often lacks rAF — scheduleFlyoutPlace needs it to set data-placed. */
    if (typeof globalThis.requestAnimationFrame !== 'function') {
      globalThis.requestAnimationFrame = (cb: FrameRequestCallback): number =>
        window.setTimeout(() => cb(performance.now()), 0) as unknown as number;
      globalThis.cancelAnimationFrame = (id: number): void => {
        window.clearTimeout(id);
      };
    }

    const menu = await mount(`
      <k3-menu open-on="hover">
        <k3-menu-item value="more" has-submenu
          >More
          <k3-menu-item slot="submenu" value="move" has-submenu
            >Move
            <k3-menu-item slot="submenu" value="docs">Documents</k3-menu-item>
          </k3-menu-item>
        </k3-menu-item>
      </k3-menu>`);
    await menu.show('none', { fast: true });
    const l1 = menu.querySelector('k3-menu-item[value="more"]') as MenuItemEl;
    const l2 = menu.querySelector('k3-menu-item[value="move"]') as MenuItemEl;
    await l1.updateComplete;
    l1.openSubmenu();
    await l1.updateComplete;
    await sleep(50);
    l2.openSubmenu();
    await l2.updateComplete;

    const l1Fly = l1.shadowRoot!.querySelector('.flyout') as HTMLElement;
    const l2Fly = l2.shadowRoot!.querySelector('.flyout') as HTMLElement;
    expect(l1Fly.getAttribute('popover')).toBe('manual');
    expect(l2Fly.getAttribute('popover')).toBe('manual');

    for (let i = 0; i < 40 && !l1Fly.hasAttribute('data-placed'); i++) await sleep(25);
    for (let i = 0; i < 40 && !l2Fly.hasAttribute('data-placed'); i++) await sleep(25);
    expect(l1Fly.hasAttribute('data-placed')).toBe(true);
    expect(l2Fly.hasAttribute('data-placed')).toBe(true);
    expect(l1.submenuOpen).toBe(true);
    expect(l2.submenuOpen).toBe(true);

    const a = l1Fly.getBoundingClientRect();
    const b = l2Fly.getBoundingClientRect();
    if (a.width > 0 && b.width > 0) {
      /* Overlap or abut horizontally — no multi-rem gap (old containing-block bug). */
      const gap = b.left >= a.right ? b.left - a.right : a.left - b.right;
      expect(gap).toBeLessThanOrEqual(2);
    }

    /* Pointer leave on L1 flyout while over L2 must not collapse the tree. */
    l1Fly.dispatchEvent(
      new MouseEvent('pointerleave', {
        bubbles: true,
        composed: true,
        clientX: Math.round((b.left || 40) + 8),
        clientY: Math.round((b.top || 40) + 8),
        relatedTarget: l2Fly,
      }),
    );
    await sleep(120);
    expect(l1.submenuOpen).toBe(true);
    expect(l2.submenuOpen).toBe(true);

    await menu.hide('api', { fast: true });
  });
});
