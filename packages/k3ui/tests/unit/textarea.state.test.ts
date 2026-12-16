import { describe, expect, it } from 'vitest';
import {
  createTextAreaState,
  reduceTextArea,
  textAreaFloated,
} from '../../src/components/inputs/textarea.state.js';

describe('textarea state (Compose multi-line TextField)', () => {
  it('defaults to 4 rows and no grow', () => {
    const s = createTextAreaState();
    expect(s.rows).toBe(4);
    expect(s.grow).toBe(false);
  });

  it('reconfigure-area updates grow / rows', () => {
    const s = reduceTextArea(createTextAreaState(), {
      type: 'reconfigure-area',
      grow: true,
      rows: 8,
    });
    expect(s.grow).toBe(true);
    expect(s.rows).toBe(8);
  });

  it('delegates float / input to text-field model', () => {
    let s = createTextAreaState({ floatEnabled: true });
    s = reduceTextArea(s, { type: 'focus' });
    expect(textAreaFloated(s)).toBe(true);
    s = reduceTextArea(s, { type: 'input', value: 'note' });
    expect(s.value).toBe('note');
    expect(s.grow).toBe(false);
  });
});
