/**
 * Firework audio — lightweight metadata (no embedded samples).
 * Heavy base64 MP3s live in `firework-audio.ts` and load only for `sound-mode="samples"`.
 */

/** Remote host — Kam3leoN firework-simulator (Vercel). */
export const FIREWORK_SOUND_REMOTE_BASE_URL =
  'https://firework-simulator-beryl.vercel.app/assets/audio/';

/** Local playground / package assets */
export const FIREWORK_SOUND_LOCAL_BASE_URL = 'assets/audio/firework/';

export type FireworkSoundSourceMap = Partial<Record<string, string[]>>;

/** MP3 filenames by sound type */
export const FIREWORK_SOUND_FILES: Record<string, string[]> = {
  lift: ['lift1.mp3', 'lift2.mp3', 'lift3.mp3'],
  burst: ['burst1.mp3', 'burst2.mp3'],
  burstSmall: ['burst-sm-1.mp3', 'burst-sm-2.mp3'],
  crackle: ['crackle1.mp3'],
  crackleSmall: ['crackle-sm-1.mp3'],
};

/** Remote then local URLs — no embedded payloads. */
export function getFireworkSoundRemoteSources(): FireworkSoundSourceMap {
  const result: FireworkSoundSourceMap = {};
  for (const [type, files] of Object.entries(FIREWORK_SOUND_FILES)) {
    result[type] = [
      ...files.map((file) => FIREWORK_SOUND_REMOTE_BASE_URL + file),
      ...files.map((file) => FIREWORK_SOUND_LOCAL_BASE_URL + file),
    ];
  }
  return result;
}
