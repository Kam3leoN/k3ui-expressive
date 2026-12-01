import { describe, expect, it, vi, beforeEach } from 'vitest';

const registerMessages = vi.fn();

vi.mock('k3ui', () => ({
  i18n: { registerMessages },
}));

describe('registerK3uxMessages', () => {
  beforeEach(() => {
    registerMessages.mockClear();
    vi.resetModules();
  });

  it('registers EN + FR catalogs once', async () => {
    const { registerK3uxMessages } = await import('../../src/i18n/register.js');
    registerK3uxMessages();
    registerK3uxMessages();
    expect(registerMessages).toHaveBeenCalledTimes(2);
    expect(registerMessages).toHaveBeenCalledWith(
      'en',
      expect.objectContaining({ 'confetti.ariaLabel': expect.any(String) }),
    );
    expect(registerMessages).toHaveBeenCalledWith(
      'fr',
      expect.objectContaining({ 'confetti.ariaLabel': expect.any(String) }),
    );
  });
});
