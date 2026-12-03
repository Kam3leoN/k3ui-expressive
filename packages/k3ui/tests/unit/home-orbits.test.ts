import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('home hero orbits', () => {
  it('ships hero anchor + fixed orbits layer outside shell-scroll', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    expect(html).toMatch(/id=["']home-hero-orbits["']/);
    expect(html).toMatch(/id=["']home-orbits-layer["']/);
    /* Layer is a direct sibling of ambient under .app — not inside .shell-scroll */
    expect(html).toMatch(
      /id=["']home-ambient["'][\s\S]*?id=["']home-orbits-layer["'][\s\S]*?class=["'][^"']*shell-scroll/,
    );
    expect(html.indexOf('home-hero-orbits')).toBeLessThan(html.indexOf('home-hero-banner__copy'));
  });

  it('mounts orbits from a dedicated module', () => {
    const app = fs.readFileSync(path.resolve(__dirname, '../../playground/app.ts'), 'utf8');
    expect(app).toMatch(/home-orbits\/mount/);
    expect(app).toMatch(/mountHomeOrbits/);
  });

  it('pauses solar spin when animations preference turns off', () => {
    const app = fs.readFileSync(path.resolve(__dirname, '../../playground/app.ts'), 'utf8');
    const mount = fs.readFileSync(
      path.resolve(__dirname, '../../playground/home-orbits/mount.ts'),
      'utf8',
    );
    expect(mount).toMatch(/export function syncHomeOrbitsMotion/);
    expect(mount).toMatch(/prefersReducedMotion/);
    expect(app).toMatch(/syncHomeOrbitsMotion/);
    expect(app).toMatch(
      /applyAnimationsPreference[\s\S]*?syncHomeOrbitsMotion/,
    );
  });

  it('uses a Sujay-style positioned Material shape cluster', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    const mount = fs.readFileSync(
      path.resolve(__dirname, '../../playground/hero-morph/mount.ts'),
      'utf8',
    );
    /* Cluster scales with the visual/copy row (cqb), not a fixed 34rem box */
    expect(css).toMatch(/\.home-hero-morph\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1/s);
    expect(css).toMatch(/100cqb|92cqb/);
    expect(css).toMatch(/--home-hero-morph-left/);
    expect(css).toMatch(/home-hero-morph__shape--primary-container/);
    expect(mount).toMatch(/Cookie9Sided/);
    expect(mount).toMatch(/Clover4Leaf/);
    expect(mount).toMatch(/HERO_SHAPE_LAYERS/);
    expect(mount).not.toMatch(/centreMark|home-hero-morph__k/);
  });

  it('uses 4 evenly spaced rings (720 · 960 · 1200 · 1440) and CSS centering', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    const mount = fs.readFileSync(
      path.resolve(__dirname, '../../playground/home-orbits/mount.ts'),
      'utf8',
    );
    expect(css).toMatch(/\.home-hero-orbits__stage\s*\{[^}]*--d:\s*1440px/s);
    expect(css).toMatch(/\.home-orbits-layer\s*\{[^}]*position:\s*fixed/s);
    expect(css).toMatch(/\.home-hero-orbit-ring--a\s*\{[^}]*--d:\s*720px/s);
    expect(css).toMatch(/\.home-hero-orbit-ring--b\s*\{[^}]*--d:\s*960px/s);
    expect(css).toMatch(/\.home-hero-orbit-ring--c\s*\{[^}]*--d:\s*1200px/s);
    expect(css).toMatch(/\.home-hero-orbit-ring--d\s*\{[^}]*--d:\s*1440px/s);
    expect(css).not.toMatch(/--home-orbit-center-y/);
    expect(css).not.toMatch(/--home-orbit-side:\s*min\(/);
    /* 30 chip slots */
    expect(mount).toMatch(/\/\* a · 720px — 6 \*\//);
    expect(mount).toMatch(/\/\* d · 1440px — 8/);
    const slotBlock = mount.match(/const CHIP_SLOTS[\s\S]*?\];/)?.[0] ?? '';
    const chipCount = (slotBlock.match(/'a'|'b'|'c'|'d'/g) ?? []).length;
    expect(chipCount).toBe(30);
  });

  it('keeps orbits under foreground with stock chips and bubbles', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    const mount = fs.readFileSync(
      path.resolve(__dirname, '../../playground/home-orbits/mount.ts'),
      'utf8',
    );
    expect(css).toMatch(/\.home-hero-orbits\s*\{[^}]*z-index:\s*0/s);
    /* 100vw×100vh layer; fade from mid; scrolls with content via translateY */
    expect(css).toMatch(/\.home-orbits-layer\s*\{[^}]*width:\s*100vw/s);
    expect(css).toMatch(/\.home-orbits-layer\s*\{[^}]*height:\s*100vh/s);
    expect(css).toMatch(
      /\.home-orbits-layer\s*\{[^}]*mask-image:\s*linear-gradient\(\s*to bottom,\s*#000 0%,\s*#000 50%,\s*transparent 100%/s,
    );
    expect(css).toMatch(/left:\s*calc\(50% - \(var\(--d\) \/ 2\)\)/);
    expect(mount).toMatch(/syncLayerToScroll/);
    expect(mount).toMatch(/translate3d\(0,\s*\$\{-y\}px,\s*0\)/);
    expect(mount).toMatch(/home-orbits-layer/);
    expect(css).toMatch(/\.home-hero-banner__card\s*\{[^}]*z-index:\s*2/s);
    expect(css).toMatch(/#page-home > \.home-stats/);
    expect(css).not.toMatch(/k3-chip\.home-hero-orbit-chip\s*\{[^}]*box-shadow/s);
    expect(css).toMatch(/\.home-hero-orbit-ring\s*\{[^}]*border-width:\s*2\.5px/s);
    expect(mount).not.toMatch(/syncOrbitBandCenter/);
    expect(mount).toMatch(/home-hero-orbit-bubble__arrow/);
    expect(mount).toMatch(/k3-avatar/);
    expect(css).toMatch(/\.home-hero-orbit-bubble__arrow/);
  });

  it('uses only Kam3leoN bubbles with the local avatar (no Bulma quotes)', () => {
    const mount = fs.readFileSync(
      path.resolve(__dirname, '../../playground/home-orbits/mount.ts'),
      'utf8',
    );
    expect(mount).toMatch(/\/avatars\/kam3leon\.gif/);
    expect(mount).toMatch(/name:\s*'Kam3leoN'/);
    expect(mount).not.toMatch(/bulma\.io\/assets/);
    expect(mount).not.toMatch(/jgthms/i);
    expect(mount).not.toMatch(/name:\s*'(Jesse|Per|Alejandro|Jamie|Infinity)/);
    expect(mount).toMatch(/K3ui/);
    expect(mount).toMatch(/radius:\s*360/);
    expect(mount).toMatch(/radius:\s*720/);
  });
});
