import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');

describe('playground index.html nesting', () => {
  it('keeps keyboard-media divs balanced (no early </main> break)', () => {
    const m = html.match(
      /<article[^>]*data-page="keyboard-media"[^>]*>([\s\S]*?)<\/article>/,
    );
    expect(m).toBeTruthy();
    const body = m![1]!;
    const opens = (body.match(/<div\b/gi) ?? []).length;
    const closes = (body.match(/<\/div>/gi) ?? []).length;
    expect(closes).toBe(opens);
  });

  it('closes main after the marketing footer, not mid-utilities', () => {
    const mediaEnd = html.indexOf('id="page-keyboard-media"');
    const mainClose = html.lastIndexOf('</main>');
    const footer = html.indexOf('class="shell-doc-footer k3-container-breakout"');
    expect(mediaEnd).toBeGreaterThan(0);
    expect(footer).toBeGreaterThan(mediaEnd);
    expect(mainClose).toBeGreaterThan(footer);
  });
});
