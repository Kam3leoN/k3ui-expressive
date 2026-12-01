import { describe, it, expect } from 'vitest';
import { FORWARDED_ARIA } from '../../src/core/aria-forward.js';

describe('FORWARDED_ARIA', () => {
  it('includes legacy + expanded ElementInternals-style attrs', () => {
    expect(FORWARDED_ARIA).toEqual(
      expect.arrayContaining([
        'aria-label',
        'aria-labelledby',
        'aria-describedby',
        'aria-expanded',
        'aria-haspopup',
        'aria-controls',
        'aria-current',
        'aria-disabled',
        'aria-busy',
      ]),
    );
  });

  it('keeps unique kebab-case names', () => {
    expect(new Set(FORWARDED_ARIA).size).toBe(FORWARDED_ARIA.length);
    for (const name of FORWARDED_ARIA) {
      expect(name.startsWith('aria-')).toBe(true);
    }
  });
});
