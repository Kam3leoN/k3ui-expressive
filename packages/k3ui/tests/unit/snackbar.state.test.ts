import { describe, expect, it } from 'vitest';
import {
  createSnackbarState,
  reduceSnackbar,
  snackbarIsVisible,
} from '../../src/components/feedback/snackbar.state.js';

describe('snackbar state (Compose Snackbar / SnackbarHost)', () => {
  it('starts hidden', () => {
    const s = createSnackbarState();
    expect(s.phase).toBe('hidden');
    expect(snackbarIsVisible(s)).toBe(false);
  });

  it('show → entering → icon → expanded (expressive)', () => {
    let s = createSnackbarState({ mode: 'expressive' });
    s = reduceSnackbar(s, { type: 'show' });
    expect(s.phase).toBe('entering');
    s = reduceSnackbar(s, { type: 'entered' });
    expect(s.phase).toBe('icon');
    s = reduceSnackbar(s, { type: 'icon-ready' });
    expect(s.phase).toBe('expanded');
    expect(snackbarIsVisible(s)).toBe(true);
  });

  it('show → entering → expanded (standard)', () => {
    let s = createSnackbarState({ mode: 'standard' });
    s = reduceSnackbar(s, { type: 'show' });
    s = reduceSnackbar(s, { type: 'entered' });
    expect(s.phase).toBe('expanded');
  });

  it('dismiss collapses then leaves in expressive', () => {
    let s = createSnackbarState({ mode: 'expressive', phase: 'expanded', open: true });
    s = reduceSnackbar(s, { type: 'dismiss' });
    expect(s.phase).toBe('collapsing');
    s = reduceSnackbar(s, { type: 'collapse-done' });
    expect(s.phase).toBe('leaving');
    s = reduceSnackbar(s, { type: 'leave-done' });
    expect(s.phase).toBe('hidden');
  });

  it('action dismisses like dismiss', () => {
    const s = createSnackbarState({ mode: 'standard', phase: 'expanded', open: true });
    expect(reduceSnackbar(s, { type: 'action' }).phase).toBe('leaving');
  });
});
