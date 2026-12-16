import { describe, expect, it } from 'vitest';
import {
  createListState,
  listCanSelect,
  reduceList,
} from '../../src/components/containment/list.state.js';
import {
  createListItemState,
  listItemCanExpand,
  reduceListItem,
} from '../../src/components/containment/list-item.state.js';

describe('list state (Compose ListItem selection)', () => {
  it('blocks select when mode is none', () => {
    expect(listCanSelect({ selection: 'none', disabled: false })).toBe(false);
    expect(listCanSelect({ selection: 'single', disabled: false })).toBe(true);
  });

  it('single selection replaces the value', () => {
    let s = createListState({ selection: 'single', values: ['a'] });
    s = reduceList(s, { type: 'select', value: 'b' });
    expect(s.values).toEqual(['b']);
  });

  it('multiple selection accumulates and deselects', () => {
    let s = createListState({ selection: 'multiple' });
    s = reduceList(s, { type: 'select', value: 'a' });
    s = reduceList(s, { type: 'select', value: 'b' });
    expect(s.values).toEqual(['a', 'b']);
    s = reduceList(s, { type: 'deselect', value: 'a' });
    expect(s.values).toEqual(['b']);
  });
});

describe('list-item state (Compose ListItem)', () => {
  it('toggles expand when expandable', () => {
    expect(
      listItemCanExpand({ expandable: true, disabled: false }),
    ).toBe(true);
    let s = createListItemState({ expandable: true });
    s = reduceListItem(s, { type: 'toggle-expand' });
    expect(s.expanded).toBe(true);
  });

  it('toggles selected', () => {
    let s = createListItemState();
    s = reduceListItem(s, { type: 'toggle-select' });
    expect(s.selected).toBe(true);
  });
});
