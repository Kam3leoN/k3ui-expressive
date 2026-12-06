import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = readFileSync(resolve(__dirname, '../../playground/doc-buttons-shell.ts'), 'utf8');

describe('buttons doc tab scroll-to-pin', () => {
  it('pins scroll under stuck tabs when switching panes past the hero', () => {
    expect(src).toContain('scrollButtonsTabPaneToTop');
    expect(src).toContain('buttonsTabPinScrollTop');
    expect(src).toMatch(/tabsSentinelId|buttons-tabs-sentinel/);
    expect(src).toContain('docM3TabPinScrollTop');
    /* Only pull back when already past the pin (keep hero if still in view) */
    expect(src).toMatch(/scroll\.scrollTop\s*<=\s*pin/);
    expect(src).toMatch(/applyButtonsDocTab[\s\S]*scrollButtonsTabPaneToTop/);
    expect(src).toMatch(/onTabsChange[\s\S]*applyButtonsDocTab/);
  });
});
