import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/index.js';
import type { K3Button } from '../../src/components/actions/button.js';
import { hasAssociatedForm, listenSubmit } from './helpers/form-submit.js';

describe('k3-button', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-button'], theme: { mode: 'light' } });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  const mount = async (html: string): Promise<K3Button> => {
    host.innerHTML = html;
    const el = host.querySelector('k3-button') as K3Button;
    await el.updateComplete;
    return el;
  };

  const surface = (el: K3Button): HTMLElement =>
    el.shadowRoot!.querySelector('.container') as HTMLElement;

  describe('slots / press', () => {
    it('renders slots and emits press lifecycle', async () => {
      const el = document.createElement('k3-button') as K3Button;
      el.innerHTML = `<span slot="icon">★</span>Label<span slot="trailing-icon">→</span>`;
      host.appendChild(el);
      await el.updateComplete;
      await el.updateComplete;

      const presses: string[] = [];
      el.addEventListener('k3-press-start', () => presses.push('start'));
      el.addEventListener('k3-press-end', () => presses.push('end'));
      el.addEventListener('k3-click', () => presses.push('click'));

      const btn = surface(el);
      btn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(el.hasAttribute('data-pressed')).toBe(true);
      btn.dispatchEvent(new Event('pointerup', { bubbles: true }));
      btn.click();

      expect(presses).toEqual(['start', 'end', 'click']);
      expect(el.shadowRoot!.querySelector('.icon.has')).toBeTruthy();
      expect(el.shadowRoot!.querySelector('.trailing.has')).toBeTruthy();
      expect(el.shadowRoot!.querySelector('.label.has')).toBeTruthy();
    });
  });

  describe('a11y toggle', () => {
    it('action button has no aria-pressed; toggle does', async () => {
      const action = await mount(`<k3-button>Save</k3-button>`);
      expect(surface(action).hasAttribute('aria-pressed')).toBe(false);

      const toggle = await mount(`<k3-button toggle>Mute</k3-button>`);
      const btn = surface(toggle);
      expect(btn.getAttribute('aria-pressed')).toBe('false');
      btn.click();
      await toggle.updateComplete;
      expect(toggle.selected).toBe(true);
      expect(btn.getAttribute('aria-pressed')).toBe('true');
    });
  });

  describe('disabled-interactive', () => {
    it('stays focusable with aria-disabled and does not activate', async () => {
      const el = await mount(
        `<k3-button disabled disabled-interactive>Save</k3-button>`,
      );
      const btn = surface(el) as HTMLButtonElement;
      expect(btn.disabled).toBe(false);
      expect(btn.getAttribute('aria-disabled')).toBe('true');
      expect(btn.tabIndex).toBe(0);
      btn.focus();
      expect(el.shadowRoot!.activeElement).toBe(btn);

      const clicks: string[] = [];
      el.addEventListener('k3-click', () => clicks.push('click'));
      btn.click();
      expect(clicks).toEqual([]);
    });

    it('hard-disabled is not focusable', async () => {
      const el = await mount(`<k3-button disabled>Save</k3-button>`);
      const btn = surface(el) as HTMLButtonElement;
      expect(btn.disabled).toBe(true);
    });
  });

  describe('forwarded ARIA', () => {
    it('mirrors labelledby / describedby / current / busy onto the surface', async () => {
      const el = await mount(
        `<k3-button aria-labelledby="t" aria-describedby="d" aria-current="page" aria-busy="true">Go</k3-button>`,
      );
      const btn = surface(el);
      expect(btn.getAttribute('aria-labelledby')).toBe('t');
      expect(btn.getAttribute('aria-describedby')).toBe('d');
      expect(btn.getAttribute('aria-current')).toBe('page');
      expect(btn.getAttribute('aria-busy')).toBe('true');
    });
  });

  describe('link', () => {
    it('href renders an anchor with target/rel', async () => {
      const el = await mount(
        `<k3-button href="https://example.com" target="_blank">Docs</k3-button>`,
      );
      const a = el.shadowRoot!.querySelector('a.container')!;
      expect(a.getAttribute('href')).toBe('https://example.com');
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toContain('noopener');
      expect(el.shadowRoot!.querySelector('button')).toBeNull();
    });
  });

  describe('form', () => {
    it('type=submit requests form submit via ElementInternals', async () => {
      host.innerHTML = `<form><k3-button type="submit">Send</k3-button></form>`;
      const form = host.querySelector('form')!;
      const el = host.querySelector('k3-button') as K3Button;
      await el.updateComplete;
      if (!hasAssociatedForm(el)) {
        expect(el.internals).toBeTruthy();
        return;
      }

      const sub = listenSubmit(form);
      surface(el).click();
      await Promise.resolve();
      await Promise.resolve();
      expect(sub.count).toBe(1);
      expect(sub.submitter).toBe(el);
      sub.dispose();
    });

    it('type=reset resets the associated form', async () => {
      host.innerHTML = `
        <form>
          <input name="q" value="typed" />
          <k3-button type="reset">Clear</k3-button>
        </form>
      `;
      const form = host.querySelector('form')!;
      const input = form.querySelector('input')!;
      const el = host.querySelector('k3-button') as K3Button;
      await el.updateComplete;
      input.value = 'changed';
      if (!hasAssociatedForm(el)) {
        expect(el.internals).toBeTruthy();
        return;
      }

      surface(el).click();
      await Promise.resolve();
      await Promise.resolve();
      expect(input.value).toBe('typed');
    });
  });
});
