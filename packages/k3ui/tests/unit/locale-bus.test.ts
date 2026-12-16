import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { resetLocaleBusForTests, subscribeLocaleChange } from '../../src/core/locale-bus.js';

describe('locale-bus', () => {
  beforeEach(() => {
    resetLocaleBusForTests();
    vi.stubGlobal('document', {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
  });

  afterEach(() => {
    resetLocaleBusForTests();
    vi.unstubAllGlobals();
  });

  it('N hosts share one document listener; unsubscribe stops delivery', () => {
    const hosts = Array.from({ length: 8 }, () => vi.fn());
    const unsubs = hosts.map((fn) => subscribeLocaleChange(fn));

    const add = document.addEventListener as ReturnType<typeof vi.fn>;
    expect(add).toHaveBeenCalledTimes(1);
    expect(add).toHaveBeenCalledWith('k3-locale-change', expect.any(Function));
    const handler = add.mock.calls[0]![1] as () => void;

    handler();
    for (const fn of hosts) expect(fn).toHaveBeenCalledTimes(1);

    unsubs[0]!();
    unsubs[1]!();
    handler();
    expect(hosts[0]).toHaveBeenCalledTimes(1);
    expect(hosts[1]).toHaveBeenCalledTimes(1);
    for (const fn of hosts.slice(2)) expect(fn).toHaveBeenCalledTimes(2);

    unsubs.slice(2).forEach((u) => u());
    handler();
    for (const fn of hosts) {
      expect(fn).toHaveBeenCalledTimes(fn === hosts[0] || fn === hosts[1] ? 1 : 2);
    }
  });
});
