import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/index.js';
import '../../src/components/inputs/checkbox.js';
import '../../src/components/inputs/radio.js';
import type { K3Checkbox } from '../../src/components/inputs/checkbox.js';
import type { K3Radio } from '../../src/components/inputs/radio.js';
describe('disabled-interactive on form controls', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-select'], theme: { mode: 'light' } });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('k3-checkbox stays focusable without toggling', async () => {
    host.innerHTML = `<k3-checkbox disabled disabled-interactive>Notify</k3-checkbox>`;
    const el = host.querySelector('k3-checkbox') as K3Checkbox;
    await el.updateComplete;
    const btn = el.shadowRoot!.querySelector('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    expect(btn.tabIndex).toBe(0);
    btn.focus();
    expect(el.shadowRoot!.activeElement).toBe(btn);
    btn.click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
  });

  it('k3-radio stays focusable without selecting', async () => {
    host.innerHTML = `<k3-radio disabled disabled-interactive name="x" value="a">A</k3-radio>`;
    const el = host.querySelector('k3-radio') as K3Radio;
    await el.updateComplete;
    const btn = el.shadowRoot!.querySelector('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    btn.click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
  });

  it('k3-select keeps trigger focusable when disabled-interactive', async () => {
    host.innerHTML = `
      <k3-select disabled disabled-interactive label="Size" value="1">
        <k3-menu-item value="1">One</k3-menu-item>
      </k3-select>`;
    const el = host.querySelector('k3-select') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    await el.updateComplete;
    await customElements.whenDefined('k3-text-field');
    const field = el.shadowRoot!.querySelector('k3-text-field')!;
    await (field as HTMLElement & { updateComplete: Promise<void> }).updateComplete;
    const input = field.shadowRoot!.querySelector('input') as HTMLInputElement;
    expect(input.disabled).toBe(false);
    expect(input.getAttribute('aria-disabled')).toBe('true');
    expect(input.tabIndex).toBe(0);
  });
});