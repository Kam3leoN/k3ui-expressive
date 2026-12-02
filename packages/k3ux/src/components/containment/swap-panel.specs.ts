/**
 * Swap panel — controlled token swap form (amount, quote, submit).
 */

export interface SwapToken {
  name: string;
  symbol: string;
  balance?: number;
  /** Image URL, emoji, or short initial string. */
  icon?: string;
}

export interface SwapQuote {
  output: string;
  rate: string;
  fee?: string;
  priceImpact?: string;
  /** ISO timestamp when the quote expires. */
  expiresAt?: string;
}

export type SwapStatus = 'idle' | 'quoting' | 'ready' | 'submitting' | 'error';

export const SWAP_STATUSES: readonly SwapStatus[] = [
  'idle',
  'quoting',
  'ready',
  'submitting',
  'error',
] as const;

export const SwapPanelSpecs = {
  defaultPayLabel: 'You pay',
  defaultReceiveLabel: 'You receive',
  defaultAmount: '',
  defaultStatus: 'idle' as SwapStatus,
  defaultSubmitLabel: 'Swap',
  defaultMaxLabel: 'Max',
  defaultRateLabel: 'Rate',
  defaultFeeLabel: 'Fee',
  defaultImpactLabel: 'Price impact',
  defaultExpiresLabel: 'Expires',
  defaultSelectTokenLabel: 'Select token',
  defaultFlipLabel: 'Flip tokens',
  accessibility: {
    role: 'form',
    ariaLabel: 'Token swap',
  },
} as const;

export function parseSwapToken(
  raw: string | SwapToken | null | undefined,
): SwapToken | null {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    if (typeof raw.name !== 'string' || typeof raw.symbol !== 'string') return null;
    const token: SwapToken = {
      name: raw.name,
      symbol: raw.symbol,
    };
    if (typeof raw.icon === 'string') token.icon = raw.icon;
    if (raw.balance !== undefined && Number.isFinite(Number(raw.balance))) {
      token.balance = Number(raw.balance);
    }
    return token;
  }
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parseSwapToken(parsed as SwapToken);
  } catch {
    return null;
  }
}

export function parseSwapQuote(
  raw: string | SwapQuote | null | undefined,
): SwapQuote | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    if (typeof raw.output !== 'string' || typeof raw.rate !== 'string') return null;
    const quote: SwapQuote = {
      output: raw.output,
      rate: raw.rate,
    };
    if (typeof raw.fee === 'string') quote.fee = raw.fee;
    if (typeof raw.priceImpact === 'string') quote.priceImpact = raw.priceImpact;
    if (typeof raw.expiresAt === 'string') quote.expiresAt = raw.expiresAt;
    return quote;
  }
  if (typeof raw !== 'string' || !raw.trim() || raw === 'null') return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed === null) return null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parseSwapQuote(parsed as SwapQuote);
  } catch {
    return null;
  }
}

export function resolveSwapStatus(raw: string | null | undefined): SwapStatus {
  if (raw && (SWAP_STATUSES as readonly string[]).includes(raw)) {
    return raw as SwapStatus;
  }
  return SwapPanelSpecs.defaultStatus;
}

/** True when `icon` looks like an image URL. */
export function isSwapIconUrl(icon: string | undefined): boolean {
  if (!icon) return false;
  return /^(https?:|data:|blob:|\/|\.\/)/i.test(icon) || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(icon);
}
