import { afterEach, describe, expect, it } from 'vitest';
import { HERO_SHAPE_LAYERS, mountHomeHeroMorph } from '../../playground/hero-morph/mount.js';
import { HOME_SHAPE_NAMES } from '../../playground/home-shapes.js';

describe('home hero morph', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-k3-reduce-motion');
  });

  it('layer sequences start in the home allowlist', () => {
    for (const layer of HERO_SHAPE_LAYERS) {
      for (const name of layer.sequence) {
        expect(HOME_SHAPE_NAMES).toContain(name);
      }
    }
  });

  it('mountHomeHeroMorph injects every shape layer from the allowlist', () => {
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    document.body.innerHTML = '<div id="home-hero-morph"></div>';
    mountHomeHeroMorph();
    const host = document.getElementById('home-hero-morph')!;
    expect(host.querySelectorAll('.home-hero-morph__shape')).toHaveLength(HERO_SHAPE_LAYERS.length);
    expect(host.querySelectorAll('svg.home-hero-morph__svg')).toHaveLength(HERO_SHAPE_LAYERS.length);
    expect(host.querySelectorAll('.home-hero-morph__animated')).toHaveLength(HERO_SHAPE_LAYERS.length);
    expect(host.querySelector('animate')).toBeNull();
    for (const layer of HERO_SHAPE_LAYERS) {
      const el = host.querySelector<HTMLElement>(`[data-layer="${layer.id}"]`);
      expect(el).toBeTruthy();
      expect(el?.dataset.shape).toBe(layer.sequence[0]);
      expect(HOME_SHAPE_NAMES).toContain(el?.dataset.shape);
    }
  });

  it('is idempotent', () => {
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    document.body.innerHTML = '<div id="home-hero-morph"></div>';
    mountHomeHeroMorph();
    mountHomeHeroMorph();
    expect(document.querySelectorAll('#home-hero-morph .home-hero-morph__shape')).toHaveLength(
      HERO_SHAPE_LAYERS.length,
    );
  });
});
