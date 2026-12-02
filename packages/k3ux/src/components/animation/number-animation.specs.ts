/**
 * Number animation — count-up figure with optional overlapping avatars.
 */

export interface NumberAnimationAvatar {
  src: string;
  alt: string;
  href?: string;
}

export interface NumberAnimationPayload {
  value: number;
  avatars?: NumberAnimationAvatar[];
}

export const NumberAnimationSpecs = {
  defaultValue: 0,
  defaultShowAvatars: true,
  defaultMaxAvatars: 5,
  defaultShowIcon: true,
  defaultLabel: '',
  defaultDuration: 2000,
  minDuration: 0,
  maxDuration: 12000,
  maxAvatarsCap: 20,
} as const;

export function resolveNumberDuration(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return NumberAnimationSpecs.defaultDuration;
  return Math.min(
    NumberAnimationSpecs.maxDuration,
    Math.max(NumberAnimationSpecs.minDuration, Math.floor(n)),
  );
}

export function resolveMaxAvatars(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return NumberAnimationSpecs.defaultMaxAvatars;
  return Math.min(NumberAnimationSpecs.maxAvatarsCap, Math.floor(n));
}

export function parseNumberAvatars(
  raw: string | NumberAnimationAvatar[] | null | undefined,
): NumberAnimationAvatar[] {
  if (Array.isArray(raw)) {
    return raw
      .filter(
        (a): a is NumberAnimationAvatar =>
          !!a &&
          typeof a === 'object' &&
          typeof a.src === 'string' &&
          typeof a.alt === 'string',
      )
      .map((a) => ({
        src: a.src,
        alt: a.alt,
        ...(typeof a.href === 'string' && a.href ? { href: a.href } : {}),
      }));
  }
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parseNumberAvatars(parsed as NumberAnimationAvatar[]);
  } catch {
    return [];
  }
}

export function parseNumberPayload(raw: unknown): NumberAnimationPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const value = Number(obj.value);
  if (!Number.isFinite(value)) return null;
  return {
    value,
    avatars: parseNumberAvatars(
      (obj.avatars as string | NumberAnimationAvatar[] | undefined) ?? [],
    ),
  };
}

/** Ease-out cubic — t in [0,1]. */
export function easeOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}
