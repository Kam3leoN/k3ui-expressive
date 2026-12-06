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

  describe('block (adaptive width)', () => {
    it('reflects block and ships full-width host + container styles', async () => {
      const el = await mount(`<k3-button block>Send invite</k3-button>`);
      expect(el.block).toBe(true);
      expect(el.hasAttribute('block')).toBe(true);
      const css = (
        (customElements.get('k3-button') as CustomElementConstructor & {
          styles?: Array<{ cssText?: string }>;
        }).styles ?? []
      )
        .map((s) => s.cssText ?? '')
        .join('');
      expect(css).toMatch(/:host\(\[block\]\)\s*\{[^}]*width:\s*100%/);
      expect(css).toMatch(/:host\(\[block\]\)\s*\.container\s*\{[^}]*width:\s*100%/);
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

  describe('illustrated focus demo', () => {
    it('forwards host data-focus-demo to surface data-k3-focus (real k3-focus-ring)', async () => {
      const el = await mount(`<k3-button data-focus-demo>Save</k3-button>`);
      const btn = surface(el);
      expect(btn.classList.contains('k3-focus-ring')).toBe(true);
      expect(btn.hasAttribute('data-k3-focus')).toBe(true);
      const plain = await mount(`<k3-button>Save</k3-button>`);
      expect(surface(plain).hasAttribute('data-k3-focus')).toBe(false);
    });
  });

  describe('loading / progress', () => {
    it('shows indeterminate progress in the icon slot and blocks activation', async () => {
      const el = await mount(
        `<k3-button loading><span slot="icon">★</span>Save</k3-button>`,
      );
      await el.updateComplete;
      const btn = surface(el);
      expect(btn.getAttribute('aria-busy')).toBe('true');
      expect(el.shadowRoot!.querySelector('.icon.loading')).toBeTruthy();
      const progress = el.shadowRoot!.querySelector('k3-progress');
      expect(progress).toBeTruthy();
      expect(progress!.hasAttribute('indeterminate')).toBe(true);

      const clicks: string[] = [];
      el.addEventListener('k3-click', () => clicks.push('click'));
      btn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(el.hasAttribute('data-pressed')).toBe(false);
      btn.click();
      expect(clicks).toEqual([]);
    });

    it('shows determinate progress when progress is set', async () => {
      const el = await mount(`<k3-button loading progress="0.4">Upload</k3-button>`);
      await el.updateComplete;
      const progress = el.shadowRoot!.querySelector('k3-progress') as HTMLElement & {
        value: number;
        indeterminate: boolean;
      };
      expect(progress).toBeTruthy();
      expect(progress.indeterminate).toBe(false);
      expect(progress.value).toBeCloseTo(0.4);
      expect(surface(el).getAttribute('aria-busy')).toBe('true');
    });

    it('progress alone implies busy without loading attr', async () => {
      const el = await mount(`<k3-button progress="62">Upload</k3-button>`);
      await el.updateComplete;
      const progress = el.shadowRoot!.querySelector('k3-progress') as HTMLElement & {
        value: number;
        indeterminate: boolean;
      };
      expect(el.loading).toBe(false);
      expect(progress.indeterminate).toBe(false);
      /* percent > 1 → treat as percent */
      expect(progress.value).toBeCloseTo(0.62);
      expect(surface(el).getAttribute('aria-busy')).toBe('true');
    });
  });

  describe('elevated (M3)', () => {
    it('paints surface-container-low (not transparent / primary fill)', async () => {
      const el = await mount(`<k3-button variant="elevated">Share</k3-button>`);
      const btn = surface(el);
      const cs = getComputedStyle(btn);
      expect(btn.classList.contains('elevated')).toBe(true);
      expect(cs.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      /* Label uses primary — not on-primary (filled). */
      expect(cs.color).not.toBe(cs.backgroundColor);
    });

    it('drops elevation shadow when disabled', async () => {
      const css = (
        (customElements.get('k3-button') as CustomElementConstructor & {
          styles?: Array<{ cssText?: string }>;
        }).styles ?? []
      )
        .map((s) => s.cssText ?? '')
        .join('');
      expect(css).toMatch(/:host\(\[disabled\]\)\s*\.elevated\s*\{[^}]*box-shadow:\s*none/);
      const el = await mount(`<k3-button variant="elevated" disabled>Share</k3-button>`);
      const shadow = getComputedStyle(surface(el)).boxShadow;
      /* jsdom may report '' for none — reject the resting dual-layer elevation */
      expect(shadow === 'none' || shadow === '' || shadow === 'rgba(0, 0, 0, 0) 0px 0px 0px 0px').toBe(
        true,
      );
    });
  });

  describe('M3 Expressive parity', () => {
    const stylesCss = () =>
      (
        (customElements.get('k3-button') as CustomElementConstructor & {
          styles?: Array<{ cssText?: string }>;
        }).styles ?? []
      )
        .map((s) => s.cssText ?? '')
        .join('');

    it('uses outline stroke scale 1 / 1 / 1 / 2 / 3 dp by size', () => {
      const css = stylesCss();
      expect(css).toContain('--k3-btn-outline-width: 0.0625rem');
      expect(css).toMatch(/size='lg'[\s\S]*?--k3-btn-outline-width:\s*0\.125rem/);
      expect(css).toMatch(/size='xl'[\s\S]*?--k3-btn-outline-width:\s*0\.1875rem/);
      expect(css).toContain('var(--k3-btn-outline-width)');
    });

    it('applies standalone toggle color matrix (filled off · tonal on · outlined on)', () => {
      const css = stylesCss();
      expect(css).toContain('surface-container');
      expect(css).toContain('on-surface-variant');
      expect(css).toContain('--k3-sys-color-secondary');
      expect(css).toContain('on-secondary');
      expect(css).toContain('inverse-surface');
      expect(css).toContain('inverse-on-surface');
      expect(css).toContain(':host([toggle]:not([selected]):not([data-bg])) .filled');
      expect(css).toContain(':host([selected]:not([data-group-select])) .tonal');
      expect(css).toContain(':host([selected]:not([data-group-select])) .outlined');
    });

    it('keeps host hit area ≥48dp while paint stays at size height (XS/SM)', () => {
      const css = stylesCss();
      expect(css).toContain('--k3-btn-hit: var(--k3-sys-touch-target, 3rem)');
      expect(css).toContain('min-height: max(var(--k3-btn-height), var(--k3-btn-hit))');
      expect(css).toContain('min-width: max(var(--k3-btn-height), var(--k3-btn-hit))');
      expect(css).toContain(":host([size='xs'])");
      expect(css).toContain('--k3-btn-height: 2rem');
      expect(css).toMatch(/:host\(\[data-bg\]\)\s*\{[^}]*min-height:\s*var\(--k3-btn-height\)/);
    });

    it('reflects data-has-icon and tightens leading pad (SM optical)', async () => {
      const css = stylesCss();
      expect(css).toContain('--k3-btn-pad-inline-start: var(--k3-btn-pad-inline)');
      expect(css).toContain(":host([data-has-icon][size='sm'])");
      expect(css).toContain('--k3-btn-pad-inline-start: 0.75rem');
      expect(css).toContain(":host([data-has-icon][size='md'])");
      expect(css).toContain('--k3-btn-pad-inline-start: 1rem');
      const el = document.createElement('k3-button') as K3Button;
      el.innerHTML = `<span slot="icon">★</span>Like`;
      host.appendChild(el);
      await el.updateComplete;
      await Promise.resolve();
      await el.updateComplete;
      expect(el.hasAttribute('data-has-icon')).toBe(true);
      expect(el.hasAttribute('data-has-trailing')).toBe(false);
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
