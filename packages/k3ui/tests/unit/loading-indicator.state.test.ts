import { describe, expect, it } from 'vitest';
import {
  clampLoadingProgress,
  createLoadingIndicatorState,
  reduceLoadingIndicator,
} from '../../src/components/feedback/loading-indicator.state.js';

describe('loading-indicator state (Compose LoadingIndicator)', () => {
  it('clamps progress', () => {
    expect(clampLoadingProgress(1.2)).toBe(1);
    expect(clampLoadingProgress(-0.1)).toBe(0);
  });

  it('set-progress switches to determinate', () => {
    const s = createLoadingIndicatorState();
    const next = reduceLoadingIndicator(s, { type: 'set-progress', progress: 0.4 });
    expect(next.mode).toBe('determinate');
    expect(next.progress).toBe(0.4);
  });

  it('pause / resume', () => {
    let s = createLoadingIndicatorState();
    s = reduceLoadingIndicator(s, { type: 'pause' });
    expect(s.paused).toBe(true);
    s = reduceLoadingIndicator(s, { type: 'resume' });
    expect(s.paused).toBe(false);
  });
});
