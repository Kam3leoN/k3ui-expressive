/**
 * k3-kbd — pnpm.io / Algolia DocSearch keycap recipe.
 * Single source of truth for shadow styles + `:root` tokens (`tokens/_kbd.scss`).
 * Tile is a fixed square; width may grow with the label.
 */
export const KbdSpecs = {
  /** Minimum keycap edge in CSS px (height locked; width ≥ this). */
  tilePx: 20,
  tile: '1.25rem',
  radius: '3px',
  fontWeight: 400,
  /** Tight tracking for JetBrains Mono key labels. */
  tracking: '-0.08em',
  /** Resolved `--k3-kbd-font` value (theme / light DOM). */
  fontFamily: "var(--k3-ref-typeface-code, 'JetBrains Mono', ui-monospace, monospace)",
  /** Fallback when `--k3-kbd-font` is unset (shadow isolation). */
  fontFallback: "'JetBrains Mono', ui-monospace, monospace",
  /** Optical shift matching DocSearch (`padding-bottom` + `top`). */
  padBlockEnd: '2px',
  opticalOffset: '-1px',
  defaultSize: 'md',
  sizes: ['sm', 'md', 'lg'] as const,
  /** Type / padding / gap — never changes tile height. */
  size: {
    sm: { padInline: '0.3125rem', fontSize: '0.75rem', gap: '0.35em' },
    md: { padInline: '0.375rem', fontSize: '0.8125rem', gap: '0.4em' },
    lg: { padInline: '0.5rem', fontSize: '0.875rem', gap: '0.45em' },
  },
  light: {
    fg: '#969faf',
    gradient: 'linear-gradient(-225deg, #d5dbe4, #f8f8f8)',
    shadow:
      'inset 0 -2px 0 0 #cdcde6, inset 0 0 1px 1px #fff, 0 1px 2px 1px rgba(30, 35, 90, 0.4)',
  },
  dark: {
    fg: '#7f8497',
    gradient: 'linear-gradient(-26.5deg, #565872, #31355b)',
    shadow:
      'inset 0 -2px 0 0 #282d55, inset 0 0 1px 1px #51577d, 0 2px 2px 0 rgba(3, 4, 9, 0.3)',
  },
} as const;

export type KbdSize = (typeof KbdSpecs.sizes)[number];

/**
 * Split a chord string into key tokens.
 * `Ctrl+K` → `['Ctrl','K']` · `⌘⇧P` stays one token when no `+` / space.
 */
export function parseKbdKeys(value: string): string[] {
  const raw = value.trim();
  if (!raw) return [];
  if (raw.includes('+')) {
    return raw
      .split('+')
      .map((p) => p.trim())
      .filter(Boolean);
  }
  if (/\s/.test(raw)) {
    return raw.split(/\s+/).filter(Boolean);
  }
  return [raw];
}
