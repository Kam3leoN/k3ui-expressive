import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('shell nav — Actions + compact sheet labels', () => {
  it('hides floating GitHub FAB on phone and tablet', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(
      /@media\s*\(max-width:\s*904\.98px\)\s*\{[\s\S]*?k3-fab-menu\.shell-github-menu/,
    );
  });

  it('hosts the credits orb in the rail foot and opens a dialog', () => {
    const creditsCss = fs.readFileSync(
      path.resolve(__dirname, '../../playground/credits-orb.css'),
      'utf8',
    );
    const ui = fs.readFileSync(
      path.resolve(__dirname, '../../playground/credits-orb.ts'),
      'utf8',
    );
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(html).toMatch(/class="rail-foot"/);
    expect(html).not.toMatch(/rail-ver-chip|id="ver"|rail-foot-divider/);
    expect(css).toMatch(/k3-nav-rail\.shell-rail::part\(trailing\)/);
    expect(css).not.toMatch(/\.rail-ver-chip|\.rail-foot-divider/);
    expect(ui).toMatch(/mountTriggerInRailFoot/);
    expect(ui).toMatch(/shell-credits-trigger/);
    expect(ui).toMatch(/btn-settings/);
    expect(ui).toMatch(/k3-dialog/);
    expect(html).toMatch(/class="rail-foot"[\s\S]*?id="btn-settings"/);
    expect(ui).toMatch(/shell-credits-dialog/);
    expect(ui).toMatch(/k3-orb-face/);
    expect(ui).toMatch(/gaze\s*=\s*true/);
    expect(ui).toMatch(/Kam3leoN/);
    expect(ui).toMatch(/Cursor/);
    expect(ui).toMatch(/Claude/);
    expect(ui).toMatch(/k3-list/);
    expect(ui).toMatch(/variant="segmented"/);
    expect(ui).toMatch(/VERSION/);
    expect(ui).toMatch(/shell-credits-value/);
    expect(ui).not.toMatch(/k3-sheet/);
    expect(ui).not.toMatch(/runAssistantTurn|mountGreeting|assistant-form/);
    expect(creditsCss).toMatch(/\.shell-credits-trigger/);
    expect(creditsCss).toMatch(/\.shell-credits-list/);
    expect(creditsCss).toMatch(/width:\s*100%/);
    expect(creditsCss).toMatch(
      /--k3-segmented-list-item-container-color:\s*var\(\s*--k3-sys-color-surface-container-highest/,
    );
    expect(creditsCss).toMatch(/\.shell-credits-value/);
    expect(creditsCss).toMatch(
      /font-weight:\s*var\(\s*--k3-sys-typescale-title-medium-emphasized-weight/,
    );
    expect(creditsCss).toMatch(/::part\(headline\)/);
    expect(creditsCss).toMatch(/text-align:\s*center/);
    expect(creditsCss).not.toMatch(/position:\s*fixed/);
    expect(ui).toMatch(/playground\.credits\.close['"],\s*['"]Close['"]/);
  });

  it('styles sheet labels as nested descendants (no FR+EN concatenation)', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(/\.shell-sheet-link\s+\.label\s*,/);
    expect(css).not.toMatch(/\.shell-sheet-link\.label\s*,/);
    expect(css).toMatch(/\.shell-sheet-link\s+\.label-secondary/);
  });

  it('builds Actions overflow in the compact sheet (settings + credits + GitHub)', () => {
    const app = fs.readFileSync(
      path.resolve(__dirname, '../../playground/app.ts'),
      'utf8',
    );
    expect(app).toMatch(/openDest\.id === ['"]actions['"]/);
    expect(app).toMatch(/playground\.ctrl\.settings/);
    expect(app).toMatch(/openSettingsDialog/);
    expect(app).toMatch(/playground\.nav\.actions\.credits/);
    expect(app).toMatch(/playground\.nav\.actions\.githubRepo/);
    expect(app).toMatch(/playground\.nav\.actions\.githubProfile/);
    expect(app).not.toMatch(/playground\.nav\.actions\.ai/);
    /* Localized only — no en-US gloss span in sheetLabel */
    expect(app).toMatch(
      /function sheetLabel[\s\S]*?label-primary[\s\S]*?return wrap;/,
    );
    expect(app).not.toMatch(/function sheetLabel[\s\S]*?label-secondary/);
  });
});
