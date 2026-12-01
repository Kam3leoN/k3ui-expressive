/**
 * Pre-bundle Lit (+ subpaths used by k3ui) for the browser Pack Builder.
 * Lazy chunks externalize `lit`; the in-browser Rollup needs these files so a
 * downloaded k3ui.custom.js is self-contained (no bare `import 'lit'` left).
 *
 *   node scripts/build-pack-lit.mjs
 *   → dist/pack-lit/*.js + dist/pack-lit/manifest.json
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist', 'pack-lit');
const require = createRequire(import.meta.url);

/** Specifiers k3ui source imports (keep in sync with `rg "from 'lit" src`). */
export const LIT_PACK_ENTRIES = [
  'lit',
  'lit/decorators.js',
  'lit/directives/class-map.js',
  'lit/directives/if-defined.js',
  'lit/directives/repeat.js',
  'lit/directives/style-map.js',
  'lit/directives/unsafe-html.js',
];

/** Safe out name: `lit/decorators.js` → `lit-decorators.js`. */
export function litEntryFileName(specifier) {
  if (specifier === 'lit') return 'lit.js';
  return `${specifier.replace(/^lit\//, 'lit-').replace(/\//g, '-')}`;
}

export async function buildPackLit(dest = outDir) {
  mkdirSync(dest, { recursive: true });
  const entryPoints = Object.fromEntries(
    LIT_PACK_ENTRIES.map((spec) => [litEntryFileName(spec).replace(/\.js$/, ''), require.resolve(spec)]),
  );
  const result = await build({
    absWorkingDir: root,
    entryPoints,
    bundle: true,
    format: 'esm',
    splitting: true,
    platform: 'browser',
    target: 'es2022',
    outdir: dest,
    entryNames: '[name]',
    chunkNames: 'chunk-[hash]',
    write: true,
    logLevel: 'silent',
    // Preserve export names used across entry points (decorators, html, css…).
    mainFields: ['module', 'browser', 'main'],
    conditions: ['import', 'module', 'browser', 'default'],
  });
  const manifest = Object.fromEntries(
    LIT_PACK_ENTRIES.map((spec) => [spec, litEntryFileName(spec)]),
  );
  writeFileSync(join(dest, 'manifest.json'), `${JSON.stringify({ version: 1, entries: manifest }, null, 2)}\n`);
  return { dest, manifest, result };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { dest, manifest } = await buildPackLit();
  console.log(
    `pack-lit → ${relative(root, dest)} (${Object.keys(manifest).length} entries)`,
  );
}
