/**
 * Speech cue waveform — synthesised samples so the prototype needs no mic.
 * Path is drawn in viewBox 0 0 52 26.
 */

export const ORB_FACE_FLAT_LINE = 'M1 13H51';

const BINS = 16;
const MIN_PEAK = 0.004;

/** Fills `out` with a speech-like signal at time `t` (seconds). */
export function syntheticSpeech(out: Float32Array, t: number): Float32Array {
  const syllable = Math.max(0, Math.sin(t * Math.PI * 9));
  const phrase = 0.55 + 0.45 * Math.sin(t * Math.PI * 1.3);
  const level = 0.32 * syllable * phrase;
  for (let i = 0; i < out.length; i += 1) {
    const x = i / out.length;
    out[i] =
      level *
      (Math.sin(Math.PI * 2 * (3 * x + t * 2.1)) +
        0.5 * Math.sin(Math.PI * 2 * (7 * x - t * 3.7)) +
        0.25 * Math.sin(Math.PI * 2 * (13 * x + t * 5.3)));
  }
  return out;
}

/** An SVG path through each bin's min and max sample. */
export function speechTrace(samples: Float32Array): string {
  if (samples.length < BINS * 2) {
    return ORB_FACE_FLAT_LINE;
  }
  const points: [number, number][] = [[1, 13]];
  let peak = 0;
  for (let bin = 0; bin < BINS; bin += 1) {
    const start = Math.floor((bin * samples.length) / BINS);
    const end = Math.floor(((bin + 1) * samples.length) / BINS);
    let low = start;
    let high = start;
    for (let i = start + 1; i < end; i += 1) {
      if ((samples[i] ?? 0) < (samples[low] ?? 0)) low = i;
      if ((samples[i] ?? 0) > (samples[high] ?? 0)) high = i;
    }
    const taper = Math.min(1, (bin + 1) / 3, (BINS - bin) / 3);
    const ordered = [Math.min(low, high), Math.max(low, high)];
    for (const [step, index] of ordered.entries()) {
      const amplitude = samples[index] ?? 0;
      peak = Math.max(peak, Math.abs(amplitude));
      const offset = Math.max(-9.4, Math.min(9.4, amplitude * 25)) * taper;
      points.push([
        1 + ((bin * 2 + step + 1) * 50) / (BINS * 2 + 1),
        13 - offset,
      ]);
    }
  }
  if (peak < MIN_PEAK) return ORB_FACE_FLAT_LINE;
  points.push([51, 13]);
  let path = 'M1 13';
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i] as [number, number];
    const [nx, ny] = points[i + 1] as [number, number];
    path += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  return `${path}L51 13`;
}
