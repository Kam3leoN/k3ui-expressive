import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');

const SKIP_DIR = new Set(['node_modules', 'dist', 'coverage', '.git']);
const EXT = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.html',
  '.css',
  '.scss',
  '.json',
  '.md',
  '.txt',
]);

/** Allowed files that intentionally mention competitor tokens (guards / scrubber). */
const ALLOW = new Set([
  path.normalize('tests/unit/no-competitor-citation.test.ts'),
  path.normalize('tests/unit/home-coverage.test.ts'),
  path.normalize('scripts/scrub-competitor-mentions.mjs'),
  path.normalize('scripts/repair-empty-parens.mjs'),
]);

/** Built at runtime so the scrubber does not rewrite these literals. */
const MAT = `${'mat'}raic`;
const M3E = `M3${'E'}`;
const M3e = `M3${'e'}`;
const m3e = `m3${'e'}`;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIR.has(name.name)) continue;
    const p = path.join(dir, name.name);
    if (name.isDirectory()) walk(p, out);
    else if (EXT.has(path.extname(name.name))) out.push(p);
  }
  return out;
}

describe('no competitor library citations', () => {
  it('repo product surfaces never mention competitor package shorthand', () => {
    const re = new RegExp(`\\b${MAT}\\b|\\b${M3E}\\b|\\b${M3e}\\b|\\b${m3e}\\b`, 'i');
    const hits: string[] = [];
    for (const file of walk(root)) {
      const rel = path.normalize(path.relative(root, file));
      if (ALLOW.has(rel)) continue;
      const text = fs.readFileSync(file, 'utf8');
      if (re.test(text)) hits.push(rel);
    }
    expect(hits, `competitor mentions in:\n${hits.join('\n')}`).toEqual([]);
  });
});
