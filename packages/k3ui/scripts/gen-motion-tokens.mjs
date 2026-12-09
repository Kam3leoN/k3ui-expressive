/**
 * Regenerate src/tokens/_motion-springs.scss from springPhysics.
 * Runs the token test in update mode (cross-platform env, no extra dependency).
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const result = spawnSync('npx', ['vitest', 'run', 'tests/unit/motion-spring-tokens.test.ts'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, K3UI_UPDATE_MOTION_TOKENS: '1' },
});
process.exit(result.status ?? 1);
