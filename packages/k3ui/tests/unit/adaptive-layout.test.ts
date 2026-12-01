import { describe, it, expect } from 'vitest';
import { init } from '../../src/index.js';
import type { K3AdaptiveLayout } from '../../src/components/containment/adaptive-layout.js';

async function mountAdaptive(
  attrs: Partial<K3AdaptiveLayout> & Record<string, unknown> = {},
): Promise<K3AdaptiveLayout> {
  window.K3UI_MANUAL = true;
  await init({ components: ['k3-adaptive-layout'], theme: { mode: 'light' } });
  const el = document.createElement('k3-adaptive-layout') as K3AdaptiveLayout;
  Object.assign(el, attrs);
  el.innerHTML = `
    <div slot="list">List</div>
    <div slot="detail">Detail</div>
  `;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

describe('k3-adaptive-layout', () => {
  it('reflects variant, show, and layout window dataset', async () => {
    const el = await mountAdaptive({ variant: 'list-detail', show: 'detail' });
    expect(el.getAttribute('variant')).toBe('list-detail');
    expect(el.getAttribute('show')).toBe('detail');
    expect(el.dataset.layout).toBe('list-detail');
    expect(['compact', 'medium', 'expanded']).toContain(el.dataset.window);
    expect(el.shadowRoot?.querySelector('[part="list"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="detail"]')).toBeTruthy();
    el.remove();
  });

  it('renders feed variant with default slot', async () => {
    const el = await mountAdaptive({ variant: 'feed' });
    el.textContent = 'Card';
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[part="feed"]')).toBeTruthy();
    el.remove();
  });
});