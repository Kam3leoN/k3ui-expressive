import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allTags } from '../../src/registry/catalog.js';

const pkgRoot = resolve(__dirname, '../..');

describe('gen:ide outputs', () => {
  it('ide/components-index.json lists every catalog tag', () => {
    const indexPath = resolve(pkgRoot, 'ide/components-index.json');
    expect(existsSync(indexPath)).toBe(true);
    const index = JSON.parse(readFileSync(indexPath, 'utf8')) as {
      components: { tag: string }[];
    };
    const tags = new Set(index.components.map((c) => c.tag));
    for (const tag of allTags) {
      expect(tags.has(tag)).toBe(true);
    }
  });

  it('global-tags.d.ts declares HTMLElementTagNameMap entries', () => {
    const dts = readFileSync(resolve(pkgRoot, 'src/global-tags.d.ts'), 'utf8');
    expect(dts).toContain('interface HTMLElementTagNameMap');
    expect(dts).toContain("'k3-button'");
  });
});