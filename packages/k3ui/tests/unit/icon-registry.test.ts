import { describe, expect, it } from 'vitest';
import { getIcon, registerIcon } from '../../src/icons/registry.js';
import '../../src/icons/rounded/search.js';

describe('icon registry', () => {
  it('registers rounded search via side-effect module', () => {
    const icon = getIcon('search', 'rounded');
    expect(icon?.name).toBe('search');
    expect(typeof icon?.path === 'string' || Array.isArray(icon?.path)).toBe(true);
  });

  it('allows manual registration', () => {
    registerIcon({ name: 'custom-test', path: 'M0 0h24v24H0z', variant: 'outlined' });
    expect(getIcon('custom-test', 'outlined')?.path).toBe('M0 0h24v24H0z');
  });
});
