/**
 * Usage snippets — structural “executable doc” checks (no Chromium).
 * Tags in HTML must exist in the k3ui/k3ux registries (CEM alone misses k3ux).
 * Playwright e2e mounts the same HTML in Chromium (usage-snippets.spec.ts).
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { catalog as k3uiCatalog } from '../../src/registry/catalog.js';
import { USAGE_BY_PAGE } from '../../playground/usage-snippets.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const cem = JSON.parse(readFileSync(join(root, 'custom-elements.json'), 'utf8')) as {
  modules?: Array<{
    declarations?: Array<{
      tagName?: string;
      events?: Array<{ name?: string }>;
    }>;
  }>;
};

const KNOWN_TAGS = new Set<string>(k3uiCatalog.map((c) => c.tag));
try {
  /* Optional sibling — playground ships k3ux tags in USAGE_BY_PAGE. */
  const ux = require('../../../k3ux/src/registry/catalog.ts') as {
    catalog?: Array<{ tag: string }>;
  };
  for (const c of ux.catalog ?? []) KNOWN_TAGS.add(c.tag);
} catch {
  try {
    const ux = require('@k3ux/registry/catalog.js') as { catalog?: Array<{ tag: string }> };
    for (const c of ux.catalog ?? []) KNOWN_TAGS.add(c.tag);
  } catch {
    /* k3ux not linked */
  }
}

const CEM_EVENTS = new Map<string, Set<string>>();
for (const mod of cem.modules ?? []) {
  for (const decl of mod.declarations ?? []) {
    const tag = decl.tagName;
    if (!tag) continue;
    KNOWN_TAGS.add(tag);
    const ev = new Set<string>();
    for (const e of decl.events ?? []) {
      if (e.name) ev.add(e.name);
    }
    CEM_EVENTS.set(tag, ev);
  }
}

const TAG_RE = /<\/?([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\b/gi;

function tagsInHtml(html: string): string[] {
  const found = new Set<string>();
  const stripped = html.replace(/<!--[\s\S]*?-->/g, '');
  for (const m of stripped.matchAll(TAG_RE)) {
    const tag = m[1]!.toLowerCase();
    if (tag.startsWith('k3-')) found.add(tag);
  }
  return [...found].sort();
}

describe('USAGE_BY_PAGE executable structure', () => {
  it('every components[] tag exists in k3ui/k3ux registries', () => {
    const missing: string[] = [];
    for (const [page, snip] of Object.entries(USAGE_BY_PAGE)) {
      for (const tag of snip.components ?? []) {
        if (!KNOWN_TAGS.has(tag)) missing.push(`${page}: ${tag}`);
      }
    }
    expect(missing, missing.join('\n')).toEqual([]);
  });

  it('every <k3-*> in HTML is a real custom element (no phantom k3-tab etc.)', () => {
    const missing: string[] = [];
    for (const [page, snip] of Object.entries(USAGE_BY_PAGE)) {
      for (const tag of tagsInHtml(snip.html ?? '')) {
        if (!KNOWN_TAGS.has(tag)) missing.push(`${page}: <${tag}> in html`);
      }
    }
    expect(missing, missing.join('\n')).toEqual([]);
  });

  it('components[] covers every k3-* tag used in html', () => {
    const gaps: string[] = [];
    for (const [page, snip] of Object.entries(USAGE_BY_PAGE)) {
      const listed = new Set((snip.components ?? []).map((t) => t.toLowerCase()));
      for (const tag of tagsInHtml(snip.html ?? '')) {
        if (!listed.has(tag)) gaps.push(`${page}: html has <${tag}> but components[] omits it`);
      }
    }
    expect(gaps, gaps.join('\n')).toEqual([]);
  });

  it('tabs snippet uses labels= API (not phantom <k3-tab>)', () => {
    const snip = USAGE_BY_PAGE.tabs!;
    expect(snip.components).toEqual(['k3-tabs']);
    expect(snip.html).toMatch(/labels=/);
    expect(snip.html).not.toMatch(/<k3-tab\b/);
  });

  it('text-field snippet documents multiline and field groups', () => {
    const snip = USAGE_BY_PAGE['text-field']!;
    expect(snip.components).toContain('k3-text-field');
    expect(snip.components).toContain('k3-field-group');
    expect(snip.html).toContain('multiline');
    expect(snip.html).toContain('k3-field-group');
    expect(USAGE_BY_PAGE['form-field']).toBeUndefined();
    expect(USAGE_BY_PAGE['field-group']).toBeUndefined();
    expect(tagsInHtml(snip.html).every((t) => KNOWN_TAGS.has(t))).toBe(true);
  });

  it('documented k3-* events in snippets (data-events) exist on CEM when declared', () => {
    const bad: string[] = [];
    for (const [page, snip] of Object.entries(USAGE_BY_PAGE)) {
      const html = snip.html ?? '';
      const primary = snip.components?.[0];
      if (!primary) continue;
      const known = CEM_EVENTS.get(primary) ?? new Set();
      for (const m of html.matchAll(/\bon(k3-[\w-]+)=/gi)) {
        const name = m[1]!.toLowerCase();
        if (known.size && !known.has(name)) {
          bad.push(`${page}: ${primary} has no CEM event ${name}`);
        }
      }
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });
});
