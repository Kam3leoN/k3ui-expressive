/**
 * Wavy progress helpers — Android 13 squiggly / mahozad wavy-slider knobs.
 * @see https://mahozad.ir/wavy-slider/
 */
import {
  CIRCULAR_WAVE_AMP,
  CIRCULAR_WAVE_LEN,
  LINEAR_WAVE_AMP,
  LINEAR_WAVE_LEN,
  indicatorAmplitudeFactor,
} from './progress-draw.js';

/** Default travel speed (dp/s) — ~1 wavelength / 1.2s at LINEAR_WAVE_LEN. */
export const DEFAULT_WAVE_SPEED_DP = 33;

export type ProgressVariant = 'linear' | 'circular';
export type WaveDirection = 'forward' | 'reverse';

export function resolveWaveLength(
  waveLength: number,
  variant: ProgressVariant,
): number {
  if (waveLength > 0) return waveLength;
  return variant === 'circular' ? CIRCULAR_WAVE_LEN : LINEAR_WAVE_LEN;
}

export function resolveWaveHeight(
  waveHeight: number,
  variant: ProgressVariant,
): number {
  if (waveHeight > 0) return waveHeight;
  return variant === 'circular' ? CIRCULAR_WAVE_AMP : LINEAR_WAVE_AMP;
}

/** Amplitude envelope 0–1 for the current progress / mode. */
export function waveAmpFactor(opts: {
  wavy: boolean;
  indeterminate: boolean;
  incremental: boolean;
  progress: number;
}): number {
  if (!opts.wavy) return 0;
  if (opts.indeterminate) return 1;
  if (opts.incremental) return Math.min(1, Math.max(0, opts.progress));
  return indicatorAmplitudeFactor(opts.progress);
}

/** Phase in radians from elapsed time · speed · direction (dp units). */
export function wavePhase(opts: {
  wavy: boolean;
  reduceMotion: boolean;
  waveSpeed: number;
  waveLengthDp: number;
  direction: WaveDirection;
  now: number;
  startMs: number;
}): number {
  if (!opts.wavy || opts.reduceMotion || opts.waveSpeed === 0) return 0;
  const wl = Math.max(1, opts.waveLengthDp);
  const dir = opts.direction === 'reverse' ? -1 : 1;
  return ((opts.now - opts.startMs) / 1000) * (2 * Math.PI) * (opts.waveSpeed / wl) * dir;
}
