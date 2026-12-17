/**
 * Specs for 'k3-breadcrumb' — M3 Expressive breadcrumb trail.
 */

export type BreadcrumbVariant = 'plain' | 'tonal' | 'filled' | 'clean' | 'metro';
export type BreadcrumbSeparator = 'chevron' | 'slash' | 'dot' | 'arrow';
export type BreadcrumbSize = 'sm' | 'md' | 'lg';

export interface BreadcrumbItem {
  text: string;
  href?: string;
  icon?: string;
  current?: boolean;
}

export const BreadcrumbSpecs = {
  defaultVariant: 'plain' as BreadcrumbVariant,
  defaultSeparator: 'chevron' as BreadcrumbSeparator,
  defaultSize: 'md' as BreadcrumbSize,
  defaultShowIcons: true,
  defaultCollapseAfter: null as number | null,
  separators: {
    chevron: '›',
    slash: '/',
    dot: '•',
    arrow: '→',
  } as Record<BreadcrumbSeparator, string>,
  separatorIcons: {
    chevron: 'chevron_right',
  } as Partial<Record<BreadcrumbSeparator, string>>,
  accessibility: {
    defaultLabel: 'Breadcrumb',
  },
} as const;

const VARIANTS = new Set<BreadcrumbVariant>([
  'plain',
  'tonal',
  'filled',
  'clean',
  'metro',
]);

export function parseBreadcrumbVariant(raw: string | null): BreadcrumbVariant {
  if (raw && VARIANTS.has(raw as BreadcrumbVariant)) return raw as BreadcrumbVariant;
  return BreadcrumbSpecs.defaultVariant;
}

export function parseBreadcrumbSize(raw: string | null): BreadcrumbSize {
  if (raw === 'small' || raw === 'sm') return 'sm';
  if (raw === 'large' || raw === 'lg') return 'lg';
  if (raw === 'medium' || raw === 'md') return 'md';
  return BreadcrumbSpecs.defaultSize;
}

export function parseBreadcrumbItems(raw: string | null): BreadcrumbItem[] {
  if (!raw?.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return null;
        const o = entry as Record<string, unknown>;
        const text = String(o.text ?? '').trim();
        if (!text) return null;
        const item: BreadcrumbItem = { text };
        if (typeof o.href === 'string' && o.href) item.href = o.href;
        if (typeof o.icon === 'string' && o.icon) item.icon = o.icon;
        if (o.current === true) item.current = true;
        return item;
      })
      .filter((x): x is BreadcrumbItem => x != null);
  } catch {
    return [];
  }
}

/** True when href should follow as a real navigation target. */
export function isNavigableBreadcrumbHref(href: string | undefined | null): boolean {
  if (href == null) return false;
  const t = href.trim();
  return t.length > 0 && t !== '#';
}

export type BreadcrumbVisibleEntry =
  | { kind: 'item'; item: BreadcrumbItem; index: number }
  | { kind: 'ellipsis' };

/** Collapse middle segments when 'collapseAfter' is exceeded (v1 behaviour). */
export function buildVisibleBreadcrumbItems(
  items: BreadcrumbItem[] | null | undefined,
  collapseAfter: number | null,
): BreadcrumbVisibleEntry[] {
  if (!items?.length) return [];
  if (collapseAfter == null || items.length <= collapseAfter) {
    return items.map((item, index) => ({ kind: 'item', item, index }));
  }
  if (collapseAfter <= 1) {
    if (items.length <= 1) return [{ kind: 'item', item: items[0]!, index: 0 }];
    return [
      { kind: 'item', item: items[0]!, index: 0 },
      { kind: 'ellipsis' },
      { kind: 'item', item: items[items.length - 1]!, index: items.length - 1 },
    ];
  }
  return [
    { kind: 'item', item: items[0]!, index: 0 },
    { kind: 'ellipsis' },
    { kind: 'item', item: items[items.length - 1]!, index: items.length - 1 },
  ];
}

/** Index of the current crumb, or last item when none marked. */
export function breadcrumbCurrentIndex(items: BreadcrumbItem[]): number {
  const i = items.findIndex((it) => it.current);
  return i >= 0 ? i : Math.max(0, items.length - 1);
}

export type MetroStepState = 'past' | 'current' | 'future';

export function metroStepState(index: number, currentIndex: number): MetroStepState {
  if (index < currentIndex) return 'past';
  if (index === currentIndex) return 'current';
  return 'future';
}
