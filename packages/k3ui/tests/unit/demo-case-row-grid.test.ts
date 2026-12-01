import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');

describe('demo-case-row on layout grid', () => {
  it('CSS forces demo-case-row to span all tracks under k3-layout-grid', () => {
    const css = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
    expect(css).toMatch(
      /\.demo-frame--cases\.k3-layout-grid > \.demo-case-row[^}]*grid-column:\s*1\s*\/\s*-1/s,
    );
  });

  it('buttons-split size frame keeps demo-case-row 3+2 with layout grid', () => {
    const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
    const start = html.indexOf('doc.button-split.option.size');
    const chunk = html.slice(start, start + 4000);
    expect(chunk).toMatch(
      /demo-frame demo-frame--cases items-end k3-layout-grid[^>]*data-demo-enhance="off"/,
    );
    expect(chunk).toContain('demo-case-row');
    expect(chunk).toContain('size="xs"');
    expect(chunk).toContain('size="xl"');
  });
});
