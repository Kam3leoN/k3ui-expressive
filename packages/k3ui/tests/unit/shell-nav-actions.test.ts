import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('shell nav — Actions + compact sheet labels', () => {
  it('hides floating AI / GitHub FABs on phone and tablet', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    const assistant = fs.readFileSync(
      path.resolve(__dirname, '../../playground/assistant/assistant.css'),
      'utf8',
    );
    expect(css).toMatch(
      /@media\s*\(max-width:\s*904\.98px\)\s*\{[\s\S]*?k3-fab-menu\.shell-github-menu/,
    );
    expect(assistant).toMatch(
      /@media\s*\(max-width:\s*904\.98px\)\s*\{[\s\S]*?\.shell-assistant-trigger/,
    );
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
