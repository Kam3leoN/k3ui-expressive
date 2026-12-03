/**
 * Generate playground/published-urls.txt from DOC_HUB_PAGES + DOC_COMPONENTS
 * (+ showcase child hashes). Add-only: existing non-canonical lines are kept.
 *
 *   npx tsx scripts/gen-published-urls.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOC_COMPONENTS,
  DOC_HUB_PAGES,
  PAGE_ID_ALIASES,
} from '../playground/catalog.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'playground/published-urls.txt');

/** Showcase child routes mounted dynamically (not in DOC_COMPONENTS). */
const SHOWCASE_EXTRA = [
  'showcase-pricing',
  'showcase-login',
  'showcase-dialer',
  'showcase-clocks',
  'showcase-pomodoro',
  'showcase-calendar',
  'showcase-todo',
  'showcase-alarms',
  'showcase-widgets',
] as const;

const pages = [
  ...new Set([...DOC_HUB_PAGES, ...DOC_COMPONENTS.map((c) => c.id), ...SHOWCASE_EXTRA]),
].sort();

const aliasKeys = Object.keys(PAGE_ID_ALIASES)
  .filter((k) => !pages.includes(k))
  .sort();

let existingExtra: string[] = [];
try {
  const known = new Set([...pages, ...aliasKeys]);
  existingExtra = readFileSync(outPath, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*$/, '').trim())
    .filter(Boolean)
    .map((l) => l.replace(/^\/#\//, ''))
    .filter((id) => id && !known.has(id))
    .sort();
} catch {
  /* first run */
}

const header = `# Published playground hash routes (add-only).
# One path per line: /#/<page-id>
# New doc / hub / showcase pages MUST be appended (see tests/unit/published-urls.test.ts).
# Do not remove entries — bookmarks and external links keep working via resolvePageId.
# Section order: canonical pages, then PAGE_ID_ALIASES keys, then any hand-kept legacy.
#
`;

const body = [...pages, ...aliasKeys, ...existingExtra]
  .map((id) => `/#/${id}`)
  .join('\n');
writeFileSync(outPath, `${header}${body}\n`, 'utf8');
console.log(
  `Wrote ${pages.length} canonical + ${aliasKeys.length} aliases + ${existingExtra.length} legacy → playground/published-urls.txt`,
);
