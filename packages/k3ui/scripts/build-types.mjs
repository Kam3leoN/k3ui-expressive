/**
 * Per-module type declarations → dist/types/ (mirrors src/).
 *
 * The rolled-up `dist/k3ui.d.ts` only carries what `src/index.ts` exports, so
 * the component classes behind `ide/global-tags.d.ts` (HTMLElementTagNameMap)
 * and the type-only `./events` subpath need their own shipped declarations —
 * `src/` is not part of the published package.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const outDir = join(root, 'dist', 'types');
const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');

rmSync(outDir, { recursive: true, force: true });
const run = spawnSync(process.execPath, [tsc, '-p', 'tsconfig.build.json'], {
  cwd: root,
  stdio: 'inherit',
});
if (run.status !== 0) {
  console.error('build:types — tsc failed');
  process.exit(run.status ?? 1);
}

/* Hand-written .d.ts sources are not copied by tsc. */
copyFileSync(join(root, 'src', 'events.d.ts'), join(outDir, 'events.d.ts'));
console.log('build:types — dist/types/ written');
