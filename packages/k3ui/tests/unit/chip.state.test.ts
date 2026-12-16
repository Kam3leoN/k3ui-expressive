import { describe, expect, it } from 'vitest';
import {
  chipCanActivate,
  chipIsFilter,
  chipShowRemove,
  createChipState,
  reduceChip,
} from '../../src/components/inputs/chip.state.js';

describe('chip state (Compose FilterChip / InputChip)', () => {
  it('toggles only filter chips', () => {
    expect(chipIsFilter({ variant: 'filter' })).toBe(true);
    const filter = reduceChip(createChipState({ variant: 'filter' }), {
      type: 'activate',
    });
    expect(filter.selected).toBe(true);
    expect(
      reduceChip(createChipState({ variant: 'assist' }), { type: 'activate' })
        .selected,
    ).toBe(false);
  });

  it('blocks status / disabled activation', () => {
    expect(chipCanActivate({ disabled: true, status: false })).toBe(false);
    expect(chipCanActivate({ disabled: false, status: true })).toBe(false);
  });

  it('shows remove for input or removable', () => {
    expect(
      chipShowRemove({ status: false, removable: false, variant: 'input' }),
    ).toBe(true);
    expect(
      chipShowRemove({ status: false, removable: true, variant: 'assist' }),
    ).toBe(true);
    expect(
      chipShowRemove({ status: true, removable: true, variant: 'input' }),
    ).toBe(false);
  });
});
