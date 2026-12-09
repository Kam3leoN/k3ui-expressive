import { describe, it, expect, afterEach, vi } from 'vitest';
import { init } from '../../src/index.js';
import type { K3NavMenu } from '../../src/components/navigation/nav-menu.js';
import type { K3NavMenuItem } from '../../src/components/navigation/nav-menu-item.js';

describe('k3-nav-menu', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  async function mount(html: string, attrs: Partial<K3NavMenu> = {}): Promise<K3NavMenu> {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-nav-menu', 'k3-nav-menu-item'],
      theme: { mode: 'light' },
    });
    const el = document.createElement('k3-nav-menu') as K3NavMenu;
    Object.assign(el, attrs);
    el.innerHTML = html;
    document.body.appendChild(el);
    await el.updateComplete;
    await Promise.resolve();
    for (const item of el.querySelectorAll('k3-nav-menu-item')) {
      await (item as K3NavMenuItem).updateComplete;
    }
    return el;
  }

  it('host is role=navigation; list is role=tree; items are treeitem', async () => {
    const el = await mount(`
      <k3-nav-menu-item value="home">Home</k3-nav-menu-item>
      <k3-nav-menu-item value="mail" expandable opened>
        Mail
        <k3-nav-menu-item slot="children" value="inbox">Inbox</k3-nav-menu-item>
      </k3-nav-menu-item>
    `, { label: 'Destinations' });
    expect(el.getAttribute('role')).toBe('navigation');
    expect(el.getAttribute('aria-label')).toBe('Destinations');
    expect(el.shadowRoot!.querySelector('[role="tree"]')).toBeTruthy();
    const home = el.querySelector('k3-nav-menu-item[value="home"]') as K3NavMenuItem;
    const inbox = el.querySelector('k3-nav-menu-item[value="inbox"]') as K3NavMenuItem;
    expect(home.getAttribute('role')).toBe('treeitem');
    expect(inbox.getAttribute('aria-level')).toBe('2');
  });

  it('selected sets aria-current=page', async () => {
    const el = await mount(`
      <k3-nav-menu-item value="home" selected>Home</k3-nav-menu-item>
      <k3-nav-menu-item value="mail">Mail</k3-nav-menu-item>
    `);
    const home = el.querySelector('[value="home"]') as K3NavMenuItem;
    expect(home.getAttribute('aria-current')).toBe('page');
    expect(home.ariaSelected).toBe('true');
  });

  it('emits k3-select with value on click', async () => {
    const el = await mount(`
      <k3-nav-menu-item value="home">Home</k3-nav-menu-item>
      <k3-nav-menu-item value="mail">Mail</k3-nav-menu-item>
    `);
    const spy = vi.fn();
    el.addEventListener('k3-select', spy);
    const mail = el.querySelector('[value="mail"]') as K3NavMenuItem;
    mail.labelEl!.click();
    await Promise.resolve();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]![0].detail).toEqual({ value: 'mail' });
    expect(mail.selected).toBe(true);
    expect(mail.getAttribute('aria-current')).toBe('page');
  });

  it('ArrowDown moves aria-activedescendant; Enter selects', async () => {
    const el = await mount(`
      <k3-nav-menu-item value="a">A</k3-nav-menu-item>
      <k3-nav-menu-item value="b">B</k3-nav-menu-item>
    `);
    const [a, b] = [...el.querySelectorAll('k3-nav-menu-item')] as K3NavMenuItem[];
    el.activateItem(a!);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(el.getAttribute('aria-activedescendant')).toBe(b!.id);
    const spy = vi.fn();
    el.addEventListener('k3-select', spy);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(spy.mock.calls[0]![0].detail).toEqual({ value: 'b' });
  });

  it('implicit re-activation (items added / removed) never scrolls the page; keys still reveal', async () => {
    const proto = Element.prototype as Element & { scrollIntoView?: unknown };
    const original = proto.scrollIntoView;
    const spy = vi.fn();
    proto.scrollIntoView = spy;
    try {
      const el = await mount(`
        <k3-nav-menu-item value="a">A</k3-nav-menu-item>
        <k3-nav-menu-item value="b">B</k3-nav-menu-item>
        <k3-nav-menu-item value="c">C</k3-nav-menu-item>
      `);
      const [a, b, c] = [...el.querySelectorAll('k3-nav-menu-item')] as HTMLElement[];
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
  it('ArrowRight expands; ArrowLeft collapses', async () => {
    const el = await mount(`
      <k3-nav-menu-item value="mail" expandable>
        Mail
        <k3-nav-menu-item slot="children" value="inbox">Inbox</k3-nav-menu-item>
      </k3-nav-menu-item>
    `);
    const mail = el.querySelector('[value="mail"]') as K3NavMenuItem;
    expect(mail.opened).toBe(false);
    el.activateItem(mail);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(mail.opened).toBe(true);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(mail.opened).toBe(false);
  });

  it('promotes nested items without slot into children', async () => {
    const el = await mount(`
      <k3-nav-menu-item value="mail" opened>
        Mail
        <k3-nav-menu-item value="inbox">Inbox</k3-nav-menu-item>
      </k3-nav-menu-item>
    `);
    const mail = el.querySelector(':scope > k3-nav-menu-item') as K3NavMenuItem;
    const inbox = mail.querySelector('k3-nav-menu-item') as K3NavMenuItem;
    await mail.updateComplete;
    expect(inbox.getAttribute('slot')).toBe('children');
    expect(mail.hasChildItems).toBe(true);
    expect(mail.hasAttribute('data-expandable')).toBe(true);
  });

  it('Home / End jump to first / last visible', async () => {
    const el = await mount(`
      <k3-nav-menu-item value="a">A</k3-nav-menu-item>
      <k3-nav-menu-item value="b">B</k3-nav-menu-item>
      <k3-nav-menu-item value="c">C</k3-nav-menu-item>
    `);
    const items = [...el.querySelectorAll('k3-nav-menu-item')] as K3NavMenuItem[];
    el.activateItem(items[1]!);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(el.getAttribute('aria-activedescendant')).toBe(items[0]!.id);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(el.getAttribute('aria-activedescendant')).toBe(items[2]!.id);
  });
});
