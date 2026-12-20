/**
 * Mirror packages/k3ui/skills/k3ui → .cursor/skills/k3ui (monorepo agent discovery).
 * Source of truth remains the package skills folder.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(pkgRoot, '../..');
const src = path.join(pkgRoot, 'skills/k3ui');
const dest = path.join(repoRoot, '.cursor/skills/k3ui');

/**
 * @param {string} from
 * @param {string} to
 */
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, entry.name);
    const d = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

/**
 * Remove files/dirs in `to` that are not present under `from` (except keep unknowns? — full mirror).
 * @param {string} from
 * @param {string} to
 */
function pruneExtra(from, to) {
  if (!fs.existsSync(to)) return;
  for (const entry of fs.readdirSync(to, { withFileTypes: true })) {
    const s = path.join(from, entry.name);
    const d = path.join(to, entry.name);
    if (!fs.existsSync(s)) {
      fs.rmSync(d, { recursive: true, force: true });
      continue;
    }
    if (entry.isDirectory()) pruneExtra(s, d);
  }
}

if (!fs.existsSync(src)) {
  console.error(`[skills:sync-cursor] missing source ${src}`);
  process.exit(1);
}

const cursorSkills = path.join(repoRoot, '.cursor/skills');
if (!fs.existsSync(cursorSkills) && process.env.CI) {
  console.log('[skills:sync-cursor] skip — no .cursor/skills (CI)');
  process.exit(0);
}

fs.mkdirSync(path.dirname(dest), { recursive: true });
pruneExtra(src, dest);
copyDir(src, dest);
console.log(`[skills:sync-cursor] ${path.relative(repoRoot, src)} → ${path.relative(repoRoot, dest)}`);
