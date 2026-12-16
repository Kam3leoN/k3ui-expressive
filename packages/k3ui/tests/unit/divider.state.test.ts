import { describe, expect, it } from 'vitest';
import {
  createDividerState,
  reduceDivider,
} from '../../src/components/containment/divider.state.js';

describe('divider state (Compose Divider)', () => {
  it('reconfigure flips orientation and inset', () => {
    let s = createDividerState();
    s = reduceDivider(s, {
      type: 'reconfigure',
      orientation: 'vertical',
      inset: true,
      labeled: true,
    });
    expect(s.orientation).toBe('vertical');
    expect(s.inset).toBe(true);
    expect(s.labeled).toBe(true);
  });

  it('returns same object when nothing changes', () => {
    const s = createDividerState({ inset: true });
    expect(reduceDivider(s, { type: 'reconfigure', inset: true })).toBe(s);
  });
});
