/**
 * Published URL registry — zero-regression for playground hash links.
 * Mirrors m3.material.io “add-only sitemap” idea without changing product code.
 *
 * @see playground/published-urls.txt
 * @see playground/catalog.ts resolvePageId
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  DOC_COMPONENTS,
  DOC_HUB_PAGES,
  PAGE_ID_ALIASES,
  resolvePageId,
} from '../../playground/catalog.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const REGISTRY_PATH = join(root, 'playground/published-urls.txt');

/** Showcase hashes mounted outside DOC_COMPONENTS (still published). */
const SHOWCASE_PAGES = new Set([
  'showcase',
  'showcase-pricing',
  'showcase-login',
  'showcase-dialer',
  'showcase-clocks',
  'showcase-pomodoro',
  'showcase-calendar',
  'showcase-todo',
  'showcase-alarms',
  'showcase-widgets',
]);

function catalogPageIds(): Set<string> {
  return new Set([
    ...DOC_HUB_PAGES,
    ...DOC_COMPONENTS.map((c) => c.id),
    ...SHOWCASE_PAGES,
  ]);
}

function pageExists(id: string): boolean {
  return catalogPageIds().has(id);
}

/** Parse `/#/foo` or `#/foo` or bare `foo` → page id. */
export function parsePublishedHash(line: string): string | null {
  /* Strip trailing comments (`  # note`) — not the `/#/` or `#/` hash itself. */
  const raw = line.replace(/(^|\s)#(?!\/).*$/, '$1').trim();
  if (!raw) return null;
  const m = raw.match(/^(?:\/)?#\/([^/?#]+)/) ?? raw.match(/^([a-z0-9][a-z0-9-]*)/i);
  return m?.[1]?.toLowerCase() ?? null;
}

function loadRegistry(): string[] {
  return readFileSync(REGISTRY_PATH, 'utf8')
    .split(/\r?\n/)
    .map((l) => parsePublishedHash(l))
    .filter((id): id is string => Boolean(id));
}

/**
 * SPA stand-in for HTTP status:
 * - same id after resolvePageId → 200 (canonical)
 * - alias → different existing id → 301
 * - missing target → 404
 */
function linkStatus(rawId: string): 200 | 301 | 404 {
  const canonical = resolvePageId(rawId);
  if (!pageExists(canonical)) return 404;
  return canonical === rawId ? 200 : 301;
}

describe('published-urls registry', () => {
  it('ships an add-only published-urls.txt', () => {
    const text = readFileSync(REGISTRY_PATH, 'utf8');
    expect(text).toMatch(/add-only/i);
    expect(text).toMatch(/\/#\/home/);
  });

  it('every registered URL resolves to an existing page (200 or 301)', () => {
    const entries = loadRegistry();
    expect(entries.length).toBeGreaterThan(50);

    const failures: string[] = [];
    for (const id of entries) {
      const status = linkStatus(id);
      if (status === 404) {
        failures.push(`/#/${id} → resolvePageId=${resolvePageId(id)} (404)`);
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });

  it('every catalog / hub / showcase page is registered', () => {
    const registered = new Set(loadRegistry().map((id) => resolvePageId(id)));
    const missing = [...catalogPageIds()].filter((id) => !registered.has(id)).sort();
    expect(
      missing,
      `Append to playground/published-urls.txt (or run npx tsx scripts/gen-published-urls.ts):\n${missing
        .map((id) => `/#/${id}`)
        .join('\n')}`,
    ).toEqual([]);
  });

  it('PAGE_ID_ALIASES targets always exist (legacy bookmarks)', () => {
    const bad = Object.entries(PAGE_ID_ALIASES)
      .filter(([, target]) => !pageExists(resolvePageId(target)))
      .map(([from, to]) => `${from} → ${to}`);
    expect(bad, bad.join('\n')).toEqual([]);
  });

  it('resolvePageId is idempotent on canonical ids', () => {
    for (const id of catalogPageIds()) {
      expect(resolvePageId(id)).toBe(id);
    }
  });

  it('known aliases behave as 301 to a live page', () => {
    expect(linkStatus('button')).toBe(301);
    expect(resolvePageId('button')).toBe('buttons');
    expect(linkStatus('buttons')).toBe(200);
    expect(linkStatus('accueil')).toBe(301);
    expect(resolvePageId('accueil')).toBe('home');
    expect(linkStatus('k3-nav-rail')).toBe(301);
    expect(resolvePageId('k3-nav-rail')).toBe('navigation-rail');
    expect(linkStatus('headline')).toBe(301);
    expect(resolvePageId('headline')).toBe('typography');
    expect(resolvePageId('k3-headline')).toBe('typography');
    expect(linkStatus('number-animation')).toBe(301);
    expect(resolvePageId('number-animation')).toBe('text-bounce');
    expect(resolvePageId('k3-number-animation')).toBe('text-bounce');
    expect(linkStatus('price-flow')).toBe(301);
    expect(resolvePageId('price-flow')).toBe('text-bounce');
    expect(resolvePageId('k3-price-flow')).toBe('text-bounce');
    expect(linkStatus('voice-ring')).toBe(301);
    expect(resolvePageId('voice-ring')).toBe('orb-face');
    expect(resolvePageId('k3-voice-ring')).toBe('orb-face');
    expect(linkStatus('swap-panel')).toBe(301);
    expect(resolvePageId('swap-panel')).toBe('swipe-deck');
    expect(resolvePageId('k3-swap-panel')).toBe('swipe-deck');
    expect(linkStatus('truncate')).toBe(200);
    expect(resolvePageId('truncate')).toBe('truncate');
    expect(resolvePageId('k3-truncate')).toBe('truncate');
    expect(linkStatus('charts-bar')).toBe(301);
    expect(resolvePageId('charts-bar')).toBe('chart');
    expect(linkStatus('qr-code')).toBe(301);
    expect(resolvePageId('qr-code')).toBe('overview');
    expect(linkStatus('textarea')).toBe(301);
    expect(resolvePageId('textarea')).toBe('text-field');
    expect(resolvePageId('k3-textarea')).toBe('text-field');
    expect(linkStatus('form-field')).toBe(301);
    expect(resolvePageId('form-field')).toBe('text-field');
    expect(resolvePageId('k3-form-field')).toBe('text-field');
    expect(linkStatus('field-group')).toBe(301);
    expect(resolvePageId('field-group')).toBe('text-field');
    expect(resolvePageId('k3-field-group')).toBe('text-field');
    expect(resolvePageId('k3-field-row')).toBe('text-field');
  });
});

describe('parsePublishedHash', () => {
  it('accepts /#/id, #/id, and bare ids', () => {
    expect(parsePublishedHash('/#/buttons')).toBe('buttons');
    expect(parsePublishedHash('#/home')).toBe('home');
    expect(parsePublishedHash('quick-start')).toBe('quick-start');
    expect(parsePublishedHash('  /#/color-roles  # note')).toBe('color-roles');
    expect(parsePublishedHash('# comment only')).toBeNull();
    expect(parsePublishedHash('')).toBeNull();
  });
});
