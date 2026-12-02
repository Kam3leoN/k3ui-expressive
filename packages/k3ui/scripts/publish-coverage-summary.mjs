/**
 * Copy Vitest json-summary into playground/public for optional badge/docs use.
 * Soft target ≥90% lines on src/components — informational only (does not fail CI).
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const from = resolve(root, 'coverage/coverage-summary.json');
const outDir = resolve(root, 'playground/public');
const to = resolve(outDir, 'coverage-summary.json');

if (!existsSync(from)) {
  console.warn('[coverage] missing coverage/coverage-summary.json — skip publish');
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(from, to);

const summary = JSON.parse(readFileSync(from, 'utf8'));
const total = summary.total ?? {};
const lines = total.lines?.pct;
const soft = 90;
const note =
  typeof lines === 'number' && lines < soft
    ? ` (below soft aim ${soft}% — informational)`
    : '';

const slim = {
  generatedAt: new Date().toISOString(),
  softAimLinesPct: soft,
  total: {
    lines: total.lines ?? null,
    statements: total.statements ?? null,
    functions: total.functions ?? null,
    branches: total.branches ?? null,
  },
};
writeFileSync(to, `${JSON.stringify(slim, null, 2)}\n`);
console.log(`[coverage] wrote ${to} — lines ${lines ?? '?'}%${note}`);
