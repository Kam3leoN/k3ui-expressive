import { describe, expect, it } from 'vitest';
import {
  autocompleteCanOpen,
  createAutocompleteState,
  reduceAutocomplete,
} from '../../src/components/inputs/autocomplete.state.js';

describe('autocomplete state (Compose ExposedDropdownMenu)', () => {
  it('blocks open when disabled', () => {
    expect(autocompleteCanOpen({ disabled: true })).toBe(false);
    expect(
      reduceAutocomplete(createAutocompleteState({ disabled: true }), {
        type: 'open',
      }).phase,
    ).toBe('closed');
  });

  it('open / query / highlight / select', () => {
    let s = createAutocompleteState();
    s = reduceAutocomplete(s, { type: 'open' });
    expect(s.phase).toBe('open');
    s = reduceAutocomplete(s, { type: 'query', query: 'pa' });
    expect(s.query).toBe('pa');
    expect(s.activeIndex).toBe(-1);
    s = reduceAutocomplete(s, { type: 'highlight', index: 1 });
    expect(s.activeIndex).toBe(1);
    s = reduceAutocomplete(s, {
      type: 'select',
      value: 'paris',
      label: 'Paris',
    });
    expect(s.value).toBe('paris');
    expect(s.query).toBe('Paris');
    expect(s.phase).toBe('closed');
    expect(s.activeIndex).toBe(-1);
  });

  it('clear resets query and value', () => {
    const s = createAutocompleteState({
      phase: 'open',
      query: 'x',
      value: '1',
      activeIndex: 0,
    });
    const next = reduceAutocomplete(s, { type: 'clear' });
    expect(next.query).toBe('');
    expect(next.value).toBe('');
    expect(next.phase).toBe('closed');
    expect(next.activeIndex).toBe(-1);
  });
});
