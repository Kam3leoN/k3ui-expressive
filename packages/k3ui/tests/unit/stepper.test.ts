import { describe, it, expect, vi } from 'vitest';
import { init } from '../../src/index.js';
import type { K3Stepper } from '../../src/components/navigation/stepper.js';
import type { K3Step } from '../../src/components/navigation/step.js';

async function mountStepper(html: string, attrs: Partial<K3Stepper> = {}): Promise<K3Stepper> {
  window.K3UI_MANUAL = true;
  await init({
    components: [
      'k3-stepper',
      'k3-step',
      'k3-step-panel',
      'k3-stepper-next',
      'k3-stepper-previous',
      'k3-stepper-reset',
      'k3-button',
    ],
    theme: { mode: 'light' },
  });
  const el = document.createElement('k3-stepper') as K3Stepper;
  Object.assign(el, attrs);
  el.innerHTML = html;
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

describe('k3-stepper (Material 3 Expressive API)', () => {
  it('wires steps to panels via for, advances with moveNext, fires change + k3-change', async () => {
    const el = await mountStepper(
      `
      <k3-step for="p1">One</k3-step>
      <k3-step for="p2">Two</k3-step>
      <k3-step-panel id="p1"><p>A</p>
        <div slot="actions"><k3-button><k3-stepper-next>Next</k3-stepper-next></k3-button></div>
      </k3-step-panel>
      <k3-step-panel id="p2"><p>B</p></k3-step-panel>
    `,
    );

    const tablist = el.shadowRoot!.querySelector('[role="tablist"]');
    expect(tablist).toBeTruthy();
    expect(el.steps.length).toBe(2);
    expect(el.selectedIndex).toBe(0);
    expect(el.querySelector('#p1')!.hasAttribute('hidden')).toBe(false);
    expect(el.querySelector('#p2')!.hasAttribute('hidden')).toBe(true);

    const onChange = vi.fn();
    const onK3 = vi.fn();
    el.addEventListener('change', onChange);
    el.addEventListener('k3-change', onK3);

    expect(el.moveNext()).toBe(true);
    await el.updateComplete;
    expect(el.selectedIndex).toBe(1);
    expect((el.steps[0] as K3Step).completed).toBe(true);
    expect(onChange).toHaveBeenCalled();
    expect(onK3).toHaveBeenCalled();
    expect(el.querySelector('#p2')!.hasAttribute('hidden')).toBe(false);

    el.remove();
  });

  it('linear blocks skip; editable completed allows return', async () => {
    const el = await mountStepper(
      `
      <k3-step for="a" editable>A</k3-step>
      <k3-step for="b" editable>B</k3-step>
      <k3-step for="c">C</k3-step>
      <k3-step-panel id="a"></k3-step-panel>
      <k3-step-panel id="b"></k3-step-panel>
      <k3-step-panel id="c"></k3-step-panel>
    `,
      { linear: true },
    );

    expect(el.moveTo(2)).toBe(false);
    expect(el.selectedIndex).toBe(0);
    expect(el.moveNext()).toBe(true);
    expect(el.selectedIndex).toBe(1);
    expect(el.moveTo(0)).toBe(true);
    expect(el.selectedIndex).toBe(0);
    el.remove();
  });

  it('ArrowRight moves selection', async () => {
    const el = await mountStepper(`
      <k3-step for="a">A</k3-step>
      <k3-step for="b">B</k3-step>
      <k3-step-panel id="a"></k3-step-panel>
      <k3-step-panel id="b"></k3-step-panel>
    `);
    const step = el.steps[0] as K3Step;
    step.focus();
    const header = el.shadowRoot!.querySelector('.header')!;
    header.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    expect(el.selectedIndex).toBe(1);
    el.remove();
  });

  it('stepper-next / previous / reset actions navigate', async () => {
    const el = await mountStepper(`
      <k3-step for="a">A</k3-step>
      <k3-step for="b">B</k3-step>
      <k3-step-panel id="a">
        <div slot="actions">
          <k3-button id="btn-next"><k3-stepper-next>Next</k3-stepper-next></k3-button>
        </div>
      </k3-step-panel>
      <k3-step-panel id="b">
        <div slot="actions">
          <k3-button id="btn-prev"><k3-stepper-previous>Back</k3-stepper-previous></k3-button>
          <k3-button id="btn-reset"><k3-stepper-reset>Reset</k3-stepper-reset></k3-button>
        </div>
      </k3-step-panel>
    `);

    (el.querySelector('#btn-next') as HTMLElement).click();
    await el.updateComplete;
    expect(el.selectedIndex).toBe(1);

    (el.querySelector('#btn-prev') as HTMLElement).click();
    await el.updateComplete;
    expect(el.selectedIndex).toBe(0);

    el.moveNext();
    (el.querySelector('#btn-reset') as HTMLElement).click();
    await el.updateComplete;
    expect(el.selectedIndex).toBe(0);
    expect((el.steps[0] as K3Step).completed).toBe(false);
    el.remove();
  });

  it('orientation vertical sets data-vertical', async () => {
    const el = await mountStepper(
      `
      <k3-step for="a">A</k3-step>
      <k3-step-panel id="a"></k3-step-panel>
    `,
      { orientation: 'vertical' },
    );
    await el.updateComplete;
    expect(el.hasAttribute('data-vertical')).toBe(true);
    expect(el.steps[0]!.hasAttribute('data-vertical')).toBe(true);
    el.remove();
  });

  it('beforeinput can cancel step click', async () => {
    const el = await mountStepper(`
      <k3-step for="a">A</k3-step>
      <k3-step for="b">B</k3-step>
      <k3-step-panel id="a"></k3-step-panel>
      <k3-step-panel id="b"></k3-step-panel>
    `);
    el.addEventListener('beforeinput', (e) => e.preventDefault());
    (el.steps[1] as HTMLElement).click();
    await el.updateComplete;
    expect(el.selectedIndex).toBe(0);
    el.remove();
  });
});
