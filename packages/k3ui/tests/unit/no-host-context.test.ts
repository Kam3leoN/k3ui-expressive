import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SRC_ROOT = join(__dirname, '../../src');

/** Source extensions that may contain Lit CSS / SCSS. */
const SOURCE_EXT = new Set(['.ts', '.js', '.scss', '.css']);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (SOURCE_EXT.has(name.slice(name.lastIndexOf('.')))) out.push(full);
  }
  return out;
}

/**
 * Strip block comments and line comments so `:host-context` mentions in
 * documentation / historical notes do not fail the guard.
 */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

describe('no :host-context in src', () => {
  it('has zero :host-context selectors (Firefox/Safari unsupported)', () => {
    const hits: string[] = [];
    for (const file of walk(SRC_ROOT)) {
      const raw = readFileSync(file, 'utf8');
      const code = stripComments(raw);
      if (code.includes(':host-context')) {
        hits.push(relative(SRC_ROOT, file).replace(/\\/g, '/'));
      }
    }
    expect(hits, `Found :host-context in:\n${hits.join('\n')}`).toEqual([]);
  });
});
