import { afterEach, describe, expect, it } from 'vitest';

/** Mirrors playground/app.ts mountHomeAmbient mesh-blob recipe. */
function mountHomeAmbient(): void {
  const host = document.getElementById('home-ambient');
  if (!host || host.childElementCount) return;
  const slots = ['a', 'b', 'c', 'd'] as const;
  host.replaceChildren(
    ...slots.map((slot) => {
      const blob = document.createElement('i');
      blob.className = `home-ambient__blob home-ambient__blob--${slot}`;
      blob.setAttribute('aria-hidden', 'true');
      return blob;
    }),
  );
  /* Flat surface pages — mesh stays mounted but hidden. */
  host.hidden = true;
}

describe('home-ambient Material mesh wall', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('injects four color-mix blobs (kept hidden for flat surface pages)', () => {
    document.body.innerHTML = '<div id="home-ambient" hidden></div>';
    mountHomeAmbient();
    const host = document.getElementById('home-ambient')!;
    expect(host.hidden).toBe(true);
    expect(host.querySelectorAll('.home-ambient__blob')).toHaveLength(4);
    expect(host.querySelector('.home-ambient__blob--a')).toBeTruthy();
    expect(host.querySelector('.home-ambient__blob--d')).toBeTruthy();
  });

  it('is idempotent', () => {
    document.body.innerHTML = '<div id="home-ambient"></div>';
    mountHomeAmbient();
    mountHomeAmbient();
    expect(document.querySelectorAll('#home-ambient .home-ambient__blob')).toHaveLength(4);
  });
});
