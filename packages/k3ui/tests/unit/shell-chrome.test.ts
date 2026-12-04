import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mountShellChrome } from '../../playground/shell-chrome.js';

describe('shell chrome (hero accent)', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('index.html has no shell poster clock; hero keeps static expressive accent', () => {
    const html = readFileSync(resolve(__dirname, '../../playground/index.html'), 'utf8');
    const hero = html.slice(
      html.indexOf('id="home-hero-title"'),
      html.indexOf('</h1>', html.indexOf('id="home-hero-title"')) + 5,
    );
    expect(html).not.toContain('id="shell-poster-clock"');
    expect(html).not.toContain('shell-poster-clock');
    expect(hero).toContain('class="home-hero-wordmark__accent"');
    expect(hero).toContain('data-i18n="playground.hero.title.accent"');
    expect(hero).toMatch(/>\s*Expressive\s*<\/span/);
    expect(hero).not.toContain('data-words=');
    expect(hero).not.toContain('Material You');
    expect(hero).not.toContain('word-cycle__pill');
  });

  it('playground.css no longer ships shell poster clock styles', () => {
    const css = readFileSync(resolve(__dirname, '../../playground/playground.css'), 'utf8');
    expect(css).not.toContain('.shell-poster-clock');
    expect(css).not.toContain("font-family: 'Barlow'");
  });

  it('mountShellChrome leaves static accent alone (no word cycle)', () => {
    document.body.innerHTML = `
      <h1 id="home-hero-title">
        <span class="home-hero-wordmark__accent">Expressive</span>
      </h1>
    `;
    expect(() => mountShellChrome()).not.toThrow();
    expect(document.querySelector('#home-hero-title .home-hero-wordmark__accent')?.textContent).toBe(
      'Expressive',
    );
    expect(document.querySelector('.word-cycle__word')).toBeNull();
  });
});
