import { describe, expect, it } from 'vitest';
import {
  carouselClampIndex,
  carouselStepIndex,
  createCarouselState,
  reduceCarousel,
} from '../../src/components/containment/carousel.state.js';

describe('carousel state (Compose CarouselState)', () => {
  it('clamps index into range', () => {
    expect(carouselClampIndex(-1, 3)).toBe(0);
    expect(carouselClampIndex(99, 3)).toBe(2);
    expect(carouselClampIndex(1, 0)).toBe(0);
  });

  it('steps with and without loop', () => {
    expect(
      carouselStepIndex({ index: 2, count: 3, loop: false }, 1),
    ).toBe(2);
    expect(
      carouselStepIndex({ index: 2, count: 3, loop: true }, 1),
    ).toBe(0);
    expect(
      carouselStepIndex({ index: 0, count: 3, loop: true }, -1),
    ).toBe(2);
  });

  it('go-to / next / prev via reduce', () => {
    let s = createCarouselState({ count: 4, index: 1 });
    s = reduceCarousel(s, { type: 'go-to', index: 3 });
    expect(s.index).toBe(3);
    s = reduceCarousel(s, { type: 'next' });
    expect(s.index).toBe(3);
    s = reduceCarousel({ ...s, loop: true }, { type: 'next' });
    expect(s.index).toBe(0);
    s = reduceCarousel(s, { type: 'prev' });
    expect(s.index).toBe(3);
  });
});
