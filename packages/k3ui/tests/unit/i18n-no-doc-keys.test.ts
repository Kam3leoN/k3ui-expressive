import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/locales/en.json';
import fr from '../../src/i18n/locales/fr.json';

/** Prefixes that belong to playground demos or the k3ux package — not k3ui. */
const EXTERNAL_PREFIXES = [
  'doc.',
  'playground.',
  'audioPlayer.',
  'countdown.',
  'confetti.',
  'soundFx.',
  'qrCode.',
  'qrcode.',
  'signature.',
  'scratchCard.',
  'lenticularCard.',
  'wheelPicker.',
  'parallax.',
  'snow.',
  'firework.',
  'voiceRing.',
  'chart.',
  'sparkleMouse.',
] as const;

function externalKeys(dict: Record<string, string>): string[] {
  return Object.keys(dict).filter((key) =>
    EXTERNAL_PREFIXES.some((prefix) => key.startsWith(prefix)),
  );
}

describe('library locale catalogs', () => {
  it('en.json has no doc/playground/k3ux keys (owned elsewhere)', () => {
    expect(externalKeys(en)).toEqual([]);
  });

  it('fr.json has no doc/playground/k3ux keys (owned elsewhere)', () => {
    expect(externalKeys(fr)).toEqual([]);
  });
});