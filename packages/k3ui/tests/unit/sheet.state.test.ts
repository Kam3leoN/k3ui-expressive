import { describe, expect, it } from 'vitest';
import {
  createSheetState,
  reduceSheet,
  sheetClampValue,
  sheetDefaultOpenValue,
  sheetIsOpen,
} from '../../src/components/containment/sheet.state.js';

describe('sheet state (Compose SheetState)', () => {
  it('default open is partial for bottom, expanded when skip partial', () => {
    expect(
      sheetDefaultOpenValue({
        placement: 'bottom',
        skipPartiallyExpanded: false,
      }),
    ).toBe('partially-expanded');
    expect(
      sheetDefaultOpenValue({
        placement: 'bottom',
        skipPartiallyExpanded: true,
      }),
    ).toBe('expanded');
    expect(
      sheetDefaultOpenValue({
        placement: 'side',
        skipPartiallyExpanded: false,
      }),
    ).toBe('expanded');
  });

  it('clamps side sheets to hidden|expanded', () => {
    const s = createSheetState({ placement: 'side' });
    expect(sheetClampValue(s, 'partially-expanded')).toBe('expanded');
    expect(sheetClampValue(s, 'hidden')).toBe('hidden');
  });

  it('request-value + settle opens the sheet', () => {
    let s = createSheetState();
    expect(sheetIsOpen(s)).toBe(false);
    s = reduceSheet(s, { type: 'request-value', value: 'expanded' });
    expect(s.target).toBe('expanded');
    s = reduceSheet(s, { type: 'settle', value: 'expanded' });
    expect(sheetIsOpen(s)).toBe(true);
  });

  it('dismiss targets hidden (or partial when skip-hidden)', () => {
    let s = createSheetState({
      value: 'expanded',
      target: 'expanded',
      skipHiddenState: true,
    });
    s = reduceSheet(s, { type: 'dismiss' });
    expect(s.target).toBe('partially-expanded');
  });
});
