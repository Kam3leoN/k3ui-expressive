/**
 * Confetti palettes — Material Design colours only
 * (`--k3-ref-palette-*` / M2 ladders exposed by k3ui).
 */
import { m2PaletteHex } from '../../../theme/m2-palettes.js';

function hex(name: Parameters<typeof m2PaletteHex>[0], tone: Parameters<typeof m2PaletteHex>[1]): string {
  return m2PaletteHex(name, tone) ?? '#9E9E9E';
}

/** Celebration accents — M2 500 across the Material colour wheel (no grey/brown). */
export const MATERIAL_CONFETTI_COLORS = [
  hex('red', '500'),
  hex('pink', '500'),
  hex('purple', '500'),
  hex('deep-purple', '500'),
  hex('indigo', '500'),
  hex('blue', '500'),
  hex('light-blue', '500'),
  hex('cyan', '500'),
  hex('teal', '500'),
  hex('green', '500'),
  hex('light-green', '500'),
  hex('lime', '500'),
  hex('yellow', '500'),
  hex('amber', '500'),
  hex('orange', '500'),
  hex('deep-orange', '500'),
] as const;

/** Warm Material tones for the stars preset. */
export const MATERIAL_CONFETTI_STAR_COLORS = [
  hex('yellow', '500'),
  hex('amber', '500'),
  hex('orange', '500'),
  hex('amber', '300'),
  hex('yellow', '200'),
] as const;

/** School-pride defaults — Material red + white. */
export const MATERIAL_CONFETTI_SCHOOL_PRIDE = [
  hex('red', '700'),
  '#FFFFFF',
] as const;

/** Snow — Material white. */
export const MATERIAL_CONFETTI_SNOW = ['#FFFFFF'] as const;
