import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { subscribeLocaleChange } from '../../src/core/locale-bus.js';

describe('locale-bus', () => {
  beforeEach(() => {
    vi.stubGlobal('document', {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('notifies all subscribers from one document listener', () => {
    const a = vi.fn();
    const b = vi.fn();
    const unsubA = subscribeLocaleChange(a);
    subscribeLocaleChange(b);

    const add = document.addEventListener as ReturnType<typeof vi.fn>;
    expect(add).toHaveBeenCalledWith('k3-locale-change', expect.any(Function));
    const handler = add.mock.calls[0]![1] as () => void;
    handler();
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);

    unsubA();
    handler();
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(2);
  });
});
