/**
 * Specs for `k3-confetti` — defaults aligned with canvas-confetti / K3ui v1.
 */

import { MATERIAL_CONFETTI_COLORS } from './confetti.colors.js';

export const ConfettiSpecs = {
  behaviors: {
    particleCount: 50,
    angle: 90,
    spread: 45,
    startVelocity: 45,
    decay: 0.9,
    gravity: 1,
    drift: 0,
    ticks: 200,
    scalar: 1,
    zIndex: 100,
    resize: true,
    flat: false,
    disableForReducedMotion: true,
    originX: 0.5,
    originY: 0.5,
  },
  /** Material Design accents only (`--k3-ref-palette-*-500`). */
  colors: MATERIAL_CONFETTI_COLORS,
  shapes: {
    available: ['square', 'circle', 'star'] as const,
    default: ['square', 'circle'] as const,
  },
  accessibility: {
    role: 'presentation' as const,
    ariaHidden: true,
  },
  presets: [
    'basic',
    'random',
    'realistic',
    'school-pride',
    'fireworks',
    'stars',
    'snow',
    'shapes',
    'rain',
  ] as const,
  /** Defaults for `rain()` — particle drizzle from the top. */
  rain: {
    count: 250,
    gravity: 1.15,
    /** Total effect length (s); launch window = 60 %; particles live `ticks`. */
    duration: 9,
    /** Fall lifetime per particle (engine ticks). */
    ticks: 1800,
    colors: MATERIAL_CONFETTI_COLORS,
  },
};

export type ConfettiPresetId = (typeof ConfettiSpecs.presets)[number];
