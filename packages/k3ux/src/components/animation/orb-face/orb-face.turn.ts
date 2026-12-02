import {
  ORB_FACE_OUTCOME_MS,
  ORB_FACE_OUTCOMES,
  ORB_FACE_TURN,
} from './orb-face.data.js';
import type { OrbFaceOutcome, OrbFacePose } from './orb-face.specs.js';

export interface OrbFaceTurnHandle {
  /** Active when a turn is mid-flight. */
  readonly playing: boolean;
  /** Current scripted pose, or null when idle / stopped. */
  readonly pose: OrbFacePose | null;
  play: (outcome?: OrbFaceOutcome) => void;
  stop: () => void;
}

/**
 * Plays one agent turn on a face host: listening → thinking → speaking →
 * outcome, then rests (`pose` cleared / host set back to idle by the caller).
 */
export function createOrbFaceTurn(
  setPose: (pose: OrbFacePose | null) => void,
): OrbFaceTurnHandle {
  const timers: number[] = [];
  let playing = false;
  let pose: OrbFacePose | null = null;

  const clear = () => {
    for (const t of timers) window.clearTimeout(t);
    timers.length = 0;
  };

  const stop = () => {
    clear();
    playing = false;
    pose = null;
    setPose(null);
  };

  const play = (forced?: OrbFaceOutcome) => {
    stop();
    playing = true;
    const outcome =
      forced ??
      ORB_FACE_OUTCOMES[Math.floor(Math.random() * ORB_FACE_OUTCOMES.length)] ??
      'done';
    const steps = [...ORB_FACE_TURN, { ms: ORB_FACE_OUTCOME_MS, pose: outcome }];
    let at = 0;
    for (const step of steps) {
      timers.push(
        window.setTimeout(() => {
          pose = step.pose;
          setPose(step.pose);
        }, at),
      );
      at += step.ms;
    }
    timers.push(
      window.setTimeout(() => {
        playing = false;
        pose = null;
        setPose(null);
      }, at),
    );
  };

  return {
    get playing() {
      return playing;
    },
    get pose() {
      return pose;
    },
    play,
    stop,
  };
}
