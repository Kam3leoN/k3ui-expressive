import { describe, it, expect, vi } from 'vitest';
import { init } from '../../src/index.js';
import type { K3SplitPane } from '../../src/components/containment/split-pane.js';
import { splitPaneStyles } from '../../src/components/containment/split-pane.styles.js';

async function mountSplitPane(
  attrs: Partial<K3SplitPane> & Record<string, unknown> = {},
): Promise<K3SplitPane> {
  window.K3UI_MANUAL = true;
  await init({ components: ['k3-split-pane'], theme: { mode: 'light' } });
  const el = document.createElement('k3-split-pane') as K3SplitPane;
  Object.assign(el, attrs);
  el.innerHTML = `
    <div slot="start">Start</div>
    <div slot="end">End</div>
  `;
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

describe('k3-split-pane (Material 3 Expressive API)', () => {
  it('renders separator with aria values and slots both panes', async () => {
    const el = await mountSplitPane({ value: 40 });
    const handle = el.shadowRoot!.querySelector('[role="separator"]') as HTMLElement;
    expect(handle).toBeTruthy();
    expect(handle.getAttribute('aria-valuenow')).toBe('40');
    expect(handle.getAttribute('aria-valuemin')).toBe('0');
    expect(handle.getAttribute('aria-valuemax')).toBe('100');
    expect(el.hasAttribute('data-with-start')).toBe(true);
    expect(el.hasAttribute('data-with-end')).toBe(true);
    expect(el.style.getPropertyValue('--k3-split-pane-value')).toBe('40%');
    el.remove();
  });

  it('fires input/change + k3-* on snapToValue; honors beforeinput cancel', async () => {
    const el = await mountSplitPane({ value: 50 });
    const onInput = vi.fn();
    const onChange = vi.fn();
    const onK3 = vi.fn();
    el.addEventListener('input', onInput);
    el.addEventListener('change', onChange);
    el.addEventListener('k3-change', onK3);

    el.snapToValue(75);
    await el.updateComplete;
    expect(el.value).toBe(75);
    expect(onInput).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalled();
    expect(onK3).toHaveBeenCalled();

    el.addEventListener('beforeinput', (e) => e.preventDefault());
    el.snapToValue(10);
    expect(el.value).toBe(75);
    el.remove();
  });

  it('snaps to nearest detent; collapse/expand hit min/max', async () => {
    const el = await mountSplitPane({
      value: 40,
      detents: [0, 25, 50, 75, 100],
      min: 0,
      max: 100,
    });
    el.snapToValue(30);
    expect(el.value).toBe(25);
    el.collapse();
    expect(el.value).toBe(0);
    el.expand();
    expect(el.value).toBe(100);
    el.remove();
  });

  it('keyboard arrows nudge value; Home/End jump', async () => {
    const el = await mountSplitPane({ value: 50, step: 5 });
    const handle = el.shadowRoot!.querySelector('[role="separator"]') as HTMLElement;
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(el.value).toBe(55);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(el.value).toBe(0);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(el.value).toBe(100);
    el.remove();
  });

  it('orientation vertical sets data-vertical; disabled hides interactive chrome', async () => {
    const el = await mountSplitPane({ orientation: 'vertical', disabled: true });
    await el.updateComplete;
    expect(el.hasAttribute('data-vertical')).toBe(true);
    expect(el.currentOrientation).toBe('vertical');
    const handle = el.shadowRoot!.querySelector('[role="separator"]') as HTMLElement;
    expect(handle.getAttribute('tabindex')).toBeNull();
    expect(handle.getAttribute('aria-disabled')).toBe('true');
    expect(handle.querySelector('.handle')).toBeNull();
    el.remove();
  });

  it('value 0 / 100 marks the collapsed pane inert (full collapse)', async () => {
    const el = await mountSplitPane({ value: 0 });
    const start = el.shadowRoot!.querySelector('.start') as HTMLElement;
    const end = el.shadowRoot!.querySelector('.end') as HTMLElement;
    expect(start.hasAttribute('inert')).toBe(true);
    expect(end.hasAttribute('inert')).toBe(false);

    el.snapToValue(100);
    await el.updateComplete;
    expect(start.hasAttribute('inert')).toBe(false);
    expect(end.hasAttribute('inert')).toBe(true);

    /* Trailing must use flex-basis 0% (not auto) — else content leaves a strip at 100 */
    const cssText = splitPaneStyles.map((s) => s.cssText).join('\n');
    expect(cssText).toMatch(/\.end\s*\{[^}]*flex:\s*1\s+1\s+0%/s);
    el.remove();
  });

  it('Enter cycles detents when wrap-detents is set', async () => {
    const el = await mountSplitPane({
      value: 50,
      detents: [0, 50, 100],
      wrapDetents: true,
    });
    const handle = el.shadowRoot!.querySelector('[role="separator"]') as HTMLElement;
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(el.value).toBe(100);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(el.value).toBe(0);
    el.remove();
  });
});
