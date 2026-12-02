/**
 * Emoji reaction — toggleable reaction chips with optional picker + burst.
 */

export type EmojiReactionSize = 'sm' | 'md' | 'lg';

export interface EmojiReactionItem {
  id: string;
  emoji: string;
  label: string;
  count?: number;
  reacted?: boolean;
}

export const EmojiReactionChipDp: Record<EmojiReactionSize, number> = {
  sm: 32,
  md: 40,
  lg: 48,
};

export const EmojiReactionSpecs = {
  defaultSize: 'md' as EmojiReactionSize,
  defaultBurst: true,
  defaultBurstCount: 10,
  defaultShowPicker: false,
  defaultPickerOpen: false,
  defaultAllowMultiple: false,
  defaultPickerEmojis: ['🎉', '🔥', '😍', '👀', '🚀', '💯'] as readonly string[],
  chipDp: EmojiReactionChipDp,
  burstDurationMs: 700,
} as const;

export function resolveEmojiReactionSize(
  size: string | null | undefined,
): EmojiReactionSize {
  if (size === 'sm' || size === 'md' || size === 'lg') return size;
  return EmojiReactionSpecs.defaultSize;
}

export function parseEmojiReactions(
  raw: string | EmojiReactionItem[] | null | undefined,
): EmojiReactionItem[] {
  if (Array.isArray(raw)) {
    return raw
      .filter(
        (r): r is EmojiReactionItem =>
          !!r &&
          typeof r === 'object' &&
          typeof r.id === 'string' &&
          typeof r.emoji === 'string' &&
          typeof r.label === 'string',
      )
      .map((r) => ({
        id: r.id,
        emoji: r.emoji,
        label: r.label,
        count: Number.isFinite(Number(r.count)) ? Math.max(0, Math.floor(Number(r.count))) : 0,
        reacted: !!r.reacted,
      }));
  }
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parseEmojiReactions(parsed as EmojiReactionItem[]);
  } catch {
    return [];
  }
}

export function parsePickerEmojis(
  raw: string | string[] | null | undefined,
): string[] {
  if (Array.isArray(raw)) {
    return raw.filter((e) => typeof e === 'string' && e.trim().length > 0).map((e) => e.trim());
  }
  if (typeof raw !== 'string' || !raw.trim()) {
    return [...EmojiReactionSpecs.defaultPickerEmojis];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [...EmojiReactionSpecs.defaultPickerEmojis];
    const list = parsePickerEmojis(parsed as string[]);
    return list.length ? list : [...EmojiReactionSpecs.defaultPickerEmojis];
  } catch {
    return [...EmojiReactionSpecs.defaultPickerEmojis];
  }
}

export function resolveBurstCount(raw: number | null | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return EmojiReactionSpecs.defaultBurstCount;
  return Math.min(40, Math.floor(n));
}
