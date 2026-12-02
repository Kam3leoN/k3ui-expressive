/**
 * Photo stack — cycle the front card to the back.
 */

export interface PhotoStackPhoto {
  id: string;
  src: string;
  alt: string;
  name?: string;
  role?: string;
}

export const PHOTO_STACK_POSITIONS = [
  { scale: 1, x: 0, y: 0 },
  { scale: 0.95, x: 16, y: 12 },
  { scale: 0.9, x: 32, y: 24 },
] as const;

export const PhotoStackSpecs = {
  defaultWidth: 224,
  defaultHeight: 288,
  positions: PHOTO_STACK_POSITIONS,
} as const;

export function parsePhotoStackPhotos(
  raw: string | PhotoStackPhoto[] | null | undefined,
): PhotoStackPhoto[] {
  if (Array.isArray(raw)) {
    return raw.filter((p) => p && typeof p.id === 'string' && typeof p.src === 'string');
  }
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsePhotoStackPhotos(parsed as PhotoStackPhoto[]);
  } catch {
    return [];
  }
}
