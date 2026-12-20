/**
 * Dump playground TS sources as JSON for gen-skill-component-refs.mjs.
 * Run via: npx tsx scripts/dump-skill-ref-sources.mjs [out.json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outPath =
  process.argv[2] || path.join(pkgRoot, 'scripts', '.skill-ref-sources.json');

const catalog = await import(pathToFileURL(path.join(pkgRoot, 'playground/catalog.ts')).href);
const usage = await import(
  pathToFileURL(path.join(pkgRoot, 'playground/usage-snippets.ts')).href
);
const tables = await import(pathToFileURL(path.join(pkgRoot, 'playground/doc-tables.ts')).href);
const sections = await import(
  pathToFileURL(path.join(pkgRoot, 'playground/doc-sections.ts')).href
);
const en = JSON.parse(
  fs.readFileSync(path.join(pkgRoot, 'playground/i18n/en.json'), 'utf8'),
);

const { DOC_COMPONENTS } = catalog;
const { USAGE_BY_PAGE } = usage;
const { COMPONENT_API, isDocTableNa } = tables;
const { DOC_SECTIONS, isDocNa } = sections;

/** Serialize DocTableNa / DocNa as `{ na: string }` and keep arrays. */
function serializeApi(api) {
  /** @type {Record<string, Record<string, unknown>>} */
  const out = {};
  for (const [pageId, tablesForPage] of Object.entries(api)) {
    /** @type {Record<string, unknown>} */
    const page = {};
    for (const [key, val] of Object.entries(tablesForPage)) {
      if (isDocTableNa(val)) page[key] = { na: val.na };
      else page[key] = val;
    }
    out[pageId] = page;
  }
  return out;
}

function serializeSections(all) {
  /** @type {Record<string, Record<string, unknown>>} */
  const out = {};
  for (const [pageId, sec] of Object.entries(all)) {
    /** @type {Record<string, unknown>} */
    const page = {};
    for (const [key, val] of Object.entries(sec)) {
      if (isDocNa(val)) page[key] = { na: val.na };
      else page[key] = val;
    }
    out[pageId] = page;
  }
  return out;
}

const payload = {
  generatedAt: new Date().toISOString(),
  components: DOC_COMPONENTS,
  usage: USAGE_BY_PAGE,
  api: serializeApi(COMPONENT_API),
  sections: serializeSections(DOC_SECTIONS),
  en,
};

fs.writeFileSync(outPath, JSON.stringify(payload));
process.stdout.write(`dumped ${DOC_COMPONENTS.length} components → ${outPath}\n`);
