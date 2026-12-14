import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/bootstrap/init.js';
import type { K3Divider } from '../../src/components/containment/divider.js';

describe('k3-divider', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    await init({ components: ['k3-divider'], theme: { mode: 'light' } });
  });

  afterEach(() => host.remove());

  async function mount(html: string): Promise<K3Divider> {
    host.innerHTML = html;
    const el = host.querySelector('k3-divider') as K3Divider;
    await el.updateComplete;
    return el;
  }

  it('renders a plain horizontal rule by default', async () => {
    const el = await mount('<k3-divider></k3-divider>');
    expect(el.hasAttribute('data-labeled')).toBe(false);
    expect(el.shadowRoot?.querySelector('hr[part="line"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('.title')).toBeNull();
  });

  it('renders the middle-title pattern with label + size', async () => {
    const el = await mount('<k3-divider label="Shop Now" size="lg"></k3-divider>');
    expect(el.hasAttribute('data-labeled')).toBe(true);
    expect(el.getAttribute('role')).toBe('separator');
    expect(el.getAttribute('aria-label')).toBe('Shop Now');
    const lines = el.shadowRoot!.querySelectorAll('.line');
    expect(lines.length).toBe(2);
    expect(el.shadowRoot!.querySelector('.title')?.textContent?.trim()).toBe('Shop Now');
  });

  it('uses a distinctly larger type scale for size xl than lg', async () => {
    const { K3Divider } = await import('../../src/components/containment/divider.js');
    const sheet = (K3Divider as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(
      /size='lg'\]\) \.title \{[\s\S]*?display-medium-size/,
    );
    expect(cssText).toMatch(
      /size='xl'\]\) \.title \{[\s\S]*?display-large-size/,
    );
  });

  it('uses the default slot as the title when label is empty', async () => {
    const el = await mount('<k3-divider size="xl">Browse</k3-divider>');
    expect(el.hasAttribute('data-labeled')).toBe(true);
    const slot = el.shadowRoot!.querySelector('.title slot') as HTMLSlotElement;
    const slotted = slot
      .assignedNodes({ flatten: true })
      .map((n) => n.textContent ?? '')
      .join('')
      .trim();
    expect(slotted).toBe('Browse');
  });

  it('ignores labeled mode when vertical', async () => {
    const el = await mount('<k3-divider vertical label="Nope"></k3-divider>');
    expect(el.hasAttribute('data-labeled')).toBe(false);
    expect(el.shadowRoot?.querySelector('.title')).toBeNull();
  });
});
