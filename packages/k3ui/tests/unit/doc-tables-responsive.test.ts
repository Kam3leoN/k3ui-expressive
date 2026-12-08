import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = fs.readFileSync(
  path.resolve(__dirname, '../../playground/playground.css'),
  'utf8',
);

describe('doc tables — responsive frame (container ≤ 900px)', () => {
  it('makes wraps a named inline-size container', () => {
    expect(css).toMatch(
      /\.doc-m3-table-wrap,\s*\.doc-table-wrap\s*\{[\s\S]*?container:\s*doc-m3-table-wrap\s*\/\s*inline-size/,
    );
  });

  it('lets the table grow past the frame (max-content) so cell floors force scroll', () => {
    /* Without this, width/max-width:100% crushes Description to 1 glyph. */
    expect(css).toMatch(
      /@container doc-m3-table-wrap \(max-width:\s*900px\)[\s\S]*?\.doc-m3-table[\s\S]*?width:\s*max-content[\s\S]*?max-width:\s*none/,
    );
  });

  it('overrides anywhere → break-word so columns keep min-content of the longest word', () => {
    /* Base still uses anywhere (wide frames / legacy). */
    expect(css).toMatch(/\.doc-m3-table th[\s\S]*?overflow-wrap:\s*anywhere/);
    /* Narrow frames: break-word + normal word-break → table scrolls in the wrap. */
    expect(css).toMatch(
      /@container doc-m3-table-wrap \(max-width:\s*900px\)[\s\S]*?overflow-wrap:\s*break-word[\s\S]*?word-break:\s*normal/,
    );
  });

  it('sets cell floors, drops max-width:100%, and uses 16dp inline pad', () => {
    expect(css).toMatch(
      /@container doc-m3-table-wrap \(max-width:\s*900px\)[\s\S]*?min-width:\s*5\.5rem[\s\S]*?max-width:\s*none[\s\S]*?padding-inline:\s*var\(--k3-sys-spacing-space200/,
    );
    expect(css).toMatch(
      /@container doc-m3-table-wrap \(max-width:\s*900px\)[\s\S]*?\.doc-m3-table:not\(\.btn-color-matrix\)[\s\S]*?min-width:\s*12rem/,
    );
  });

  it('keeps header labels on one line; does not force color-matrix last column floor', () => {
    expect(css).toMatch(
      /@container doc-m3-table-wrap \(max-width:\s*900px\)[\s\S]*?\.doc-m3-table thead th[\s\S]*?white-space:\s*nowrap/,
    );
    /* Color matrix excluded from last-column prose floor */
    expect(css).toContain(
      '.doc-m3-table:not(.btn-color-matrix) th:last-child:not(:first-child)',
    );
  });

  it('still scrolls on the wrap (k3-scroll chrome + overflow-x)', () => {
    expect(css).toMatch(
      /\.doc-m3-table-wrap,\s*\.doc-table-wrap\s*\{[\s\S]*?overflow-x:\s*auto/,
    );
  });
});
