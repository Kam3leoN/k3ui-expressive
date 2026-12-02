/**
 * Run Vitest with coverage, then always publish coverage-summary.json
 * (even when some unit tests fail — CI uses continue-on-error).
 */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vitest = spawnSync('npx', ['vitest', 'run', '--coverage', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  shell: true,
  env: process.env,
});

spawnSync(process.execPath, [resolve(root, 'scripts/publish-coverage-summary.mjs')], {
  cwd: root,
  stdio: 'inherit',
  env: process.env,
});

process.exit(vitest.status === null ? 1 : vitest.status);
