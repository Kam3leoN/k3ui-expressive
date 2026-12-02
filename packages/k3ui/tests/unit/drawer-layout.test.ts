import { describe, it, expect, afterEach } from 'vitest';
import { init } from '../../src/index.js';
import type { K3DrawerLayout } from '../../src/components/navigation/drawer-layout.js';

async function mountDrawer(
  attrs: Partial<K3DrawerLayout> & Record<string, unknown> = {},
): Promise<K3DrawerLayout> {
  window.K3UI_MANUAL = true;
  await init({ components: ['k3-drawer-layout'], theme: { mode: 'light' } });
  const el = document.createElement('k3-drawer-layout') as K3DrawerLayout;
  Object.assign(el, attrs);
  el.innerHTML = `
    <aside slot="start"><button type="button">Nav</button></aside>
    <div slot="content"><button type="button">Main</button></div>
    <aside slot="end"><button type="button">End</button></aside>
  `;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

describe('k3-drawer-layout', () => {
  afterEach(() => {
    document.querySelectorAll('k3-drawer-layout').forEach((n) => n.remove());
  });

  it('defaults mode to auto', async () => {
    const el = await mountDrawer();
    expect(el.mode).toBe('auto');
    expect(el.getAttribute('mode')).toBe('auto');
    expect(['side', 'push', 'over']).toContain(el.dataset.startMode);
    el.remove();
  });

  it('openStart / closeStart toggles start-opened and emits change', async () => {
    const el = await mountDrawer({ mode: 'side' });
    const events: Array<{ side: string; opened: boolean }> = [];
    el.addEventListener('k3-drawer-change', ((e: CustomEvent) => {
      events.push(e.detail);
    }) as EventListener);

    el.openStart();
    await el.updateComplete;
    expect(el.startOpened).toBe(true);
    expect(el.hasAttribute('start-opened')).toBe(true);
    expect(events.at(-1)).toEqual({ side: 'start', opened: true });

    el.closeStart();
    await el.updateComplete;
    expect(el.startOpened).toBe(false);
    expect(el.hasAttribute('start-opened')).toBe(false);
    expect(events.at(-1)).toEqual({ side: 'start', opened: false });
    el.remove();
  });

  it('over mode sets inert on content when opened', async () => {
    const el = await mountDrawer({ mode: 'over' });
    const inner = el.shadowRoot?.querySelector('.content-inner') as HTMLElement;
    expect(inner.hasAttribute('inert')).toBe(false);

    el.openStart();
    await el.updateComplete;
    expect(inner.hasAttribute('inert')).toBe(true);

    el.closeStart();
    await el.updateComplete;
    expect(inner.hasAttribute('inert')).toBe(false);
    el.remove();
  });

  it('Escape closes an over drawer', async () => {
    const el = await mountDrawer({ mode: 'over', startOpened: true });
    await el.updateComplete;
    expect(el.startOpened).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(el.startOpened).toBe(false);
    el.remove();
  });

  it('side mode keeps content not inert when opened', async () => {
    const el = await mountDrawer({ mode: 'side', startOpened: true });
    await el.updateComplete;
    const inner = el.shadowRoot?.querySelector('.content-inner') as HTMLElement;
    expect(el.dataset.startMode).toBe('side');
    expect(inner.hasAttribute('inert')).toBe(false);
    el.remove();
  });
});
