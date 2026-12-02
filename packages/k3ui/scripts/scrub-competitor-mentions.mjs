/**
 * Remove competitor library shorthand (M3E / matraic) from product surfaces.
 * Only text substitutions — never strip `()` or alter code structure.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SKIP = new Set(['node_modules', 'dist', 'coverage', '.git']);
const EXT = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.html',
  '.css',
  '.scss',
  '.json',
  '.md',
  '.txt',
  '.yml',
  '.yaml',
]);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(name.name)) continue;
    const p = path.join(dir, name.name);
    if (name.isDirectory()) walk(p, out);
    else if (EXT.has(path.extname(name.name))) out.push(p);
  }
  return out;
}

function scrub(text) {
  let s = text;
  const before = s;

  s = s.replace(/@matraic\/[a-z0-9._-]*/gi, 'Material 3 Expressive');
  s = s.replace(/\bmatraic\b/gi, 'Material 3 Expressive');
  s = s.replace(/\[`?m3e[-_][a-z0-9_-]+`?\]\([^)]+\)/gi, 'Material 3');
  s = s.replace(/`m3e[-_][a-z0-9_-]+`/gi, 'Material 3');
  s = s.replace(/\bm3e[-_][a-z0-9_-]+\b/gi, 'Material 3');

  s = s.replace(/\bGoogle\s+M3[Ee]\b/g, 'Material 3 Expressive');
  s = s.replace(/\bM3\s*\/\s*M3[Ee]\b/g, 'Material 3 Expressive');
  s = s.replace(/\(\s*M3[Ee]\s*\)/g, '');
  s = s.replace(/\bM3[Ee]\s*[—–-]\s*/g, '');
  s = s.replace(/\bM3[Ee]\b/g, 'Material 3 Expressive');
  s = s.replace(/\bm3e\b/gi, 'Material 3 Expressive');

  return { text: s, changed: s !== before };
}

const files = walk(root);
let n = 0;
for (const file of files) {
  if (file.endsWith('scrub-competitor-mentions.mjs')) continue;
  if (file.endsWith('no-competitor-citation.test.ts')) continue;
  if (file.endsWith('home-coverage.test.ts')) continue;
  if (file.endsWith('repair-empty-parens.mjs')) continue;
  const raw = fs.readFileSync(file, 'utf8');
  if (!/m3e|matraic/i.test(raw)) continue;
  const { text, changed } = scrub(raw);
  if (!changed) continue;
  fs.writeFileSync(file, text);
  n++;
  console.log('scrubbed', path.relative(root, file));
}

console.log(`done — ${n} files`);

try {
  execSync('npm run manifest', { cwd: root, stdio: 'inherit' });
  execSync('npm run gen:ide', { cwd: root, stdio: 'inherit' });
} catch {
  console.warn('manifest/gen:ide failed — run manually if needed');
}
