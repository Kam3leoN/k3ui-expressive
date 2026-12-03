import { describe, expect, it } from 'vitest';
import {
  HOME_WORDMARK_HOVER_RADIUS_PX,
  smoothHover,
  splitWordmarkChars,
} from '../../playground/home-wordmark/mount.js';

describe('home-wordmark', () => {
  it('splits lines into characters including spaces', () => {
    expect(splitWordmarkChars('Material K3ui')).toEqual([
      'M',
      'a',
      't',
      'e',
      'r',
      'i',
      'a',
      'l',
      ' ',
      'K',
      '3',
      'u',
      'i',
    ]);
    expect(splitWordmarkChars('Expressive')).toHaveLength(10);
  });

  it('smoothHover matches hermite ends', () => {
    expect(smoothHover(0)).toBe(0);
    expect(smoothHover(1)).toBe(1);
    expect(smoothHover(0.5)).toBeCloseTo(0.5);
    expect(smoothHover(-1)).toBe(0);
    expect(smoothHover(2)).toBe(1);
  });

  it('keeps sujaysn proximity radius', () => {
    expect(HOME_WORDMARK_HOVER_RADIUS_PX).toBe(280);
  });
});
