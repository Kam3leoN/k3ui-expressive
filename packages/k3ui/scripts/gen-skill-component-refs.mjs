/**
 * Generate agent skill component references from CEM + playground catalog/docs.
 *
 *   node scripts/gen-skill-component-refs.mjs           # write markdown
 *   node scripts/gen-skill-component-refs.mjs --check   # exit 1 if drift
 *
 * Sources: custom-elements.json, playground/{catalog,doc-tables,usage-snippets,doc-sections,i18n}.
 * Output:  skills/k3ui/references/components.md + skills/k3ui/references/components/*.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkMode = process.argv.includes('--check');
const GENERATED_BANNER =
  '<!-- GENERATED — do not edit; npm run skills:gen -->\n';
const DOCS_BASE = 'https://k3ui-expressive.vercel.app/#';
const SKIP_CATEGORIES = new Set(['Layout', 'Helpers', 'Styles', 'Resources']);

/** Catalog category → references/components/<file>.md */
const CATEGORY_FILE = {
  Buttons: 'actions',
  Actions: 'actions',
  Inputs: 'inputs',
  Feedback: 'feedback',
  Containment: 'containment',
  Navigation: 'navigation',
  Animation: 'media-and-ux',
  Utilities: 'media-and-ux',
};

/** Page ids that live under pickers.md even if catalog category is Inputs. */
const PICKER_PAGE_IDS = new Set([
  'date-picker',
  'time-picker',
  'color-picker',
  'scroll-picker',
  'month-picker',
  'year-picker',
]);

const FILE_META = {
  actions: {
    title: 'Actions',
    blurb: 'Buttons, FAB family, chips used as actions, ripple.',
  },
  inputs: {
    title: 'Inputs',
    blurb: 'Form controls, selection, text fields, sliders (non-picker).',
  },
  pickers: {
    title: 'Pickers',
    blurb: 'Date, time, color, and scroll pickers.',
  },
  feedback: {
    title: 'Feedback',
    blurb: 'Snackbars, toasts, progress, tooltips, banners, status.',
  },
  containment: {
    title: 'Containment',
    blurb: 'Cards, dialogs, sheets, lists, menus, tables, media containers.',
  },
  navigation: {
    title: 'Navigation',
    blurb: 'App bars, rails, drawers, tabs, breadcrumbs, steppers.',
  },
  'media-and-ux': {
    title: 'Media & UX',
    blurb: 'Animation, utilities, and UX extras (`@kam3leon/k3ui/ux`).',
  },
};

/**
 * @param {string} category
 * @param {string} pageId
 * @param {{ product?: string }} entry
 */
function refFileFor(category, pageId, entry) {
  if (PICKER_PAGE_IDS.has(pageId)) return 'pickers';
  if (entry.product === 'k3ux') return 'media-and-ux';
  return CATEGORY_FILE[category] ?? null;
}

/**
 * @param {{ modules?: Array<Record<string, unknown>> }} manifest
 * @returns {Map<string, Record<string, unknown>>}
 */
function indexCem(manifest) {
  /** @type {Map<string, Record<string, unknown>>} */
  const byTag = new Map();
  for (const mod of manifest.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      if (!decl.customElement || !decl.tagName) continue;
      byTag.set(String(decl.tagName), decl);
    }
  }
  return byTag;
}

/**
 * Dump playground TS modules via tsx → temp JSON.
 * @returns {{
 *   components: Array<{ id: string, category: string, title: string, titleKey: string, blurbKey: string, product?: string, custom?: boolean }>,
 *   usage: Record<string, { components: string[], html: string, css?: string, jsExtra?: string }>,
 *   api: Record<string, Record<string, unknown>>,
 *   sections: Record<string, Record<string, unknown>>,
 *   en: Record<string, string>,
 * }}
 */
