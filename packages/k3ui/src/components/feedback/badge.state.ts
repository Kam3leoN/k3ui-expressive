/**
 * Badge visibility / label formatting state.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Badge.kt (BadgedBox,
 *   hasContent vs Size), tokens/BadgeTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/badges/specs
 * Deviations: web `dot` maps to Compose small badge (Size); large badge uses
 *   `value` + `max` cap (999+) instead of measuring content width in layout.
 */

/** Badge size kind — Compose Size vs large content badge. */
export type BadgeSizeKind = 'dot' | 'large';

/** Immutable model — no DOM. */
export interface BadgeState {
  readonly value: string;
  readonly max: number;
  readonly dot: boolean;
  readonly showZero: boolean;
}

/** Inputs from attribute sync. */
export type BadgeEvent =
  | {
      readonly type: 'reconfigure';
      readonly value?: string;
      readonly max?: number;
      readonly dot?: boolean;
      readonly showZero?: boolean;
    };

/** Compose / M3 default numeric cap. */
export const BADGE_STATE_DEFAULT_MAX = 999;

/**
 * Format count / label for a large badge — numbers above max → `{max}+`.
 * @param value - Raw attribute value.
 * @param max - Numeric ceiling.
 */
export function formatBadgeStateLabel(
  value: string | number,
  max: number = BADGE_STATE_DEFAULT_MAX,
): string {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  const n = Number(raw);
  if (raw !== '' && Number.isFinite(n) && !Number.isNaN(n)) {
    const v = Math.trunc(n);
    if (v > max) return `${max}+`;
    return String(v);
  }
  return raw.length > 4 ? `${raw.slice(0, 3)}+` : raw;
}

/**
 * Resolved size kind.
 * @param s - Current state.
 */
export function badgeSizeKind(s: Pick<BadgeState, 'dot'>): BadgeSizeKind {
  return s.dot ? 'dot' : 'large';
}

/**
 * Whether the badge should paint.
 * @param s - Current state.
 */
export function badgeIsVisible(s: BadgeState): boolean {
  if (s.dot) return true;
  const label = formatBadgeStateLabel(s.value, s.max);
  if (label === '') return false;
  if (!s.showZero && label === '0') return false;
  return true;
}

/**
 * Create the initial badge state.
 * @param partial - Overrides for defaults.
 */
export function createBadgeState(
  partial: Partial<BadgeState> = {},
): BadgeState {
  return {
    value: '',
    max: BADGE_STATE_DEFAULT_MAX,
    dot: false,
    showZero: false,
    ...partial,
  };
}

/**
 * Pure transition for badge reconfigure.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceBadge(s: BadgeState, e: BadgeEvent): BadgeState {
  if (e.type !== 'reconfigure') return s;
  const next: BadgeState = {
    value: e.value ?? s.value,
    max: e.max ?? s.max,
    dot: e.dot ?? s.dot,
    showZero: e.showZero ?? s.showZero,
  };
  if (
    next.value === s.value &&
    next.max === s.max &&
    next.dot === s.dot &&
    next.showZero === s.showZero
  ) {
    return s;
  }
  return next;
}
