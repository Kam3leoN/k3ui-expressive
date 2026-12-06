import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../..');
const labs = readFileSync(resolve(root, 'playground/doc-buttons-labs.ts'), 'utf8');
const shell = readFileSync(resolve(root, 'playground/doc-buttons-shell.ts'), 'utf8');
const html = readFileSync(resolve(root, 'playground/index.html'), 'utf8');

describe('doc-buttons-labs', () => {
  it('wires baseline · touch overlay · forced-colors from the buttons shell', () => {
    expect(shell).toContain("from './doc-buttons-labs.js'");
    expect(shell).toContain('wireButtonsDocLabs');
    expect(labs).toContain('export function wireButtonsDocLabs');
    expect(labs).toContain('data-baseline-set');
    expect(labs).toContain('btn-touch-overlay-on');
    expect(labs).toContain('applyA11yForcedColors');
  });

  it('keeps Specs TOC on color matrix + baseline (no Gaps)', () => {
    expect(shell).toContain('#btn-specs-color-matrix');
    expect(shell).toContain('#btn-specs-baseline');
    expect(shell).toContain('#btn-a11y-labs');
    expect(shell).not.toContain('btn-develop-gaps');
    expect(html).not.toContain('id="btn-develop-gaps"');
  });

  it('TOC covers Guidelines + A11y M3 sections', () => {
    expect(shell).toContain('#btn-guidelines-toggle');
    expect(shell).toContain('#btn-guidelines-width');
    expect(shell).toContain('#btn-a11y-contrast');
    expect(shell).toContain('#btn-a11y-text-scale');
    expect(shell).toContain('#btn-a11y-rapid');
    expect(shell).toContain('#btn-a11y-labeling');
    expect(shell).toContain('wireButtonsGuidelinesLive');
  });

  it('width stretch demo toggles k3-button block (painted surface)', () => {
    const live = readFileSync(
      resolve(root, 'playground/doc-buttons-guidelines-live.ts'),
      'utf8',
    );
    expect(live).toContain("toggleAttribute('block'");
    expect(live).toContain('btn-guide-width-stretch');
  });
});
