import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { init } from '../../src/bootstrap/init.js';
import type { K3ScrollPicker } from '../../src/components/pickers/scroll-picker.js';

describe('k3-scroll-picker', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await import('../../../k3ui/src/components/pickers/scroll-wheel.js');
    await import('../../src/components/pickers/scroll-picker.js');
    await init();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  async function mount(markup: string): Promise<K3ScrollPicker> {
    host.innerHTML = markup;
    const el = host.querySelector('k3-scroll-picker') as K3ScrollPicker;
    await el.updateComplete;
    await customElements.whenDefined('k3-scroll-wheel');
    await el.updateComplete;
    return el;
  }

  it('initializes value across columns', async () => {
    const el = await mount(
      `<k3-scroll-picker length="3" value="CAT" allowed-chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ"></k3-scroll-picker>`,
    );
    expect(el.getValue()).toBe('CAT');
  });

  it('scroll wheel change updates value and emits k3-change', async () => {
    const el = await mount(
      `<k3-scroll-picker length="1" value="A" allowed-chars="AB" show-preview="false" show-submit-button="false"></k3-scroll-picker>`,
    );
    const onChange = vi.fn();
    el.addEventListener('k3-change', onChange as EventListener);
    const wheel = el.shadowRoot!.querySelector('k3-scroll-wheel') as HTMLElement & {
      setValue: (v: string) => void;
    };
    expect(wheel).toBeTruthy();
    wheel.setValue('B');
    await el.updateComplete;
    expect(el.getValue()).toBe('B');
    expect(onChange).toHaveBeenCalled();
  });

  it('forwards size to scroll wheels', async () => {
    const el = await mount(
      `<k3-scroll-picker length="2" value="AB" size="sm"></k3-scroll-picker>`,
    );
    expect(el.getAttribute('size')).toBe('sm');
    const wheels = [...el.shadowRoot!.querySelectorAll('k3-scroll-wheel')];
    expect(wheels).toHaveLength(2);
    expect(wheels.every((w) => w.getAttribute('size') === 'sm')).toBe(true);
  });

  it('submit emits k3-submit and shows saved state', async () => {
    const el = await mount(
      `<k3-scroll-picker length="2" value="AB" show-submit-button submit-text="Go" submitted-text="Done"></k3-scroll-picker>`,
    );
    const onSubmit = vi.fn();
    el.addEventListener('k3-submit', onSubmit as EventListener);
    const submit = el.shadowRoot!.querySelector('[part="submit"]') as HTMLButtonElement;
    submit.click();
    await el.updateComplete;
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: 'AB' } }),
    );
    expect(el.hasAttribute('saved')).toBe(true);
    el.resetSaved();
    expect(el.hasAttribute('saved')).toBe(false);
  });
});
