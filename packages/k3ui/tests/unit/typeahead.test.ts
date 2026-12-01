import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  TYPEAHEAD_RESET_MS,
  TypeaheadBuffer,
  findTypeaheadIndex,
  handleTypeaheadKeydown,
  isTypeaheadKey,
  typeaheadLabelFromElement,
} from '../../src/core/typeahead.js';

describe('isTypeaheadKey', () => {
  it('accepts printable letters without modifiers', () => {
    expect(isTypeaheadKey({ key: 'a' } as KeyboardEvent)).toBe(true);
    expect(isTypeaheadKey({ key: 'Z' } as KeyboardEvent)).toBe(true);
  });

  it('rejects space, arrows, and modified keys', () => {
    expect(isTypeaheadKey({ key: ' ' } as KeyboardEvent)).toBe(false);
    expect(isTypeaheadKey({ key: 'ArrowDown' } as KeyboardEvent)).toBe(false);
    expect(isTypeaheadKey({ key: 'a', ctrlKey: true } as KeyboardEvent)).toBe(false);
    expect(isTypeaheadKey({ key: 'a', metaKey: true } as KeyboardEvent)).toBe(false);
    expect(isTypeaheadKey({ key: 'a', altKey: true } as KeyboardEvent)).toBe(false);
  });
});

describe('TypeaheadBuffer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('accumulates lowercase chars and resets after idle', () => {
    const buf = new TypeaheadBuffer();
    expect(buf.push('A')).toBe('a');
    expect(buf.push('p')).toBe('ap');
    expect(buf.prefix).toBe('ap');
    vi.advanceTimersByTime(TYPEAHEAD_RESET_MS);
    expect(buf.prefix).toBe('');
    buf.dispose();
  });
});

describe('findTypeaheadIndex', () => {
  const labels = ['Apple', 'Apricot', 'Banana', 'Cherry'];
  const labelOf = (s: string) => s;

  it('matches case-insensitive prefix from after current index', () => {
    expect(findTypeaheadIndex(labels, 'a', labelOf, -1)).toBe(0);
    expect(findTypeaheadIndex(labels, 'a', labelOf, 0)).toBe(1);
    expect(findTypeaheadIndex(labels, 'a', labelOf, 1)).toBe(0);
    expect(findTypeaheadIndex(labels, 'ba', labelOf, -1)).toBe(2);
    expect(findTypeaheadIndex(labels, 'z', labelOf, -1)).toBe(-1);
  });
});

describe('handleTypeaheadKeydown', () => {
  it('focuses the matching item and preventDefaults', () => {
    const items = ['Apple', 'Banana'];
    const focused: string[] = [];
    const e = {
      key: 'b',
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      isComposing: false,
      preventDefault: vi.fn(),
    } as unknown as KeyboardEvent;
    const ok = handleTypeaheadKeydown({
      e,
      buffer: new TypeaheadBuffer(),
      items,
      labelOf: (s) => s,
      focusItem: (s) => focused.push(s),
      focusedIndex: -1,
    });
    expect(ok).toBe(true);
    expect(focused).toEqual(['Banana']);
    expect(e.preventDefault).toHaveBeenCalled();
  });
});

describe('typeaheadLabelFromElement', () => {
  it('uses default-slot text and skips named slots', () => {
    const el = document.createElement('div');
    el.innerHTML = `<span slot="icon">skip</span>Hello`;
    expect(typeaheadLabelFromElement(el)).toBe('Hello');
  });

  it('falls back to value attribute', () => {
    const el = document.createElement('div');
    el.setAttribute('value', 'x');
    expect(typeaheadLabelFromElement(el)).toBe('x');
  });
});
