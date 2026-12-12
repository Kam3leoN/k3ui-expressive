import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { K3ScrollWheel } from '../../src/components/pickers/scroll-wheel.js';
import {
  createScrollWheelState,
  normalizeScrollIndex,
  reduceScrollWheel,
} from '../../src/components/pickers/scroll-wheel.state.js';
import {
  resolveScrollWheelItems,
  resolveScrollWheelSize,
  SCROLL_WHEEL_SIZE_TOKENS,
} from '../../src/components/pickers/scroll-wheel.specs.js';

describe('scroll-wheel state', () => {
  it('normalizes looped indices', () => {
    expect(normalizeScrollIndex(-1, 60, true)).toBe(59);
    expect(normalizeScrollIndex(60, 60, true)).toBe(0);
    expect(normalizeScrollIndex(61, 60, false)).toBe(59);
  });

  it('steps and snaps on release one item at a time', () => {
    let s = createScrollWheelState(5, 10, true);
    s = reduceScrollWheel(s, { type: 'step', delta: 1 });
    expect(s.index).toBe(6);
    s = reduceScrollWheel(s, { type: 'drag', offsetItems: 1.4 });
    s = reduceScrollWheel(s, { type: 'release', velocityItemsPerMs: 0 });
    // finger down → earlier items → index decreases by round(1.4)=1
    expect(s.index).toBe(5);
  });

  it('does not skip an extra item on a fling after a one-item drag', () => {
    let s = createScrollWheelState(3, 10, true);
    s = reduceScrollWheel(s, { type: 'drag', offsetItems: 1.2 });
    s = reduceScrollWheel(s, { type: 'release', velocityItemsPerMs: 2 });
    // snap = 1; fling must NOT add another step when already snapped off-centre
    expect(s.index).toBe(2);
  });

  it('nudge-flings one step from a near-centre release', () => {
    let s = createScrollWheelState(3, 10, true);
    s = reduceScrollWheel(s, { type: 'drag', offsetItems: 0.1 });
    s = reduceScrollWheel(s, { type: 'release', velocityItemsPerMs: 2 });
    // snap = 0, strong fling → ±1
    expect(s.index).toBe(2);
  });

  it('builds padded numeric items', () => {
    expect(resolveScrollWheelItems({ min: 0, max: 3, step: 1, pad: 2 })).toEqual([
      '00',
      '01',
      '02',
      '03',
    ]);
  });

  it('resolves size ladder', () => {
    expect(resolveScrollWheelSize('sm')).toBe('sm');
    expect(resolveScrollWheelSize('nope')).toBe('xl');
    expect(SCROLL_WHEEL_SIZE_TOKENS.xl.heightDp).toBe(152);
  });
});

describe('k3-scroll-wheel', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    await import('../../src/components/pickers/scroll-wheel.js');
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('defines the custom element and selects a value', async () => {
    host.innerHTML = `<k3-scroll-wheel min="0" max="5" pad="2" value="03"></k3-scroll-wheel>`;
    const el = host.querySelector('k3-scroll-wheel') as K3ScrollWheel;
    await el.updateComplete;
    expect(customElements.get('k3-scroll-wheel')).toBeTruthy();
    expect(el.getValue()).toBe('03');
    el.setValue('05');
    await el.updateComplete;
    expect(el.getValue()).toBe('05');
  });

  it('emits k3-change when stepping with the keyboard', async () => {
    host.innerHTML = `<k3-scroll-wheel items='["A","B","C"]' value="A"></k3-scroll-wheel>`;
    const el = host.querySelector('k3-scroll-wheel') as K3ScrollWheel;
    await el.updateComplete;
    const changes: string[] = [];
    el.addEventListener('k3-change', ((e: CustomEvent<{ value: string }>) => {
      changes.push(e.detail.value);
    }) as EventListener);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await el.updateComplete;
    expect(el.getValue()).toBe('B');
    expect(changes).toEqual(['B']);
  });

  it('steps with the mouse wheel one item at a time', async () => {
    host.innerHTML = `<k3-scroll-wheel items='["A","B","C"]' value="A" style="height:120px;width:80px"></k3-scroll-wheel>`;
    const el = host.querySelector('k3-scroll-wheel') as K3ScrollWheel;
    await el.updateComplete;
    const changes: string[] = [];
    el.addEventListener('k3-change', ((e: CustomEvent<{ value: string }>) => {
      changes.push(e.detail.value);
    }) as EventListener);
    /* jsdom WheelEvent often ignores constructor deltaY — set it explicitly. */
    const wheel = new Event('wheel', { bubbles: true, cancelable: true });
    Object.defineProperty(wheel, 'deltaY', { value: 80 });
    el.dispatchEvent(wheel);
    await el.updateComplete;
    expect(el.getValue()).toBe('B');
    expect(changes).toEqual(['B']);
  });

  it('positions items with translate3d and marks the centre selected', async () => {
    host.innerHTML = `<k3-scroll-wheel items='["A","B","C"]' value="B" size="xl" style="height:152px;width:100px"></k3-scroll-wheel>`;
    const el = host.querySelector('k3-scroll-wheel') as K3ScrollWheel;
    await el.updateComplete;
    const page = 200 / 3; /* ScrollFieldHeight / pages */
    const item = el.shadowRoot!.querySelector('.item') as HTMLElement;
    Object.defineProperty(item, 'getBoundingClientRect', {
      value: () => ({
        width: 100,
        height: page,
        top: 0,
        left: 0,
        bottom: page,
        right: 100,
        x: 0,
        y: 0,
        toJSON() {},
      }),
    });
    el.requestUpdate();
    await el.updateComplete;
    const selected = el.shadowRoot!.querySelector(
      '.item[data-selected]',
    ) as HTMLElement | null;
    expect(selected).toBeTruthy();
    expect(selected!.style.transform).toMatch(/translate3d\(0,\s*0px/);
    expect(selected!.style.transform).not.toMatch(/scale\(/);
    const neighbors = [
      ...el.shadowRoot!.querySelectorAll('.item:not([data-selected])'),
    ] as HTMLElement[];
    const pitch = String(page);
    expect(
      neighbors.some((n) =>
        new RegExp(`translate3d\\(0,\\s*-?${pitch.replace('.', '\\.')}px`).test(
          n.style.transform,
        ),
      ),
    ).toBe(true);
  });

  it('reflects size on the host', async () => {
    host.innerHTML = `<k3-scroll-wheel items='["A","B"]' value="A" size="sm"></k3-scroll-wheel>`;
    const el = host.querySelector('k3-scroll-wheel') as K3ScrollWheel;
    await el.updateComplete;
    expect(el.getAttribute('size')).toBe('sm');
    el.size = 'md';
    await el.updateComplete;
    expect(el.getAttribute('size')).toBe('md');
  });
});
