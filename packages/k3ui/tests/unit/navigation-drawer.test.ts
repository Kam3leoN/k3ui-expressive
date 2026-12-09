import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/navigation/navigation-drawer.js';
import '../../src/components/navigation/navigation-drawer-item.js';
import { K3NavigationDrawer } from '../../src/components/navigation/navigation-drawer.js';

function mailDrawer(extra = ''): K3NavigationDrawer {
  const el = document.createElement('k3-navigation-drawer') as K3NavigationDrawer;
  el.setAttribute('headline', 'Mail');
  el.setAttribute('open', '');
  el.innerHTML = `
    <k3-navigation-drawer-item value="inbox" icon="inbox" selected-icon="inbox" badge="3" label="Inbox"></k3-navigation-drawer-item>
    <k3-navigation-drawer-item value="outbox" icon="send" label="Outbox"></k3-navigation-drawer-item>
    <k3-navigation-drawer-item type="divider"></k3-navigation-drawer-item>
    <k3-navigation-drawer-item type="section" label="Personal folders"></k3-navigation-drawer-item>
    <k3-navigation-drawer-item value="work" icon="folder" label="Work"></k3-navigation-drawer-item>
    ${extra}
  `;
  return el;
}

describe('k3-navigation-drawer', () => {
  let el: K3NavigationDrawer;

  beforeEach(async () => {
    el = mailDrawer();
    el.value = 'inbox';
    document.body.append(el);
    await el.updateComplete;
    await Promise.all(
      [...el.querySelectorAll('k3-navigation-drawer-item')].map(
        (n) => (n as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete,
      ),
    );
  });

  afterEach(() => el.remove());

  it('defaults to standard start variant', () => {
    expect(el.variant).toBe('standard');
    expect(el.position).toBe('start');
    expect(el.open).toBe(true);
  });

  it('sets width CSS variable from numeric width', async () => {
    el.width = 280;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--k3-navigation-drawer-width')).toBe('280px');
  });

  it('marks the active destination from value', async () => {
    const inbox = el.querySelector('k3-navigation-drawer-item[value="inbox"]') as HTMLElement & {
      active: boolean;
    };
    expect(inbox.active).toBe(true);
  });

  it('emits k3-change when a destination is chosen', async () => {
    const events: unknown[] = [];
    el.addEventListener('k3-change', (e) => events.push((e as CustomEvent).detail));
    const outbox = el.querySelector('k3-navigation-drawer-item[value="outbox"]') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await outbox.updateComplete;
    outbox.shadowRoot!.querySelector('button.row')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(el.value).toBe('outbox');
    expect(events).toEqual([{ value: 'outbox' }]);
  });

  it('supports dense and position=end', async () => {
    el.dense = true;
    el.position = 'end';
    await el.updateComplete;
    expect(el.hasAttribute('dense')).toBe(true);
    expect(el.getAttribute('position')).toBe('end');
  });

  it('expands nested sections via expandSection', async () => {
    el.remove();
    el = document.createElement('k3-navigation-drawer') as K3NavigationDrawer;
    el.open = true;
    el.innerHTML = `
      <k3-navigation-drawer-item value="home" icon="home" label="Home"></k3-navigation-drawer-item>
      <k3-navigation-drawer-item value="projects" icon="folder" label="Projects">
        <k3-navigation-drawer-item value="current" label="Current"></k3-navigation-drawer-item>
        <k3-navigation-drawer-item value="archived" label="Archived"></k3-navigation-drawer-item>
      </k3-navigation-drawer-item>
    `;
    document.body.append(el);
    await el.updateComplete;
    const projects = el.querySelector(
      'k3-navigation-drawer-item[value="projects"]',
    ) as HTMLElement & { updateComplete: Promise<unknown>; expanded: boolean };
    await projects.updateComplete;
    el.expandSection('projects');
    await projects.updateComplete;
    expect(el.isSectionExpanded('projects')).toBe(true);
    expect(projects.expanded).toBe(true);
  });

  it('renders href destinations as anchors with aria-current', async () => {
    el.remove();
    el = document.createElement('k3-navigation-drawer') as K3NavigationDrawer;
    el.open = true;
    el.value = 'home';
    el.innerHTML = `<k3-navigation-drawer-item value="home" href="#/home" label="Home" icon="home"></k3-navigation-drawer-item>`;
    document.body.append(el);
    await el.updateComplete;
    const item = el.querySelector('k3-navigation-drawer-item') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await item.updateComplete;
    const a = item.shadowRoot!.querySelector('a.row');
    expect(a).toBeTruthy();
    expect(a!.getAttribute('aria-current')).toBe('page');
  });

  it('modal show/hide and Escape dismiss', async () => {
    el.variant = 'modal';
    el.open = false;
    el.dismissible = true;
    await el.updateComplete;
    await el.show();
    expect(el.open).toBe(true);

    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    /* overlay stack listens on document */
    document.dispatchEvent(esc);
    await vi.waitFor(() => expect(el.open).toBe(false));
  });

  it('setBadge updates trailing count', async () => {
    el.setBadge('inbox', '9');
    const inbox = el.querySelector('k3-navigation-drawer-item[value="inbox"]') as HTMLElement & {
      badge: string;
      updateComplete: Promise<unknown>;
    };
    await inbox.updateComplete;
    expect(inbox.badge).toBe('9');
  });

  it('does not trap page scroll on standard drawers (overscroll Y only on modal)', () => {
    const sheet = (K3NavigationDrawer as unknown as { styles: Array<{ cssText?: string }> })
      .styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(
      /:host\(\[variant='modal'\]\)\s+\.nav\s*\{[^}]*overscroll-behavior-y:\s*contain/,
    );
    const withoutModal = cssText.replace(
      /:host\(\[variant='modal'\]\)\s+\.nav\s*\{[^}]*\}/g,
      '',
    );
    expect(withoutModal).not.toMatch(/\.nav\s*\{[^}]*overscroll-behavior-y:\s*contain/);
  });
});
