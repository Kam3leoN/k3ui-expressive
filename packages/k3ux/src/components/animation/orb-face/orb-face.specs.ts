/** Agent face poses — shape of the eyes + gesture of the body. */
export type OrbFacePose =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'paused'
  | 'review'
  | 'done'
  | 'blocked';

/** Terminal poses a scripted turn can settle on. */
export type OrbFaceOutcome = 'done' | 'review' | 'blocked';

/** Left height, right height, x offset, y offset, half-spacing (viewBox 100). */
export type OrbFaceEyeShape = readonly [number, number, number, number, number];

export const OrbFaceSpecs = {
  size: 168,
  /** Shell / dense chrome may go down to 40; demos stay around 96–168. */
  minSize: 40,
  maxSize: 220,
  pose: 'idle' as OrbFacePose,
  gaze: true,
  accessibility: {
    role: 'img',
  },
} as const;

export const ORB_FACE_POSES: readonly OrbFacePose[] = [
  'idle',
  'listening',
  'thinking',
  'speaking',
  'paused',
  'review',
  'done',
  'blocked',
] as const;
