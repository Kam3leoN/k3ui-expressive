/**
 * Music toggle — rotating disc + progress ring + waveform bars.
 */

export const MusicToggleSpecs = {
  defaultPlaying: false,
  defaultBars: 24,
  defaultProgress: 0,
  defaultSize: 96,
  minBars: 4,
  maxBars: 64,
  minSize: 48,
  maxSize: 320,
  accessibility: {
    role: 'group' as const,
  },
} as const;

export function resolveMusicToggleBars(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return MusicToggleSpecs.defaultBars;
  return Math.min(
    MusicToggleSpecs.maxBars,
    Math.max(MusicToggleSpecs.minBars, Math.floor(n)),
  );
}

export function resolveMusicToggleSize(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return MusicToggleSpecs.defaultSize;
  return Math.min(
    MusicToggleSpecs.maxSize,
    Math.max(MusicToggleSpecs.minSize, Math.floor(n)),
  );
}

export function clampMusicProgress(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return MusicToggleSpecs.defaultProgress;
  return Math.min(1, Math.max(0, n));
}
