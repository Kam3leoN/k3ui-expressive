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
    const dts = readFileSync(resolve(pkgRoot, 'ide/global-tags.d.ts'), 'utf8');
    expect(dts).toContain('interface HTMLElementTagNameMap');
    expect(dts).toContain("'k3-button'");
  });

  it('global-tags.d.ts only points at published declarations (dist/types)', () => {
    const dts = readFileSync(resolve(pkgRoot, 'ide/global-tags.d.ts'), 'utf8');
    /* src/ is not in package.json "files" — consumers would get TS2307 per tag. */
    expect(dts).not.toContain("import('../src/");
    const targets = [...dts.matchAll(/import\('\.\.\/dist\/types\/([^']+)\.js'\)/g)].map(
      (m) => m[1],
    );
    expect(targets.length).toBeGreaterThan(100);
    for (const rel of targets) {
      expect(existsSync(resolve(pkgRoot, 'src', `${rel}.ts`)), rel).toBe(true);
    }
  });

  it('type-only subpaths resolve inside published files', () => {
    const pkg = JSON.parse(readFileSync(resolve(pkgRoot, 'package.json'), 'utf8')) as {
      files: string[];
      exports: Record<string, unknown>;
      scripts: Record<string, string>;
    };
    expect(pkg.exports['./events']).toBe('./dist/types/events.d.ts');
    expect(pkg.files).toContain('dist');
    expect(existsSync(resolve(pkgRoot, 'src/events.d.ts'))).toBe(true);
    expect(pkg.scripts.build).toContain('npm run build:types');
  });
});
