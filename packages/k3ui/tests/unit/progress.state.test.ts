import { describe, expect, it } from 'vitest';
import {
  clampProgressValue,
  createProgressState,
  progressCanSeek,
  progressFraction,
  reduceProgress,
} from '../../src/components/feedback/progress.state.js';

describe('progress state (Compose ProgressIndicator)', () => {
  it('clamps and fractions', () => {
    expect(clampProgressValue(1.5, 1)).toBe(1);
    expect(
      progressFraction(
        createProgressState({ value: 0.5, max: 1, determinate: true }),
      ),
    ).toBe(0.5);
  });

  it('seek only when interactive linear determinate', () => {
    expect(
      progressCanSeek(
        createProgressState({
          interactive: true,
          determinate: true,
          variant: 'linear',
        }),
      ),
    ).toBe(true);
    expect(
      progressCanSeek(
        createProgressState({
          interactive: true,
          determinate: true,
          variant: 'circular',
        }),
      ),
    ).toBe(false);
  });

  it('seek / step / edge', () => {
    let s = createProgressState({
      interactive: true,
      determinate: true,
      variant: 'linear',
      max: 100,
      value: 50,
    });
    s = reduceProgress(s, { type: 'seek', value: 75 });
    expect(s.value).toBe(75);
    s = reduceProgress(s, { type: 'edge', to: 'min' });
    expect(s.value).toBe(0);
    s = reduceProgress(s, { type: 'edge', to: 'max' });
    expect(s.value).toBe(100);
  });

  it('seek-start / seek-end phases', () => {
    let s = createProgressState({
      interactive: true,
      determinate: true,
      variant: 'linear',
    });
    s = reduceProgress(s, { type: 'seek-start' });
    expect(s.phase).toBe('seeking');
    s = reduceProgress(s, { type: 'seek-end' });
    expect(s.phase).toBe('idle');
  });
});
