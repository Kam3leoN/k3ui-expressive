import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../../playground/i18n/en.json';
import fr from '../../playground/i18n/fr.json';

const PLAYGROUND_ROOT = join(__dirname, '../../playground');

/** Attribute names that hold a single i18n catalog key. */
const ATTR_NAMES = [
  'data-i18n',
  'data-i18n-html',
  'data-i18n-placeholder',
  'data-i18n-label',
  'data-i18n-alt',
  'data-i18n-aria-label',
  'data-i18n-content',
  'data-i18n-title',
  'data-i18n-supporting-text',
  'data-i18n-error',
  'data-i18n-success-text',
  'data-i18n-value',
  'data-label-i18n',
] as const;

const ATTR_RE = new RegExp(
  `\\b(?:${ATTR_NAMES.join('|')})=["']([^"']+)["']`,
  'g',
);

/** Keys passed as string literals to setLabel / similar helpers. */
const SET_LABEL_RE =
  /\bsetLabel\s*\(\s*[^,]+,\s*['"]((?:playground|doc)\.[a-zA-Z0-9_.]+)['"]/g;

const KEY_OK = /^(?:playground|doc)\.[a-zA-Z0-9]+(?:[._][a-zA-Z0-9]+)*$/;

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === 'i18n') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkFiles(full, out);
    else if (/\.(html|ts|js)$/.test(name) && !name.endsWith('.d.ts')) out.push(full);
  }
  return out;
}

function collectKeys(file: string): string[] {
  const src = readFileSync(file, 'utf8');
  const keys: string[] = [];
  for (const re of [ATTR_RE, SET_LABEL_RE]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(src))) {
      const key = m[1];
      if (key && KEY_OK.test(key)) keys.push(key);
    }
  }
  return keys;
}

describe('playground i18n — referenced keys exist', () => {
  const files = walkFiles(PLAYGROUND_ROOT);
  const used = new Map<string, string[]>();

  for (const file of files) {
    const rel = relative(PLAYGROUND_ROOT, file).replace(/\\/g, '/');
    for (const key of collectKeys(file)) {
      const list = used.get(key) ?? [];
      list.push(rel);
      used.set(key, list);
    }
  }

  it('discovers playground/doc keys from markup and setLabel calls', () => {
    expect(used.size).toBeGreaterThan(100);
    expect(used.has('playground.btn.labelOnly')).toBe(true);
    expect(used.has('playground.btn.follow')).toBe(true);
    expect(used.has('playground.btn.disabled')).toBe(true);
    expect(used.has('doc.toc.onThisPage')).toBe(true);
  });

  it('every referenced key exists in EN and FR catalogs', () => {
    const missing: string[] = [];
    for (const key of [...used.keys()].sort()) {
      const enVal = (en as Record<string, string>)[key];
      const frVal = (fr as Record<string, string>)[key];
      if (!enVal || !frVal) {
        missing.push(
          `${key} (en=${enVal ? 'ok' : 'MISSING'}, fr=${frVal ? 'ok' : 'MISSING'}) ← ${used.get(key)?.slice(0, 3).join(', ')}`,
        );
      }
    }
    expect(missing, missing.join('\n')).toEqual([]);
  });

  it('buttons live labels resolve (regression for first-paint raw keys)', () => {
    const required = [
      'playground.btn.labelOnly',
      'playground.btn.leadingIcon',
      'playground.btn.trailingIcon',
      'playground.btn.follow',
      'playground.btn.disabled',
      'playground.btn.selected',
      'playground.btn.loading',
      'playground.btn.progress',
      'doc.toc.onThisPage',
      'doc.toc.label',
    ] as const;
    for (const key of required) {
      expect((en as Record<string, string>)[key], `EN ${key}`).toBeTruthy();
      expect((fr as Record<string, string>)[key], `FR ${key}`).toBeTruthy();
      expect((en as Record<string, string>)[key]).not.toBe(key);
      expect((fr as Record<string, string>)[key]).not.toBe(key);
    }
  });
});
