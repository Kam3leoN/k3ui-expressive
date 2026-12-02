import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/containment/swap-panel.js';
import type { K3SwapPanel } from '../../src/components/containment/swap-panel.js';

const FROM = JSON.stringify({ name: 'Ethereum', symbol: 'ETH', balance: 1.2 });
const TO = JSON.stringify({ name: 'USD Coin', symbol: 'USDC' });
const QUOTE = JSON.stringify({ output: '1820.4', rate: '1 ETH = 3640.8 USDC' });

describe('k3-swap-panel', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  async function mount(html: string): Promise<K3SwapPanel> {
    host.innerHTML = html;
    const el = host.querySelector('k3-swap-panel') as K3SwapPanel;
    await el.updateComplete;
    return el;
  }

  it('amount input fires k3-amount-change', async () => {
    const el = await mount(
      `<k3-swap-panel from='${FROM}' to='${TO}' amount="0.5" status="ready" quote='${QUOTE}'></k3-swap-panel>`,
    );
    expect(customElements.get('k3-swap-panel')).toBeTruthy();

    const onAmount = vi.fn();
    el.addEventListener('k3-amount-change', onAmount as EventListener);
    const input = el.shadowRoot!.querySelector('.amount') as HTMLInputElement;
    input.value = '1.25';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;

    expect(onAmount).toHaveBeenCalledTimes(1);
    expect((onAmount.mock.calls[0]![0] as CustomEvent).detail).toEqual({ amount: '1.25' });
  });

  it('flip fires k3-flip', async () => {
    const el = await mount(
      `<k3-swap-panel from='${FROM}' to='${TO}' status="ready"></k3-swap-panel>`,
    );
    const onFlip = vi.fn();
    el.addEventListener('k3-flip', onFlip as EventListener);

    (el.shadowRoot!.querySelector('.flip') as HTMLButtonElement).click();
    await el.updateComplete;

    expect(onFlip).toHaveBeenCalledTimes(1);
    expect(el.shadowRoot!.querySelector('.flip')?.classList.contains('is-flipped')).toBe(true);
  });

  it('submit fires k3-submit', async () => {
    const el = await mount(
      `<k3-swap-panel from='${FROM}' to='${TO}' status="ready" quote='${QUOTE}'></k3-swap-panel>`,
    );
    const onSubmit = vi.fn();
    el.addEventListener('k3-submit', onSubmit as EventListener);

    (el.shadowRoot!.querySelector('.submit') as HTMLButtonElement).click();
    await el.updateComplete;

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
