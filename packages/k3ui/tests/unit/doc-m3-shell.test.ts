import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOC_BUTTONS_CONTRACT } from '../../playground/doc-m3-shell.js';

const root = resolve(__dirname, '../..');
const html = readFileSync(resolve(root, 'playground/index.html'), 'utf8');
const shell = readFileSync(resolve(root, 'playground/doc-buttons-shell.ts'), 'utf8');
const app = readFileSync(resolve(root, 'playground/app.ts'), 'utf8');
const css = readFileSync(resolve(root, 'playground/playground.css'), 'utf8');

describe('doc-m3-shell / Buttons contract', () => {
  it('exports stable Buttons page IDs', () => {
    expect(DOC_BUTTONS_CONTRACT.pageId).toBe('buttons');
    expect(DOC_BUTTONS_CONTRACT.pageElId).toBe('page-buttons');
    expect(DOC_BUTTONS_CONTRACT.tabs).toEqual([
      'overview',
      'specs',
      'guidelines',
      'accessibility',
    ]);
    expect(DOC_BUTTONS_CONTRACT.overviewLiveKinds).toContain('icon');
  });

  it('HTML marks the Buttons article as the M3 shell reference', () => {
    expect(html).toContain('id="page-buttons"');
    expect(html).toContain('data-doc-m3-shell="buttons"');
    expect(html).toContain('id="buttons-doc-toc"');
    expect(html).toMatch(/id="buttons-doc-toc"[\s\S]*?items="\[\]"/);
  });

  it('buttons shell delegates sticky / theme / TOC to doc-m3-shell', () => {
    expect(shell).toContain("from './doc-m3-shell.js'");
    expect(shell).toContain('DOC_BUTTONS_CONTRACT');
    expect(shell).toContain('wireDocM3StickyTabs');
    expect(shell).toContain('applyScopedDocTheme');
    expect(shell).toContain('releaseButtonsDocShell');
  });

  it('app releases Buttons scoped themes when leaving the page', () => {
    expect(app).toContain('releaseButtonsDocShell');
    expect(app).toMatch(/resolvedId !== 'buttons'\)\s*releaseButtonsDocShell/);
  });

  it('drops legacy size-matrix CSS in favor of demo-frame--live', () => {
    expect(css).not.toContain('demo-frame--size-matrix');
    expect(css).toContain("demo-frame--live");
  });
});
