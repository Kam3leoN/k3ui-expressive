#!/usr/bin/env node
/**
 * Watch @material/material-color-utilities for newer publishes than the pin
 * in packages/k3ui/package.json.
 *
 * Exit 0 — up to date (or only patch within the same caret range, already installable).
 * Exit 2 — a newer version exists on npm (tell the maintainer to bump + retest theme).
 * Exit 1 — network / parse error.
 *
 * Usage: npm run check:mcu
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PKG = path.join(ROOT, 'packages/k3ui/package.json');
const NAME = '@material/material-color-utilities';

function parseSemver(raw) {
  const m = String(raw).trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  if (!m) return null;
  return { major: +m[1], minor: +m[2], patch: +m[3], text: `${m[1]}.${m[2]}.${m[3]}` };
}

function cmp(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

function pinnedRange() {
  const pkg = JSON.parse(fs.readFileSync(PKG, 'utf8'));
  const range = pkg.dependencies?.[NAME];
  if (!range) throw new Error(`${NAME} missing from packages/k3ui/package.json dependencies`);
  const ver = parseSemver(range.replace(/^[\^~>=<\s]+/, ''));
  if (!ver) throw new Error(`Cannot parse MCU pin from "${range}"`);
  return { range, ver };
}

function npmView(field) {
  const r = spawnSync('npm', ['view', NAME, field, '--json'], {
    encoding: 'utf8',
    shell: true,
  });
  if (r.status !== 0) {
    throw new Error((r.stderr || r.stdout || 'npm view failed').trim());
  }
  return JSON.parse(r.stdout);
}

function main() {
  const { range, ver: pinned } = pinnedRange();
  const latestRaw = npmView('version');
  const latest = parseSemver(latestRaw);
  if (!latest) throw new Error(`Bad npm version: ${latestRaw}`);

  console.log(`${NAME}`);
  console.log(`  pin     ${range}  (parsed ${pinned.text})`);
  console.log(`  latest  ${latest.text}`);

  if (cmp(latest, pinned) <= 0) {
    console.log('  status  OK — no newer MCU on npm');
    process.exit(0);
  }

  /* Peek for CMF / 2026 in the published package (best-effort). */
  let notes = '';
  try {
    const files = npmView('dist.tarball');
    notes = `\n  tarball  ${files}`;
  } catch {
    /* ignore */
  }

  console.log('  status  UPDATE AVAILABLE');
  console.log('');
  console.log('Action:');
  console.log(`  1. Bump ${NAME} in packages/k3ui (+ k3ux) package.json`);
  console.log('  2. npm install && npm test -w @kam3leon/k3ui');
  console.log('  3. Re-check theme 2025/2021; if MCU ships Spec 2026 / SchemeCmf, restore CMF UI');
  if (notes) console.log(notes);
  process.exit(2);
}

try {
  main();
} catch (err) {
  console.error(String(err?.message || err));
  process.exit(1);
}
