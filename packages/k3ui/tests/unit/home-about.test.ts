import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { MATERIAL_SHAPE_SVG } from '../../src/shapes/index.js';
import { AVATAR_SRC, mountHomeAbout } from '../../playground/home-about/mount.js';

const HOST_HTML = `
<section id="home-about" class="home-about" data-home-about>
  <div class="home-about__grid k3-layout-grid">
    <figure class="home-about__portrait k3-col-span-5">
      <div class="home-about__frame"></div>
      <figcaption class="home-about__caption">
        <span class="home-about__name">Kam3leoN</span>
        <span class="home-about__role" data-i18n="playground.home.about.role">Creator and lead developer</span>
      </figcaption>
    </figure>
    <div class="home-about__copy k3-col-span-7">
      <h2 id="home-about-title" data-i18n="playground.home.about.title">Behind k3ui</h2>
      <a class="home-about__profile" href="https://github.com/Kam3leoN">
        <span class="home-about__profile-av"><img src="/old.gif" alt="" /></span>
        GitHub
      </a>
      <a class="home-about__support" href="https://buymeacoffee.com/kam3leon">Buy me a coffee</a>
    </div>
  </div>
</section>`;

describe('home-about', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('ships about band on layout-grid spans (not 1fr/1fr)', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    expect(html).toContain('home-about__grid k3-layout-grid');
    expect(html).toContain('home-about__portrait k3-col-span-5');
    expect(html).toContain('home-about__copy k3-col-span-7');
  });

  it('uses the local GIF avatar with a spinning Cookie clip', () => {
    document.body.innerHTML = HOST_HTML;
    mountHomeAbout();
    expect(
      document.querySelector('#home-about-cookie path')?.getAttribute('d'),
    ).toBe(MATERIAL_SHAPE_SVG.Cookie12Sided);
    expect(
      document.querySelector('#home-about-flower path')?.getAttribute('d'),
    ).toBe(MATERIAL_SHAPE_SVG.Flower);
    const spinClip = document.querySelector('.home-about__spin-clip');
    expect(spinClip?.getAttribute('d')).toBe(MATERIAL_SHAPE_SVG.Cookie12Sided);
    const photo = document.querySelector('.home-about__photo') as HTMLImageElement;
    expect(photo.src).toContain(AVATAR_SRC);
    expect(
      (document.querySelector('.home-about__profile-av img') as HTMLImageElement).src,
    ).toContain(AVATAR_SRC);
  });

  it('is idempotent when mounted twice', () => {
    document.body.innerHTML = HOST_HTML;
    mountHomeAbout();
    mountHomeAbout();
    expect(document.querySelectorAll('svg.home-about__defs')).toHaveLength(1);
    expect(document.querySelectorAll('.home-about__photo')).toHaveLength(1);
  });

  it('sends the home support CTA to Buy Me a Coffee', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    expect(html).toMatch(
      /class="home-about__support"[\s\S]*?href="https:\/\/buymeacoffee\.com\/kam3leon"[\s\S]*?target="_blank"/,
    );
    expect(html).not.toMatch(/class="home-about__support"[^>]*href="#\/sponsors"/);
    const fr = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../playground/i18n/fr.json'), 'utf8'),
    ) as Record<string, string>;
    const en = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../playground/i18n/en.json'), 'utf8'),
    ) as Record<string, string>;
    expect(fr['playground.home.about.support']).toBe('Paye moi un café');
    expect(en['playground.home.about.support']).toBe('Buy me a coffee');
  });

  it('keeps shape-rotate + arrow-shoot hover via descendant selectors', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(/@keyframes\s+home-about-arrow-shoot/);
    /* Compound `:hover.child` matched nothing — must be descendant */
    expect(css).toMatch(
      /\.home-about__profile:hover\s+\.home-about__profile-av/,
    );
    expect(css).toMatch(
      /\.home-about__support:hover\s+\.home-about__support-badge/,
    );
    expect(css).toMatch(
      /\.home-about__profile:hover\s+\.home-about__go\s+\.ms/,
    );
    expect(css).not.toMatch(/\.home-about__profile:hover\.home-about__profile-av/);
    expect(css).not.toMatch(/\.home-about__profile:hover\.home-about__go\.ms/);
  });
});
