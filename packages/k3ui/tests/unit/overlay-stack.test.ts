import { afterEach, describe, expect, it, vi } from 'vitest';
import { overlayStack } from '../../src/core/overlay-stack.js';

const esc = (): KeyboardEvent => {
  const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
  document.body.dispatchEvent(e);
  return e;
};

describe('overlayStack', () => {
  const a = document.createElement('div');
  const b = document.createElement('div');
  const layer = document.createElement('div');
  afterEach(() => {
    overlayStack.remove(a);
    overlayStack.remove(b);
    overlayStack.remove(layer);
    overlayStack.setScrollLock(false);
  });

  it('routes Escape to the top-most overlay only', () => {
    const onA = vi.fn();
    const onB = vi.fn();
    overlayStack.push(a, onA);
    overlayStack.push(b, onB);
    expect(overlayStack.isTop(b)).toBe(true);
    const e = esc();
    expect(onB).toHaveBeenCalledTimes(1);
    expect(onA).not.toHaveBeenCalled();
    expect(e.defaultPrevented).toBe(true);
    overlayStack.remove(b);
    esc();
    expect(onA).toHaveBeenCalledTimes(1);
  });

  it('peels a transient layer before the modal under it', () => {
    const onModal = vi.fn();
    const onLayer = vi.fn();
    overlayStack.push(a, onModal);
    overlayStack.push(layer, onLayer, { modal: false });
    expect(overlayStack.isTop(layer)).toBe(true);
    expect(overlayStack.topModalHost()).toBe(a);
    esc();
    expect(onLayer).toHaveBeenCalledTimes(1);
    expect(onModal).not.toHaveBeenCalled();
    overlayStack.remove(layer);
    esc();
    expect(onModal).toHaveBeenCalledTimes(1);
  });

  it('ignores an Escape already consumed by an inner widget', () => {
    const onA = vi.fn();
    overlayStack.push(a, onA);
    const consume = (e: Event): void => e.preventDefault();
    document.body.addEventListener('keydown', consume, { once: true });
    esc();
    expect(onA).not.toHaveBeenCalled();
  });

  it('detaches its document listener when the stack empties', () => {
    const onA = vi.fn();
    overlayStack.push(a, onA);
    overlayStack.remove(a);
    esc();
    expect(onA).not.toHaveBeenCalled();
    expect(overlayStack.size).toBe(0);
  });

  it('detects opening beside an existing modal scrim', () => {
    const outside = document.createElement('button');
    document.body.append(a, outside);
    overlayStack.push(a, () => undefined);
    expect(overlayStack.topHost()).toBe(a);
    expect(overlayStack.wouldOpenBeside(b, outside)).toBe(true);
    const inside = document.createElement('button');
    a.append(inside);
    expect(overlayStack.wouldOpenBeside(b, inside)).toBe(false);
    outside.remove();
  });

  it('ignores transient layers when checking beside-scrim', () => {
    const outside = document.createElement('button');
    document.body.append(a, outside);
    overlayStack.push(a, () => undefined);
    overlayStack.push(layer, () => undefined, { modal: false });
    expect(overlayStack.topHost()).toBe(layer);
    expect(overlayStack.topModalHost()).toBe(a);
    /* Menu open inside the modal — nested open from inside still allowed */
    const inside = document.createElement('button');
    a.append(inside);
    expect(overlayStack.wouldOpenBeside(b, inside)).toBe(false);
    /* Anchor outside the modal still blocked even with a layer on top */
    expect(overlayStack.wouldOpenBeside(b, outside)).toBe(true);
    outside.remove();
  });

  it('locks scroll (opt-in) while at least one modal is open, then restores', () => {
    const root = document.documentElement;
    root.style.overflow = 'clip';
    overlayStack.setScrollLock(true);
    overlayStack.push(a, () => undefined);
    overlayStack.push(b, () => undefined);
    expect(root.style.overflow).toBe('hidden');
    expect(root.hasAttribute('data-k3-scroll-locked')).toBe(true);
    overlayStack.remove(a);
    expect(root.style.overflow).toBe('hidden');
    overlayStack.remove(b);
    expect(root.style.overflow).toBe('clip');
    expect(root.hasAttribute('data-k3-scroll-locked')).toBe(false);
    root.style.overflow = '';
  });

  it('does not lock scroll for transient Escape layers alone', () => {
    const root = document.documentElement;
    root.style.overflow = '';
    overlayStack.setScrollLock(true);
    overlayStack.push(layer, () => undefined, { modal: false });
    expect(root.style.overflow).toBe('');
    expect(root.hasAttribute('data-k3-scroll-locked')).toBe(false);
    overlayStack.push(a, () => undefined);
    expect(root.style.overflow).toBe('hidden');
    overlayStack.remove(a);
    expect(root.hasAttribute('data-k3-scroll-locked')).toBe(false);
    overlayStack.remove(layer);
  });
});
