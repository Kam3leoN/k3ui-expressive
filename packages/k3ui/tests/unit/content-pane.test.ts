import { describe, it, expect, afterEach } from 'vitest';
import { init } from '../../src/index.js';
import type { K3ContentPane } from '../../src/components/containment/content-pane.js';

describe('k3-content-pane', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  async function mount(
    html = '<p>Body</p>',
    attrs: Partial<K3ContentPane> = {},
  ): Promise<K3ContentPane> {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-content-pane'],
      theme: { mode: 'light' },
    });
    const el = document.createElement('k3-content-pane') as unknown as K3ContentPane;
    Object.assign(el, attrs);
    el.innerHTML = html;
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  it('defaults to shape=extra-large and scrollable=true', async () => {
    const el = await mount();
    expect(el.shape).toBe('extra-large');
    expect(el.scrollable).toBe(true);
    expect(el.elevated).toBe(false);
    const body = el.shadowRoot!.querySelector('.body')!;
    expect(body.classList.contains('k3-scroll')).toBe(true);
  });

  it('reflects shape attribute', async () => {
    const el = await mount('<p>x</p>', { shape: 'large' });
    expect(el.getAttribute('shape')).toBe('large');
    expect(el.shape).toBe('large');
  });

  it('scrollable=false removes k3-scroll and keeps padding on inner', async () => {
    const el = await mount('<p>x</p>', { scrollable: false });
    await el.updateComplete;
    const body = el.shadowRoot!.querySelector('.body')!;
    const inner = el.shadowRoot!.querySelector('.body-inner')!;
    expect(body.classList.contains('k3-scroll')).toBe(false);
    expect(inner).toBeTruthy();
  });

  it('elevated reflects on the host', async () => {
    const el = await mount('<p>x</p>', { elevated: true });
    expect(el.hasAttribute('elevated')).toBe(true);
    expect(el.elevated).toBe(true);
  });

  it('scroll body uses k3-scroll with an inner pad wrapper', async () => {
    const el = await mount('<p>Tall</p>', { shape: 'extra-large', scrollable: true });
    const body = el.shadowRoot!.querySelector('.body') as HTMLElement;
    const inner = el.shadowRoot!.querySelector('.body-inner') as HTMLElement;
    expect(body.classList.contains('k3-scroll')).toBe(true);
    expect(inner.contains(el.querySelector('p')!)).toBe(false); /* light DOM stays light */
    expect(inner).toBeTruthy();
    expect(el.shadowRoot!.querySelector('slot')).toBeTruthy();
  });

  it('projects light DOM into the inner body', async () => {
    const el = await mount('<p id="c">Content</p>');
    expect(el.querySelector('#c')?.textContent).toBe('Content');
  });

  it('scrollable="false" attribute disables scrolling', async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-content-pane'], theme: { mode: 'light' } });
    const el = document.createElement('k3-content-pane') as unknown as K3ContentPane;
    el.setAttribute('scrollable', 'false');
    document.body.appendChild(el);
    await el.updateComplete;
    expect(el.scrollable).toBe(false);
    expect(el.shadowRoot!.querySelector('.body')!.classList.contains('k3-scroll')).toBe(false);
  });
});
