import { describe, expect, it } from 'vitest';
import {
  createSearchViewState,
  reduceSearchView,
} from '../../src/components/inputs/search-view.state.js';

describe('search-view state (Compose SearchView)', () => {
  it('open / close / query', () => {
    let s = createSearchViewState();
    s = reduceSearchView(s, { type: 'open' });
    expect(s.phase).toBe('open');
    s = reduceSearchView(s, { type: 'query', query: 'metro' });
    expect(s.query).toBe('metro');
    s = reduceSearchView(s, { type: 'close' });
    expect(s.phase).toBe('closed');
  });

  it('is idempotent when already open', () => {
    const s = createSearchViewState({ phase: 'open' });
    expect(reduceSearchView(s, { type: 'open' })).toBe(s);
  });
});
