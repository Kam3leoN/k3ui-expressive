/**
 * Guard: every playground catalog page (excl. Layout/Helpers/Styles/Resources)
 * has a generated `## Title (\`tag\`)` section in its category skill ref file.
 * Also asserts the GENERATED banner and deterministic skills:check when CEM exists.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { DOC_COMPONENTS } from '../../playground/catalog.js';
import { USAGE_BY_PAGE } from '../../playground/usage-snippets.js';

const root = process.cwd();
const refsRoot = path.join(root, 'skills/k3ui/references');
const SKIP = new Set(['Layout', 'Helpers', 'Styles', 'Resources']);

const CATEGORY_FILE: Record<string, string> = {
  Buttons: 'actions',
  Actions: 'actions',
  Inputs: 'inputs',
  Feedback: 'feedback',
  Containment: 'containment',
  Navigation: 'navigation',
  Animation: 'media-and-ux',
  Utilities: 'media-and-ux',
};

const PICKER_PAGE_IDS = new Set([
  'date-picker',
  'time-picker',
  'color-picker',
  'scroll-picker',
  'month-picker',
  'year-picker',
]);

const FILE_KEYS = [
  'actions',
  'inputs',
  'pickers',
  'feedback',
  'containment',
  'navigation',
  'media-and-ux',
] as const;

function refFileFor(
  category: string,
  pageId: string,
  product?: string,
): string | null {
  if (PICKER_PAGE_IDS.has(pageId)) return 'pickers';
  if (product === 'k3ux') return 'media-and-ux';
  return CATEGORY_FILE[category] ?? null;
}

function primaryTag(pageId: string): string {
  const fromUsage = USAGE_BY_PAGE[pageId]?.components?.[0];
  if (fromUsage) return fromUsage;
  if (pageId === 'buttons') return 'k3-button';
  if (pageId === 'buttons-icon') return 'k3-icon-button';
  if (pageId === 'buttons-split') return 'k3-split-button';
  if (pageId.startsWith('buttons-')) return `k3-button-${pageId.slice('buttons-'.length)}`;
  return `k3-${pageId}`;
}

function headingRe(title: string, tag: string): RegExp {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^## ${esc(title)} \\(\`${esc(tag)}\`\\)\\s*$`, 'm');
}

describe('skill component references', () => {
  it('ships index + every category file with GENERATED banner', () => {
    const index = path.join(refsRoot, 'components.md');
    expect(fs.existsSync(index)).toBe(true);
    const indexText = fs.readFileSync(index, 'utf8');
    expect(indexText.startsWith('<!-- GENERATED')).toBe(true);

    for (const key of FILE_KEYS) {
      const file = path.join(refsRoot, 'components', `${key}.md`);
      expect(fs.existsSync(file), file).toBe(true);
      expect(fs.readFileSync(file, 'utf8').startsWith('<!-- GENERATED')).toBe(true);
    }
  });

  it('covers every DOC_COMPONENTS page (excl. Layout/Helpers/Styles/Resources)', () => {
    const pages = DOC_COMPONENTS.filter((c) => !SKIP.has(c.category));
    expect(pages.length).toBeGreaterThan(50);

    const missing: string[] = [];
    for (const entry of pages) {
      const fileKey = refFileFor(entry.category, entry.id, entry.product);
      if (!fileKey) {
        missing.push(`${entry.id}: unmapped category ${entry.category}`);
        continue;
      }
      const md = fs.readFileSync(
        path.join(refsRoot, 'components', `${fileKey}.md`),
        'utf8',
      );
      const tag = primaryTag(entry.id);
      if (!headingRe(entry.title, tag).test(md)) {
        missing.push(`${entry.id} → ${fileKey}.md missing ## ${entry.title} (\`${tag}\`)`);
      }
    }
    expect(missing, missing.join('\n')).toEqual([]);
  });

  it('skills:check is deterministic when CEM is present', () => {
    const cem = path.join(root, 'custom-elements.json');
    if (!fs.existsSync(cem)) {
      /* Published/CI trees may omit CEM until manifest — skip regen check. */
      return;
    }
    const result = spawnSync(
      process.execPath,
      [path.join(root, 'scripts/gen-skill-component-refs.mjs'), '--check'],
      {
        cwd: root,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        env: process.env,
      },
    );
    expect(result.status, result.stderr || result.stdout).toBe(0);
  });
});
