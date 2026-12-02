/**
 * Price flow — digit slide odometer (no currency unit).
 */

export const PriceFlowSpecs = {
  defaultValue: 0,
  defaultDigits: 2,
  staggerMs: 50,
  accessibility: {
    role: 'text' as const,
  },
} as const;

export function resolvePriceFlowDigits(digits: number | null | undefined): number {
  const n = Number(digits);
  if (!Number.isFinite(n) || n < 1) return PriceFlowSpecs.defaultDigits;
  return Math.min(8, Math.floor(n));
}

export function formatPriceFlowValue(value: number, digits: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  const max = 10 ** digits - 1;
  return Math.min(safe, max).toString().padStart(digits, '0');
}
