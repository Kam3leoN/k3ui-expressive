import type { Quality, ShellTypeName, SkyLighting, SoundMode } from './firework-engine.js';
import {
  FIREWORK_SOUND_LOCAL_BASE_URL,
  FIREWORK_SOUND_REMOTE_BASE_URL,
} from './firework-audio-meta.js';

/**
 * Defaults — exact MP3 samples (quality), lazy-loaded when sound is enabled.
 * Remote host: firework-simulator Vercel. `sound-mode="synth"` is a size trade-off.
 */
export const FireworkSpecs = {
  behaviors: {
    quality: 2 as Quality,
    shell: 'Random' as ShellTypeName,
    size: 3,
    autoLaunch: false,
    finale: false,
    skyLighting: 2 as SkyLighting,
    longExposure: false,
    trails: true,
    imprints: false,
    scaleFactor: 1,
    soundEnabled: false,
    soundMode: 'samples' as SoundMode,
    transparentBackground: true,
    /**
     * On tir: classic k3ui dark (same as theme toggle, frames included) +
     * sky DOM layer above the page surface but **under** UI content
     * (explosion colorimetry only). Particles stay on `layer`. Restores the
     * initial theme when the show ends.
     */
    darkMode: true,
    layer: 'front' as const,
    zIndexBehind: -1,
    /**
     * Above the host surface background, under in-flow UI.
     * Uses −1 so it stays below content even when the host has no z-index
     * (inside a body stacking context such as the playground).
     */
    zIndexSky: -1,
    zIndexFront: 450,
    highDPI: true,
    autoStart: true,
    disableForReducedMotion: true,
  },
  sound: {
    defaultMode: 'samples' as SoundMode,
    defaultBaseUrl: FIREWORK_SOUND_REMOTE_BASE_URL,
    localBaseUrl: FIREWORK_SOUND_LOCAL_BASE_URL,
  },
  shells: [
    'Random',
    'Crackle',
    'Crossette',
    'Crysanthemum',
    'Falling Leaves',
    'Floral',
    'Ghost',
    'Horse Tail',
    'Palm',
    'Ring',
    'Strobe',
    'Willow',
  ] as const satisfies readonly ShellTypeName[],
  sequences: {
    celebrate: [{ count: 2 }, { count: 3 }, { count: 2 }, { finale: true }],
  },
  accessibility: {
    role: 'presentation',
  },
} as const;

export type FireworkLayer = 'behind' | 'front';

export function resolveFireworkZIndex(
  layer: FireworkLayer,
  zIndex?: number,
  zIndexExplicit = false,
): number {
  if (zIndexExplicit && zIndex != null) return zIndex;
  return layer === 'front'
    ? FireworkSpecs.behaviors.zIndexFront
    : FireworkSpecs.behaviors.zIndexBehind;
}
