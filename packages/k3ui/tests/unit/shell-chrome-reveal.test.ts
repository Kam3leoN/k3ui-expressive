import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');
const css = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
const reveal = fs.readFileSync(path.join(root, 'playground/shell-chrome-reveal.ts'), 'utf8');

describe('shell chrome reveal + footer', () => {
  it('ships marketing footer and bottom copyright footer in the shell', () => {
    expect(html).toMatch(/class="shell-doc-footer k3-container-breakout"/);
    expect(html).toMatch(/<footer[\s\S]*?id="shell-footer"/);
    expect(html).toMatch(/class="shell-footer"/);
    expect(html).not.toMatch(/id="shell-bottom-appbar"/);
    expect(html).not.toMatch(/<k3-bottom-app-bar[\s\S]*id="shell-/);
    expect(html).toMatch(/&copy; 2026/);
    expect(html).toMatch(/data-i18n="playground\.footer\.devBy"/);
    /* Card ↔ bottom bar gap = side full-gap (not the old 4rem main pad). */
    expect(css).toMatch(
      /\.shell-doc-footer\s*\{[\s\S]*?margin-block-end:\s*var\(--k3-layout-full-gap/,
    );
    expect(css).toMatch(/\.main\s*\{[\s\S]*?padding-block-end:\s*0/);
  });

  it('paints the copyright footer full-bleed with square corners like the top app bar', () => {
    expect(css).toMatch(
      /\.shell-footer\s*\{[\s\S]*?inset-inline:\s*0[\s\S]*?width:\s*100%/,
    );
    expect(css).toMatch(/\.shell-footer\s*\{[\s\S]*?border-radius:\s*0/);
    expect(css).toMatch(/\.shell-footer\s*\{[\s\S]*?min-block-size:\s*4rem/);
    expect(css).toMatch(
      /\.shell-footer\s*\{[\s\S]*?--k3-shell-rail-inline-size/,
    );
    const footerBlock = css.match(/\.shell-footer\s*\{[^}]+\}/)?.[0] ?? '';
    expect(footerBlock).not.toMatch(/corner-extra-large/);
    expect(css).not.toMatch(/\.shell-bottom-appbar/);
  });

  it('toggles top/bottom chrome via data-shell-chrome transforms', () => {
    expect(css).toMatch(/\.app\[data-shell-chrome='bottom'\] \.shell-appbar/);
    expect(css).toMatch(/\.app\[data-shell-chrome='bottom'\] \.shell-footer/);
    expect(css).toMatch(/\.shell-footer\s*\{[\s\S]*?position:\s*absolute/);
    expect(reveal).toMatch(/wireShellChromeReveal/);
    expect(reveal).toMatch(/data-shell-chrome/);
    expect(reveal).toMatch(/shell-footer/);
  });

  it('reveals chrome from scroll direction (up → top, down → bottom)', () => {
    expect(reveal).toMatch(/Scroll up → top/);
    expect(reveal).toMatch(/Scroll down → bottom/);
    expect(reveal).toMatch(/dy < 0 \? 'top' : 'bottom'/);
    expect(reveal).toMatch(/data-shell-fixed/);
    expect(reveal).not.toMatch(/pointermove/);
    expect(reveal).not.toMatch(/pointerY/);
    expect(reveal).not.toMatch(/edgeFromPointer/);
  });

  it('publishes top/bottom chrome heights for floating FAB / STT lift', () => {
    expect(reveal).toMatch(/--k3-shell-top-chrome-h/);
    expect(reveal).toMatch(/--k3-shell-bottom-chrome-h/);
    expect(css).toMatch(/--k3-shell-top-chrome-h/);
    expect(css).toMatch(/k3-scroll-to-top\.shell-stt/);
  });

  it('keeps fixed bars painted while reveal remains the default', () => {
    expect(css).toMatch(/\.shell-appbar\[data-shell-fixed\]/);
    expect(css).toMatch(
      /\.app\[data-shell-chrome='bottom'\]\s+\.shell-appbar:not\(\[data-shell-fixed\]\)/,
    );
    expect(html).toMatch(/id="shell-appbar"[\s\S]*?scroll-behavior="none"/);
    expect(html).not.toMatch(
      /id="shell-appbar"[\s\S]*?data-shell-fixed[\s\S]*?<\/k3-top-app-bar>/,
    );
  });

  it('zeros rail inset on app-bar demos and pads footer bar for shell chrome', () => {
    expect(css).toMatch(
      /\.app-bar-scroll-demo\s*>\s*k3-top-app-bar[\s\S]*?--k3-shell-rail-inline-size:\s*0px/,
    );
    expect(css).toMatch(
      /#page-app-bar\s+\.demo-frame--cases\s+k3-top-app-bar[\s\S]*?--k3-shell-rail-inline-size:\s*0px/,
    );
    const footer = fs.readFileSync(
      path.join(root, 'src/components/navigation/footer-bar.ts'),
      'utf8',
    );
    expect(footer).toMatch(/--k3-shell-rail-inline-size/);
    expect(footer).toMatch(/--k3-shell-chrome-inset-start/);
  });
});
