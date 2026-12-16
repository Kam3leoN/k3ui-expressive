import { describe, expect, it } from 'vitest';
import {
  createDialogState,
  dialogIsOpen,
  reduceDialog,
} from '../../src/components/containment/dialog.state.js';

describe('dialog state (Compose AlertDialog)', () => {
  it('opens via request-open → open-complete', () => {
    let s = createDialogState();
    expect(dialogIsOpen(s)).toBe(false);
    s = reduceDialog(s, { type: 'request-open' });
    expect(s.target).toBe('open');
    s = reduceDialog(s, { type: 'open-complete' });
    expect(dialogIsOpen(s)).toBe(true);
  });

  it('closes via dismiss → close-complete', () => {
    let s = createDialogState({ phase: 'open', target: 'open' });
    s = reduceDialog(s, { type: 'dismiss' });
    expect(s.target).toBe('closed');
    s = reduceDialog(s, { type: 'close-complete' });
    expect(dialogIsOpen(s)).toBe(false);
  });

  it('blocks open when disabled', () => {
    const s = createDialogState({ disabled: true });
    expect(reduceDialog(s, { type: 'request-open' }).target).toBe('closed');
  });
});
