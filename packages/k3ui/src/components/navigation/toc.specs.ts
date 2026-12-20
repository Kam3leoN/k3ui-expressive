/**
 * Specs for 'k3-toc' — sticky “On this page” table of contents.
 */

import {
  MATERIAL_SHAPE_NAMES,
  type MaterialShapeName,
} from '../../shapes/material-shapes-svg.js';

export type TocLevel = 1 | 2 | 3;

export interface TocItem {
  text: string;
  href: string;
  level?: TocLevel;
}

export const TocSpecs = {
  defaultSticky: true,
  defaultLevel: 1 as TocLevel,
  stickyOffset: '1rem',
  /** Progress ring radius (SVG user units). */
  progressRadius: 8,
  rail: {
    /** Minimum SVG width when the host box is still empty. */
    minWidth: 20,
    /** Extra height below the last stop so the stroke is not clipped. */
    endPad: 8,
  },
  motion: {
    /** Spatial-fast duration used to hold the outgoing stop, in ms. */
    stopMs: 350,
    /** Fallback release of the click-lock when `scrollend` is missing. */
    clickLockMs: 900,
  },
  accessibility: {
    defaultLabel: 'On this page',
    defaultAriaLabel: 'Table of contents',
    currentTemplate: 'Current section: {name}',
  },
} as const;

export function parseTocLevel(raw: unknown): TocLevel {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (n === 2) return 2;
  if (n === 3) return 3;
  return TocSpecs.defaultLevel;
}

export function parseTocItems(raw: string | null): TocItem[] {
  if (!raw?.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return null;
        const o = entry as Record<string, unknown>;
        const text = String(o.text ?? '').trim();
        const href = String(o.href ?? '').trim();
        if (!text || !href) return null;
        const item: TocItem = { text, href };
        if (o.level != null) item.level = parseTocLevel(o.level);
        return item;
      })
      .filter((x): x is TocItem => x != null);
  } catch {
    return [];
  }
}

/** Resolve '#id' / 'url#id' → element id, or null. */
export function tocHrefToId(href: string): string | null {
  const hash = href.includes('#') ? href.slice(href.indexOf('#') + 1) : href.replace(/^#/, '');
  const id = hash.trim();
  return id || null;
}

/** Point on the TOC stop rail, in CSS pixels relative to the rail box. */
export interface TocRailPoint {
  x: number;
  y: number;
}

const TOC_ACTIVE_SHAPES: readonly MaterialShapeName[] = MATERIAL_SHAPE_NAMES.filter(
  (name) => name !== 'Circle',
);

/**
 * Random Material shape for the active stop. `Circle` is excluded so the
 * active marker never reads as an inactive round dot. A new pick avoids
 * repeating `previous` when the pool allows it.
 */
export function pickTocActiveShape(
  previous?: MaterialShapeName | null,
  random: () => number = Math.random,
): MaterialShapeName {
  const pool = TOC_ACTIVE_SHAPES;
  let i = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)));
  if (previous && pool[i] === previous && pool.length > 1) {
    i = (i + 1) % pool.length;
  }
  return pool[i]!;
}

/**
 * Straight connector through every stop.
 */
export function buildTocRailPath(pts: readonly TocRailPoint[]): string {
  const first = pts[0];
  if (!first) return '';
  const fmt = (n: number): string => n.toFixed(2);
  let d = `M ${fmt(first.x)} ${fmt(first.y)}`;
  for (let i = 1; i < pts.length; i++) {
    const cur = pts[i]!;
    d += ` L ${fmt(cur.x)} ${fmt(cur.y)}`;
  }
  return d;
}
