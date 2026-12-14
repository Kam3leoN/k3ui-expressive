import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { init } from '../../src/index.js';
import type { K3Thumbs } from '../../src/components/inputs/thumbs.js';
import { formatThumbsCount } from '../../src/components/inputs/thumbs.js';

describe('k3-thumbs', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    window.K3UX_MANUAL = true;
    /* Peer catalog is MANUAL — register the connected group children. */
    await import('../../../k3ui/src/components/actions/button.js');
    await import('../../../k3ui/src/components/actions/button-group.js');
    await init();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  async function mount(html: string): Promise<K3Thumbs> {
    host.innerHTML = html;
    const el = host.querySelector('k3-thumbs') as K3Thumbs;
    await el.updateComplete;
    const group = el.shadowRoot?.querySelector('k3-button-group') as
      | (HTMLElement & { updateComplete?: Promise<unknown> })
      | null;
    await group?.updateComplete;
    const buttons = el.shadowRoot?.querySelectorAll('k3-button') ?? [];
    await Promise.all(
      [...buttons].map((b) => (b as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete),
    );
    return el;
  }

  async function clickSide(el: K3Thumbs, side: 'up' | 'down'): Promise<void> {
    const btnHost = el.shadowRoot!.querySelector(`.is-${side}`) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await btnHost.updateComplete;
    const surface = btnHost.shadowRoot!.querySelector('button, a') as HTMLElement;
    surface.click();
    await el.updateComplete;
  }

  it('defaults to value 0 · no vote · dual counts', async () => {
    const el = await mount(`<k3-thumbs></k3-thumbs>`);
    expect(el.getValue()).toBe(0);
    expect(el.getVote()).toBe('');
    expect(el.getUpCount()).toBe(0);
    expect(el.getDownCount()).toBe(0);
    expect(el.shadowRoot!.querySelector('.count-up')?.textContent).toBe('0');
    expect(el.shadowRoot!.querySelector('.count-down')?.textContent).toBe('0');
  });

  it('renders connected button-group with dislike count before icon', async () => {
    const el = await mount(`<k3-thumbs up-count="3" down-count="1"></k3-thumbs>`);
    const group = el.shadowRoot!.querySelector('k3-button-group');
    expect(group?.getAttribute('variant')).toBe('connected');
    expect(el.shadowRoot!.querySelector('.count-up')?.textContent).toBe('3');
    expect(el.shadowRoot!.querySelector('.count-down')?.textContent).toBe('1');
    expect(el.getValue()).toBe(2);

    const down = el.shadowRoot!.querySelector('.is-down')!;
    const downCount = down.querySelector('.count-down');
    const downIcon = down.querySelector('[slot="trailing-icon"]');
    expect(downCount).toBeTruthy();
    expect(downIcon).toBeTruthy();
    /* Count precedes trailing-icon in light DOM order. */
    expect(
      [...down.childNodes]
        .filter((n) => n.nodeType === Node.ELEMENT_NODE)
        .indexOf(downCount!),
    ).toBeLessThan(
      [...down.childNodes]
        .filter((n) => n.nodeType === Node.ELEMENT_NODE)
        .indexOf(downIcon!),
    );
  });

  it('upvote increments upCount and sets vote=up', async () => {
    const el = await mount(`<k3-thumbs up-count="17" down-count="2"></k3-thumbs>`);
    const onChange = vi.fn();
    el.addEventListener('k3-change', onChange as EventListener);
    await clickSide(el, 'up');
    expect(el.getUpCount()).toBe(18);
    expect(el.getDownCount()).toBe(2);
    expect(el.getValue()).toBe(16);
    expect(el.getVote()).toBe('up');
    expect(onChange).toHaveBeenCalledTimes(1);
    const detail = (onChange.mock.calls[0]![0] as CustomEvent).detail;
    expect(detail.vote).toBe('up');
    expect(detail.upCount).toBe(18);
    expect(detail.downCount).toBe(2);
  });

  it('downvote increments downCount', async () => {
    const el = await mount(`<k3-thumbs up-count="17" down-count="0"></k3-thumbs>`);
    await clickSide(el, 'down');
    expect(el.getVote()).toBe('down');
    expect(el.getDownCount()).toBe(1);
    expect(el.getUpCount()).toBe(17);
  });

  it('toggling the same thumb clears the vote', async () => {
    const el = await mount(`<k3-thumbs up-count="10" down-count="0" vote="up"></k3-thumbs>`);
    await clickSide(el, 'up');
    expect(el.getVote()).toBe('');
    expect(el.getUpCount()).toBe(9);
  });

  it('switching from down to up adjusts both counts', async () => {
    const el = await mount(`<k3-thumbs up-count="10" down-count="1" vote="down"></k3-thumbs>`);
    await clickSide(el, 'up');
    expect(el.getVote()).toBe('up');
    expect(el.getUpCount()).toBe(11);
    expect(el.getDownCount()).toBe(0);
  });

  it('legacy value-only still works', async () => {
    const el = await mount(`<k3-thumbs value="17"></k3-thumbs>`);
    expect(el.getUpCount()).toBe(17);
    await clickSide(el, 'up');
    expect(el.getValue()).toBe(18);
    expect(el.getVote()).toBe('up');
  });

  it('repeated down toggles ±1 and keeps upCount (legacy value)', async () => {
    const el = await mount(`<k3-thumbs value="17"></k3-thumbs>`);
    expect(el.getUpCount()).toBe(17);
    expect(el.getDownCount()).toBe(0);

    await clickSide(el, 'down');
    expect(el.getVote()).toBe('down');
    expect(el.getUpCount()).toBe(17);
    expect(el.getDownCount()).toBe(1);

    await clickSide(el, 'down');
    expect(el.getVote()).toBe('');
    expect(el.getUpCount()).toBe(17);
    expect(el.getDownCount()).toBe(0);

    await clickSide(el, 'down');
    expect(el.getVote()).toBe('down');
    expect(el.getUpCount()).toBe(17);
    expect(el.getDownCount()).toBe(1);
  });

  it('up and down both toggle exclusively', async () => {
    const el = await mount(`<k3-thumbs up-count="10" down-count="2"></k3-thumbs>`);
    await clickSide(el, 'up');
    expect(el.getVote()).toBe('up');
    expect(el.getUpCount()).toBe(11);
    expect(el.getDownCount()).toBe(2);

    await clickSide(el, 'down');
    expect(el.getVote()).toBe('down');
    expect(el.getUpCount()).toBe(10);
    expect(el.getDownCount()).toBe(3);
  });

  it('respects min / max clamps on net value', async () => {
    const el = await mount(`<k3-thumbs up-count="0" down-count="0" min="0" max="2"></k3-thumbs>`);
    await clickSide(el, 'down');
    expect(el.getValue()).toBe(0);
    el.setCounts(2, 0);
    await el.updateComplete;
    await clickSide(el, 'up');
    expect(el.getValue()).toBe(2);
  });

  it('readonly / disabled ignore clicks', async () => {
    const ro = await mount(`<k3-thumbs up-count="5" readonly></k3-thumbs>`);
    await clickSide(ro, 'up');
    expect(ro.getUpCount()).toBe(5);

    const dis = await mount(`<k3-thumbs up-count="5" disabled></k3-thumbs>`);
    await clickSide(dis, 'up');
    expect(dis.getUpCount()).toBe(5);
  });

  it('setVote / clearVote work programmatically', async () => {
    const el = await mount(`<k3-thumbs up-count="5" down-count="0"></k3-thumbs>`);
    el.setVote('up');
    await el.updateComplete;
    expect(el.getVote()).toBe('up');
    expect(el.getUpCount()).toBe(6);
    el.clearVote();
    await el.updateComplete;
    expect(el.getVote()).toBe('');
    expect(el.getUpCount()).toBe(5);
  });

  it('formatThumbsCount compacta', () => {
    expect(formatThumbsCount(3)).toBe('3');
    expect(formatThumbsCount(1500)).toBe('1.5k');
    expect(formatThumbsCount(12000)).toBe('12k');
  });

  it('reflects size and pressed state', async () => {
    const el = await mount(
      `<k3-thumbs size="lg" vote="up" up-count="3" down-count="0"></k3-thumbs>`,
    );
    expect(el.getAttribute('size')).toBe('lg');
    const up = el.shadowRoot!.querySelector('.is-up') as HTMLElement;
    expect(up.hasAttribute('selected')).toBe(true);
  });
});
