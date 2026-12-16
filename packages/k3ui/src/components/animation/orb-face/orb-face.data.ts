import type { OrbFaceEyeShape, OrbFaceOutcome, OrbFacePose } from './orb-face.specs.js';

/** Eye geometry per pose, in the face's 100×100 viewBox. */
export const ORB_FACE_EYES: Record<OrbFacePose, OrbFaceEyeShape> = {
  blocked: [17, 17, -1, 5, 11.5],
  done: [29, 29, 0, -4, 12.5],
  idle: [30, 30, -1.5, -3, 11.5],
  listening: [36, 36, 0, -10, 14],
  paused: [30, 30, -1.5, -3, 11.5],
  review: [29, 31, 4, -3, 11.5],
  speaking: [30, 30, 0, -3, 11.5],
  thinking: [21, 26, 4, -8, 11.5],
};

/** Poses where the eyes follow the pointer. */
export const ORB_FACE_FOLLOWS_POINTER: ReadonlySet<OrbFacePose> = new Set([
  'idle',
  'listening',
  'speaking',
]);

/** Cue bubble icon (Material Symbols) for non-speaking status poses. */
export const ORB_FACE_CUE_ICON: Partial<Record<OrbFacePose, string>> = {
  blocked: 'warning',
  done: 'check',
  paused: 'pause',
  review: 'visibility',
};

/** One scripted turn: how long each pose holds before the next. */
export const ORB_FACE_TURN: readonly { ms: number; pose: OrbFacePose }[] = [
  { ms: 1400, pose: 'listening' },
  { ms: 1300, pose: 'thinking' },
  { ms: 2600, pose: 'speaking' },
];

export const ORB_FACE_OUTCOME_MS = 2200;
export const ORB_FACE_OUTCOMES: readonly OrbFaceOutcome[] = [
  'done',
  'review',
  'blocked',
];
