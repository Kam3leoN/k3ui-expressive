/**
 * Swipe deck — stack of dismissible cards (left / right).
 */

export interface SwipeDeckItem {
  id: string;
  title?: string;
  image?: string;
  body?: string;
}

export interface SwipeDeckLabels {
  left: string;
  right: string;
}

export type SwipeDirection = 'left' | 'right';

export const SwipeDeckSpecs = {
  defaultThreshold: 110,
  defaultStackSize: 3,
  defaultStackOffset: 14,
  defaultRotationFactor: 18,
  defaultLabels: { left: 'Nope', right: 'Like' } as SwipeDeckLabels,
  /** Max |dy| while dragging (px). */
  dragYLimit: 48,
  /** Velocity (px/ms) that commits a swipe regardless of distance. */
  velocityCommit: 0.65,
  flyOutMs: 280,
  snapBackMs: 220,
  cardMaxWidth: '22rem',
  cardHeight: '28rem',
  accessibility: {
    role: 'group',
    ariaLabel: 'Swipe card deck',
  },
} as const;

export function parseSwipeDeckItems(
  raw: string | SwipeDeckItem[] | null | undefined,
): SwipeDeckItem[] {
  if (Array.isArray(raw)) {
    return raw
      .filter(
        (item): item is SwipeDeckItem =>
          !!item && typeof item === 'object' && typeof item.id === 'string' && item.id.length > 0,
      )
      .map((item) => ({
        id: item.id,
        title: typeof item.title === 'string' ? item.title : undefined,
        image: typeof item.image === 'string' ? item.image : undefined,
        body: typeof item.body === 'string' ? item.body : undefined,
      }));
  }
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parseSwipeDeckItems(parsed as SwipeDeckItem[]);
  } catch {
    return [];
  }
}

export function parseSwipeDeckLabels(
  raw: string | Partial<SwipeDeckLabels> | null | undefined,
): SwipeDeckLabels {
  const defaults = { ...SwipeDeckSpecs.defaultLabels };
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return {
      left: typeof raw.left === 'string' && raw.left ? raw.left : defaults.left,
      right: typeof raw.right === 'string' && raw.right ? raw.right : defaults.right,
    };
  }
  if (typeof raw !== 'string' || !raw.trim()) return defaults;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaults;
    return parseSwipeDeckLabels(parsed as Partial<SwipeDeckLabels>);
  } catch {
    return defaults;
  }
}

export function resolveSwipeThreshold(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 16) return SwipeDeckSpecs.defaultThreshold;
  return Math.min(480, Math.floor(n));
}

export function resolveStackSize(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return SwipeDeckSpecs.defaultStackSize;
  return Math.min(8, Math.floor(n));
}

export function resolveStackOffset(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return SwipeDeckSpecs.defaultStackOffset;
  return Math.min(48, Math.floor(n));
}

export function resolveRotationFactor(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return SwipeDeckSpecs.defaultRotationFactor;
  return Math.min(45, n);
}
