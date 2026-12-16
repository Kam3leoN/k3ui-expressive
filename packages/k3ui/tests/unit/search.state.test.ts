import { describe, expect, it } from 'vitest';
import {
  createSearchState,
  reduceSearch,
  searchShowClear,
} from '../../src/components/inputs/search.state.js';

describe('search state (Compose SearchBar)', () => {
  it('opens suggestions on focus when populated', () => {
    let s = createSearchState({
      value: 'q',
      hasSuggestions: true,
    });
    s = reduceSearch(s, { type: 'focus' });
    expect(s.focused).toBe(true);
    expect(s.suggestionsOpen).toBe(true);
  });

  it('blur keeps suggestions open until close', () => {
    let s = createSearchState({
      focused: true,
      suggestionsOpen: true,
      hasSuggestions: true,
      value: 'q',
    });
    s = reduceSearch(s, { type: 'blur' });
    expect(s.focused).toBe(false);
    expect(s.suggestionsOpen).toBe(true);
    s = reduceSearch(s, { type: 'close-suggestions' });
    expect(s.suggestionsOpen).toBe(false);
  });

  it('clear empties value and closes suggestions', () => {
    const s = reduceSearch(
      createSearchState({
        value: 'x',
        clearable: true,
        suggestionsOpen: true,
        hasSuggestions: true,
      }),
      { type: 'clear' },
    );
    expect(s.value).toBe('');
    expect(s.suggestionsOpen).toBe(false);
    expect(searchShowClear(s)).toBe(false);
  });
});
