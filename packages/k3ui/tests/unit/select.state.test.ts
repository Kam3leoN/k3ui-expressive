import { describe, expect, it } from 'vitest';
import {
  createSelectState,
  reduceSelect,
  selectCanOpen,
} from '../../src/components/inputs/select.state.js';

describe('select state (Compose ExposedDropdownMenu)', () => {
  it('blocks open when disabled', () => {
    expect(selectCanOpen({ disabled: true })).toBe(false);
    expect(
      reduceSelect(createSelectState({ disabled: true }), { type: 'open' })
        .phase,
    ).toBe('closed');
  });

  it('open / close / select value', () => {
    let s = createSelectState();
    s = reduceSelect(s, { type: 'open' });
    expect(s.phase).toBe('open');
    s = reduceSelect(s, { type: 'select', value: '2' });
    expect(s.value).toBe('2');
    expect(s.phase).toBe('closed');
  });
});