function loadPlaygroundSources() {
  const dumpScript = path.join(pkgRoot, 'scripts', 'dump-skill-ref-sources.mjs');
  const outFile = path.join(pkgRoot, 'scripts', '.skill-ref-sources.json');
  const result = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['--yes', 'tsx', dumpScript, outFile],
    {
      cwd: pkgRoot,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      shell: process.platform === 'win32',
    },
  );
  if (result.status !== 0) {
    const err = result.stderr || result.stdout || 'tsx dump failed';
    throw new Error(`dump-skill-ref-sources failed:\n${err}`);
  }
  const raw = fs.readFileSync(outFile, 'utf8');
  try {
    fs.unlinkSync(outFile);
  } catch {
    /* ignore */
  }
  return JSON.parse(raw);
}

/** @param {string} s */
function escCell(s) {
  return String(s ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\n+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

/**
 * @param {string[]} headers
 * @param {string[][]} rows
 */
function mdTable(headers, rows) {
  if (!rows.length) return '_None._\n';
  const head = `| ${headers.join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows
    .map((r) => `| ${headers.map((_, i) => escCell(r[i] ?? '')).join(' | ')} |`)
    .join('\n');
  return `${head}\n${sep}\n${body}\n`;
}

/**
 * @param {Record<string, unknown> | undefined} decl
 */
function cemAttrRows(decl) {
  const attrs = /** @type {Array<Record<string, unknown>>} */ (decl?.attributes ?? []);
  return attrs.map((a) => [
    String(a.name ?? ''),
    String(/** @type {{ text?: string }} */ (a.type)?.text ?? ''),
    String(a.default ?? ''),
    String(a.description ?? ''),
  ]);
}

/**
 * @param {Record<string, unknown> | undefined} decl
 */
function cemEventRows(decl) {
  const events = /** @type {Array<Record<string, unknown>>} */ (decl?.events ?? []);
  return events.map((e) => [
    String(e.name ?? ''),
    String(/** @type {{ text?: string }} */ (e.type)?.text ?? '—'),
    String(e.description ?? ''),
  ]);
}

/**
 * @param {Record<string, unknown> | undefined} decl
 */
function cemSlotRows(decl) {
  const slots = /** @type {Array<Record<string, unknown>>} */ (decl?.slots ?? []);
  return slots.map((s) => [
    s.name ? String(s.name) : '(default)',
    String(s.description ?? ''),
  ]);
}

/**
 * @param {Record<string, unknown> | undefined} decl
 */
function cemPartRows(decl) {
  const parts = /** @type {Array<Record<string, unknown>>} */ (decl?.cssParts ?? []);
  return parts.map((p) => [String(p.name ?? ''), String(p.description ?? '')]);
}

/**
 * Prefer curated COMPONENT_API rows; fall back to CEM.
 * @param {unknown} curated
 * @param {string[][]} fallback
 * @param {number} minCols
 */
function resolveRows(curated, fallback, minCols) {
  if (curated && typeof curated === 'object' && 'na' in curated) {
    return { na: String(/** @type {{ na: string }} */ (curated).na) };
  }
  if (Array.isArray(curated) && curated.length) {
    return {
      rows: curated.map((r) => {
        const row = Array.isArray(r) ? r.map(String) : [String(r)];
        while (row.length < minCols) row.push('');
        return row;
      }),
    };
  }
  return { rows: fallback };
}

/**
 * @param {unknown} prose
 * @param {Record<string, string>} en
 */
function resolveProse(prose, en) {
  if (prose == null) return '';
  if (typeof prose === 'object' && prose && 'na' in prose) {
    return `_N/A — ${String(/** @type {{ na: string }} */ (prose).na)}_`;
  }
  if (typeof prose === 'string') {
    if (prose.startsWith('doc.') && en[prose]) return en[prose];
    return prose;
  }
  if (Array.isArray(prose)) {
    return mdTable(
      prose[0]?.length === 2 ? ['Key', 'Action'] : ['Token', 'Value', 'Notes'],
      prose.map((r) => (Array.isArray(r) ? r.map(String) : [String(r)])),
    );
  }
  return '';
}

/**
 * Known agent gotchas (short). Keyed by page id.
 * @type {Record<string, string[]>}
 */
const NOTES_BY_PAGE = {
  tooltip: [
    'Open tip must use top-layer (`popover`) or `position: fixed` — never clipped by `overflow: hidden` ancestors (dialogs, cards, scrollports).',
  ],
  fab: [
    'Icon-only FAB sizes: `default` · `medium` · `large` (not the xs–xl ladder). `size="small"` is deprecated.',
  ],
  'fab-extended': [
    'Extended FAB sizes: `small` · `medium` · `large` (40 / 56 / 96) — separate from icon-only FAB.',
  ],
  buttons: [
    'Size API: `xs` · `sm` · `md` · `lg` · `xl` only — never invent `xxs` / `xxl`.',
  ],
};

/**
 * @param {object} opts
 */
function renderComponentSection(opts) {
  const {
    entry,
    tags,
    cemByTag,
    usage,
    api,
    sections,
    en,
    partial,
  } = opts;

  const title = entry.title || entry.id;
  const primaryTag = tags[0] || `k3-${entry.id}`;
  const blurb =
    en[entry.blurbKey] ||
    (cemByTag.get(primaryTag)?.description
      ? String(cemByTag.get(primaryTag).description).split('\n')[0]
      : '');

  const tagList = tags.length ? tags.map((t) => `\`${t}\``).join(', ') : `\`${primaryTag}\``;
  const lines = [];
  lines.push(`## ${title} (\`${primaryTag}\`)`);
  lines.push('');
  if (partial) {
    lines.push('_Partial — CEM only (no curated COMPONENT_API / usage)._');
    lines.push('');
  }
  if (blurb) {
    lines.push(blurb.trim());
    lines.push('');
  }
  lines.push(`- Tags: ${tagList}`);
  lines.push(
    `- Import: \`import '@kam3leon/k3ui/components/${primaryTag}'\` (or \`K3UI.init({ components: 'auto' })\` / lazy / pack)`,
  );
  if (entry.product === 'k3ux') {
    lines.push(`- UX catalog: \`@kam3leon/k3ui/ux\` (same package — not a separate \`k3ux\` npm)`);
  }
  lines.push(`- Docs: ${DOCS_BASE}/${entry.id}`);
  lines.push('');

  if (usage?.html) {
    lines.push('### Usage');
    lines.push('');
    lines.push('```html');
    lines.push(usage.html.trim());
    lines.push('```');
    lines.push('');
    if (usage.jsExtra?.trim()) {
      lines.push('```js');
      lines.push(usage.jsExtra.trim());
      lines.push('```');
      lines.push('');
    }
  }

  const curated = api?.[entry.id] ?? {};
  const primaryDecl = cemByTag.get(primaryTag);

  const props = resolveRows(curated.properties, cemAttrRows(primaryDecl), 4);
  lines.push('### Attributes / Properties');
  lines.push('');
  if (props.na) lines.push(`_${props.na}_`);
  else lines.push(mdTable(['Name', 'Type', 'Default', 'Description'], props.rows));
  lines.push('');

  if (curated.methods && !('na' in /** @type {object} */ (curated.methods))) {
    const methods = /** @type {string[][]} */ (curated.methods);
    if (methods.length) {
      lines.push('### Methods');
      lines.push('');
      lines.push(mdTable(['Name', 'Signature', 'Description'], methods));
      lines.push('');
    }
  }

  const events = resolveRows(curated.events, cemEventRows(primaryDecl), 3);
  lines.push('### Events');
  lines.push('');
  if (events.na) lines.push(`_${events.na}_`);
  else lines.push(mdTable(['Name', 'Detail', 'Description'], events.rows));
  lines.push('');

  const slots = resolveRows(curated.slots, cemSlotRows(primaryDecl), 2);
  lines.push('### Slots');
  lines.push('');
  if (slots.na) lines.push(`_${slots.na}_`);
  else lines.push(mdTable(['Name', 'Description'], slots.rows));
  lines.push('');

  const parts = resolveRows(curated['css-parts'], cemPartRows(primaryDecl), 2);
  lines.push('### CSS parts');
  lines.push('');
  if (parts.na) lines.push(`_${parts.na}_`);
  else lines.push(mdTable(['Name', 'Description'], parts.rows));
  lines.push('');

  /* Extra tags on the same page (child CEs) — short CEM dump */
  const extraTags = tags.slice(1).filter((t) => cemByTag.has(t));
  if (extraTags.length) {
    lines.push('### Related tags');
    lines.push('');
    for (const tag of extraTags) {
      const d = cemByTag.get(tag);
      const desc = String(d?.description ?? '')
        .split('\n')[0]
        .trim();
      lines.push(`- \`${tag}\`${desc ? ` — ${desc}` : ''}`);
    }
    lines.push('');
  }

  const sec = sections?.[entry.id];
  if (sec) {
    const a11y = resolveProse(sec.a11y, en);
    const focus = resolveProse(sec.focus, en);
    const keyboard = resolveProse(sec.keyboard, en);
    if (a11y || focus || keyboard) {
      lines.push('### Accessibility');
      lines.push('');
      if (a11y) {
        lines.push(a11y);
        lines.push('');
      }
      if (focus) {
        lines.push('**Focus**');
        lines.push('');
        lines.push(focus);
        lines.push('');
      }
      if (keyboard) {
        lines.push('**Keyboard**');
        lines.push('');
        lines.push(typeof keyboard === 'string' && keyboard.startsWith('|') ? keyboard : keyboard);
        lines.push('');
      }
    }
  }

  const notes = NOTES_BY_PAGE[entry.id];
  if (notes?.length) {
    lines.push('### Notes');
    lines.push('');
    for (const n of notes) lines.push(`- ${n}`);
    lines.push('');
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

/**
 * @param {string} content
 * @param {string} filePath
 */
function writeOrCheck(content, filePath) {
  const normalized = content.replace(/\r\n/g, '\n');
  if (checkMode) {
    if (!fs.existsSync(filePath)) {
      console.error(`[skills:gen --check] missing ${path.relative(pkgRoot, filePath)}`);
      return false;
    }
    const existing = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
    if (existing !== normalized) {
      console.error(`[skills:gen --check] drift: ${path.relative(pkgRoot, filePath)}`);
      return false;
    }
    return true;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, normalized, 'utf8');
  return true;
}

function main() {
  const cemPath = path.join(pkgRoot, 'custom-elements.json');
  if (!fs.existsSync(cemPath)) {
    throw new Error('custom-elements.json missing — run npm run manifest first');
  }
  const cem = JSON.parse(fs.readFileSync(cemPath, 'utf8'));
  const cemByTag = indexCem(cem);
  const sources = loadPlaygroundSources();
  const { components, usage, api, sections, en } = sources;

  /** @type {Map<string, typeof components>} */
  const byFile = new Map();
  for (const key of Object.keys(FILE_META)) byFile.set(key, []);

  const included = [];
  for (const entry of components) {
    if (SKIP_CATEGORIES.has(entry.category)) continue;
    const file = refFileFor(entry.category, entry.id, entry);
    if (!file) {
      console.warn(`[skills:gen] skip unmapped category ${entry.category} (${entry.id})`);
      continue;
    }
    byFile.get(file).push(entry);
    included.push({ entry, file });
  }

  /* Stable order: title alpha within each file */
  for (const list of byFile.values()) {
    list.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  }

  const refsDir = path.join(pkgRoot, 'skills/k3ui/references');
  const compsDir = path.join(refsDir, 'components');
  let ok = true;

  /** Index */
  const indexLines = [
    GENERATED_BANNER,
    '# Component references',
    '',
    'Generated from CEM + playground catalog. **Load only the category file** for the tag you need — do not ingest every file.',
    '',
    `| Category | File | Pages |`,
    `| --- | --- | --- |`,
  ];

  for (const [file, meta] of Object.entries(FILE_META)) {
    const list = byFile.get(file) ?? [];
    indexLines.push(
      `| ${meta.title} | [components/${file}.md](components/${file}.md) | ${list.length} |`,
    );
  }
  indexLines.push('');
  indexLines.push('## Pages');
  indexLines.push('');
  for (const { entry, file } of included.sort(
    (a, b) => a.entry.title.localeCompare(b.entry.title) || a.entry.id.localeCompare(b.entry.id),
  )) {
    const tags = usage[entry.id]?.components ?? [];
    const primary = tags[0] || `k3-${entry.id}`;
    indexLines.push(
      `- [${entry.title}](components/${file}.md#${slugAnchor(entry.title, primary)}) — \`${primary}\` · \`#/${entry.id}\``,
    );
  }
  indexLines.push('');
  ok = writeOrCheck(indexLines.join('\n'), path.join(refsDir, 'components.md')) && ok;

  /* Per-category files */
  for (const [file, meta] of Object.entries(FILE_META)) {
    const list = byFile.get(file) ?? [];
    const parts = [
      GENERATED_BANNER,
      `# ${meta.title}`,
      '',
      meta.blurb,
      '',
      `Index: [components.md](../components.md)`,
      '',
    ];

    for (const entry of list) {
      const tags = usage[entry.id]?.components?.length
        ? usage[entry.id].components
        : guessTags(entry.id, cemByTag);
      const hasApi = Boolean(api[entry.id]);
      const hasUsage = Boolean(usage[entry.id]);
      const partial = !hasApi && !hasUsage;
      parts.push(
        renderComponentSection({
          entry,
          tags,
          cemByTag,
          usage: usage[entry.id],
          api,
          sections,
          en,
          partial,
        }),
      );
      parts.push('');
    }

    ok =
      writeOrCheck(parts.join('\n').replace(/\n{3,}/g, '\n\n'), path.join(compsDir, `${file}.md`)) &&
      ok;
  }

  /* Stub components.md at skill root → points to generated index */
  const stub = `${GENERATED_BANNER}
# k3ui — component catalog

API detail lives in the **generated** references (do not hand-edit):

→ **[references/components.md](references/components.md)**

Load only the category file for the tag you need (Actions, Inputs, Pickers, Feedback, Containment, Navigation, Media & UX).

UX extras ship in \`@kam3leon/k3ui\` (\`components: 'auto'\` or \`@kam3leon/k3ui/ux\`) — there is no separate \`k3ux\` product package for agents.
`;
  ok = writeOrCheck(stub, path.join(pkgRoot, 'skills/k3ui/components.md')) && ok;

  if (checkMode) {
    if (!ok) {
      console.error('[skills:gen --check] FAILED — run npm run skills:gen');
      process.exit(1);
    }
    console.log(`[skills:gen --check] OK (${included.length} pages)`);
    return;
  }

  console.log(
    `[skills:gen] wrote references for ${included.length} pages → skills/k3ui/references/`,
  );

  /* Best-effort Cursor mirror when the monorepo .cursor/skills tree exists. */
  const syncScript = path.join(pkgRoot, 'scripts/sync-skills-to-cursor.mjs');
  const cursorSkills = path.resolve(pkgRoot, '../../.cursor/skills');
  if (fs.existsSync(syncScript) && fs.existsSync(cursorSkills)) {
    const sync = spawnSync(process.execPath, [syncScript], {
      cwd: pkgRoot,
      encoding: 'utf8',
    });
    if (sync.stdout) process.stdout.write(sync.stdout);
    if (sync.status !== 0) {
      console.warn('[skills:gen] sync-cursor warning:', sync.stderr || sync.status);
    }
  }
}

/**
 * GitHub/commonmark-ish anchor from heading text.
 * @param {string} title
 * @param {string} tag
 */
function slugAnchor(title, tag) {
  const raw = `${title} (${tag})`.toLowerCase();
  return raw
    .replace(/[`*]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
}

/**
 * @param {string} pageId
 * @param {Map<string, Record<string, unknown>>} cemByTag
 */
function guessTags(pageId, cemByTag) {
  const candidates = [`k3-${pageId}`, `k3-${pageId.replace(/s$/, '')}`];
  /* buttons → k3-button */
  if (pageId === 'buttons') candidates.unshift('k3-button');
  if (pageId === 'buttons-icon') candidates.unshift('k3-icon-button');
  if (pageId === 'buttons-split') candidates.unshift('k3-split-button');
  if (pageId.startsWith('buttons-')) {
    candidates.unshift(`k3-button-${pageId.slice('buttons-'.length)}`);
  }
  const found = candidates.filter((t) => cemByTag.has(t));
  return found.length ? [...new Set(found)] : candidates.slice(0, 1);
}

main();
