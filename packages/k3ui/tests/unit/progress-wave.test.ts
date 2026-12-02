import { describe, it, expect } from 'vitest';
import {
  DEFAULT_WAVE_SPEED_DP,
  resolveWaveHeight,
  resolveWaveLength,
  waveAmpFactor,
  wavePhase,
} from '../../src/components/feedback/progress-wave.js';
import {
  CIRCULAR_WAVE_AMP,
  CIRCULAR_WAVE_LEN,
  LINEAR_WAVE_AMP,
  LINEAR_WAVE_LEN,
} from '../../src/components/feedback/progress-draw.js';

describe('progress-wave helpers', () => {
  it('resolves Material 3 Expressive defaults per variant', () => {
    expect(resolveWaveLength(0, 'linear')).toBe(LINEAR_WAVE_LEN);
    expect(resolveWaveLength(0, 'circular')).toBe(CIRCULAR_WAVE_LEN);
    expect(resolveWaveHeight(0, 'linear')).toBe(LINEAR_WAVE_AMP);
    expect(resolveWaveHeight(0, 'circular')).toBe(CIRCULAR_WAVE_AMP);
    expect(resolveWaveLength(28, 'linear')).toBe(28);
    expect(DEFAULT_WAVE_SPEED_DP).toBe(33);
  });

  it('amp factor: flat=0 · indeterminate=1 · incremental=progress', () => {
    expect(waveAmpFactor({ wavy: false, indeterminate: false, incremental: false, progress: 0.5 })).toBe(0);
    expect(waveAmpFactor({ wavy: true, indeterminate: true, incremental: false, progress: 0.1 })).toBe(1);
    expect(waveAmpFactor({ wavy: true, indeterminate: false, incremental: true, progress: 0.4 })).toBe(0.4);
    expect(waveAmpFactor({ wavy: true, indeterminate: false, incremental: false, progress: 0.5 })).toBe(1);
    expect(waveAmpFactor({ wavy: true, indeterminate: false, incremental: false, progress: 0 })).toBe(0);
  });

  it('phase travels with speed and reverses with direction', () => {
    const base = {
      wavy: true,
      reduceMotion: false,
      waveSpeed: 40,
      waveLengthDp: 40,
      now: 1000,
      startMs: 0,
    };
    const fwd = wavePhase({ ...base, direction: 'forward' });
    const rev = wavePhase({ ...base, direction: 'reverse' });
    expect(fwd).toBeCloseTo(Math.PI * 2, 5);
    expect(rev).toBeCloseTo(-Math.PI * 2, 5);
    expect(wavePhase({ ...base, waveSpeed: 0, direction: 'forward' })).toBe(0);
    expect(wavePhase({ ...base, wavy: false, direction: 'forward' })).toBe(0);
  });
});
