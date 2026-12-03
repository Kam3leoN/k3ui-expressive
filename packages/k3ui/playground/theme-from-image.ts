/**
 * Extract Material theme seed colours from a local image (MCU QuantizerCelebi + Score).
 * Same approach as Material Theme Builder / sujaysn.dev “From an image”.
 */
import {
  QuantizerCelebi,
  Score,
  argbFromRgb,
  hexFromArgb,
} from '@material/material-color-utilities';

export type ThemeFromImageResult = {
  /** Ranked seeds (hex uppercase), most suitable first. */
  seeds: string[];
  /** Small JPEG data-URL thumbnail for the palette row (left of swatches). */
  thumbnail: string;
};

const QUANTIZE_EDGE = 128;
const THUMB_EDGE = 96;
const QUANTIZE_COLORS = 128;
const DESIRED_SEEDS = 4;

function downsample(bitmap: ImageBitmap, maxEdge: number): HTMLCanvasElement {
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function opaqueArgbPixels(data: Uint8ClampedArray): number[] {
  const out: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if ((data[i + 3] ?? 0) < 255) continue;
    out.push(argbFromRgb(data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0));
  }
  return out;
}

function canvasToJpegDataUrl(canvas: HTMLCanvasElement, quality = 0.82): string {
  try {
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return canvas.toDataURL('image/png');
  }
}

/**
 * Read theme seeds + a compact thumbnail from a File / Blob (JPEG, PNG, WebP, …).
 * @throws if the image cannot be decoded or has no opaque pixels.
 */
export async function themeSeedsFromImage(file: Blob): Promise<ThemeFromImageResult> {
  const bitmap = await createImageBitmap(file);
  try {
    const quantCanvas = downsample(bitmap, QUANTIZE_EDGE);
    const ctx = quantCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas 2D unavailable');
    const { data } = ctx.getImageData(0, 0, quantCanvas.width, quantCanvas.height);
    const pixels = opaqueArgbPixels(data);
    if (pixels.length === 0) throw new Error('No opaque pixels');
    const quantized = QuantizerCelebi.quantize(pixels, QUANTIZE_COLORS);
    const ranked = Score.score(quantized, { desired: DESIRED_SEEDS });
    const seeds = ranked.map((argb) => hexFromArgb(argb).toUpperCase());
    if (!seeds.length) throw new Error('No seeds scored');

    const thumbCanvas = downsample(bitmap, THUMB_EDGE);
    const thumbnail = canvasToJpegDataUrl(thumbCanvas);
    return { seeds, thumbnail };
  } finally {
    bitmap.close();
  }
}
