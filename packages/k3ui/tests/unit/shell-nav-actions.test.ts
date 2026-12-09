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

  it('hosts the AI orb in the rail foot and opens a dialog', () => {
    const assistantCss = fs.readFileSync(
      path.resolve(__dirname, '../../playground/assistant/assistant.css'),
      'utf8',
    );
    const ui = fs.readFileSync(
      path.resolve(__dirname, '../../playground/assistant/ui.ts'),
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
    expect(html).toMatch(/rail-foot-divider/);
    expect(css).toMatch(/k3-nav-rail\.shell-rail::part\(trailing\)/);
    expect(ui).toMatch(/mountTriggerInRailFoot/);
    expect(ui).toMatch(/k3-dialog/);
    expect(ui).toMatch(/shell-assistant-dialog/);
    expect(ui).toMatch(/mountGreeting/);
    /* Composer in dialog footer (replaces Close); header × + scrim still close. */
    expect(ui).toMatch(/slot="actions"/);
    expect(ui).toMatch(/id="assistant-form"/);
    expect(ui).toMatch(/\bpin\s*\(/);
    expect(ui).not.toMatch(/k3-sheet/);
    expect(assistantCss).toMatch(/\.shell-assistant-dialog/);
    expect(assistantCss).toMatch(/--k3-text-field-max-width:\s*none/);
    expect(assistantCss).not.toMatch(/position:\s*fixed/);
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

  it('builds Actions overflow in the compact sheet (AI + GitHub)', () => {
    const app = fs.readFileSync(
      path.resolve(__dirname, '../../playground/app.ts'),
      'utf8',
    );
    expect(app).toMatch(/openDest\.id === ['"]actions['"]/);
    expect(app).toMatch(/playground\.nav\.actions\.ai/);
    expect(app).toMatch(/playground\.nav\.actions\.githubRepo/);
    expect(app).toMatch(/playground\.nav\.actions\.githubProfile/);
    /* Localized only — no en-US gloss span in sheetLabel */
    expect(app).toMatch(
      /function sheetLabel[\s\S]*?label-primary[\s\S]*?return wrap;/,
    );
    expect(app).not.toMatch(/function sheetLabel[\s\S]*?label-secondary/);
  });
});
