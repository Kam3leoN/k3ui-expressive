import { describe, expect, it } from 'vitest';
import { forwardedAriaBindings, readForwardedAria } from '../../src/core/aria-forward.js';

describe('aria-forward', () => {
  it('reads forwarded attrs from host', () => {
    const host = document.createElement('div');
    host.setAttribute('aria-label', 'Go');
    host.setAttribute('aria-describedby', 'hint');
    expect(readForwardedAria(host, 'aria-label')).toBe('Go');
    expect(forwardedAriaBindings(host)).toMatchObject({
      ariaLabel: 'Go',
      ariaDescribedby: 'hint',
    });
  });

  it('omits component-owned aria-expanded when requested', () => {
    const host = document.createElement('div');
    host.setAttribute('aria-expanded', 'true');
    host.setAttribute('aria-label', 'Menu');
    const b = forwardedAriaBindings(host, ['aria-expanded']);
    expect(b.ariaLabel).toBe('Menu');
    expect(b.ariaExpanded).toBeUndefined();
  });
});