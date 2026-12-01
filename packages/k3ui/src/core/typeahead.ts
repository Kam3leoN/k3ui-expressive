/** Typeahead prefix buffer — first-character jump in listbox / menu patterns. */

export const TYPEAHEAD_RESET_MS = 500;

export function isTypeaheadKey(e: KeyboardEvent): boolean {
  if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return false;
  if (e.key.length !== 1) return false;
  if (/\s/.test(e.key)) return false;
  return true;
}

export class TypeaheadBuffer {
  private buffer = '';
  private timer = 0;

  constructor(private resetMs = TYPEAHEAD_RESET_MS) {}

  get prefix(): string {
    return this.buffer;
  }

  /** Append a printable key; returns the new prefix or null if ignored. */
  push(key: string): string | null {
    if (key.length !== 1 || /\s/.test(key)) return null;
    this.buffer += key.toLowerCase();
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.reset(), this.resetMs);
    return this.buffer;
  }

  reset(): void {
    this.buffer = '';
    window.clearTimeout(this.timer);
    this.timer = 0;
  }

  dispose(): void {
    this.reset();
  }
}

/** Index of the next item whose label starts with `prefix` (wraps forward from startIndex). */
export function findTypeaheadIndex<T>(
  items: readonly T[],
  prefix: string,
  labelOf: (item: T) => string,
  startIndex = -1,
): number {
  const p = prefix.toLowerCase();
  if (!p || !items.length) return -1;
  const n = items.length;
  for (let step = 1; step <= n; step++) {
    const idx = (startIndex + step) % n;
    const label = labelOf(items[idx]!).toLowerCase();
    if (label.startsWith(p)) return idx;
  }
  return -1;
}

export interface TypeaheadKeydownOptions<T> {
  e: KeyboardEvent;
  buffer: TypeaheadBuffer;
  items: readonly T[];
  labelOf: (item: T) => string;
  focusItem: (item: T) => void;
  /** Item index that currently holds focus (-1 if unknown). */
  focusedIndex?: number;
}

/** Handle a keydown for typeahead; returns true when handled. */
export function handleTypeaheadKeydown<T>(opts: TypeaheadKeydownOptions<T>): boolean {
  if (!isTypeaheadKey(opts.e)) return false;
  const prefix = opts.buffer.push(opts.e.key);
  if (prefix === null) return false;
  const start = opts.focusedIndex ?? -1;
  const idx = findTypeaheadIndex(opts.items, prefix, opts.labelOf, start);
  if (idx < 0) return false;
  opts.e.preventDefault();
  opts.focusItem(opts.items[idx]!);
  return true;
}

/**
 * Normalized typeahead label from light DOM: default-slot text (skip named
 * slots / comments), then optional value / aria-label.
 */
export function typeaheadLabelFromElement(el: Element, valueAttr = 'value'): string {
  const parts: string[] = [];
  for (const n of el.childNodes) {
    if (n.nodeType === Node.COMMENT_NODE) continue;
    if (n instanceof Element && n.hasAttribute('slot')) continue;
    parts.push(n.textContent ?? '');
  }
  const text = parts.join('').replace(/\s+/g, ' ').trim();
  if (text) return text;
  return el.getAttribute(valueAttr) || el.getAttribute('aria-label') || '';
}

/** @alias typeaheadLabelFromElement */
export const elementTypeaheadLabel = typeaheadLabelFromElement;

export interface TypeaheadOptions {
  resetMs?: number;
}

/**
 * Legacy match helper — returns the first item whose label starts with `prefix`.
 * @alias findTypeaheadIndex (start at -1)
 */
export function findTypeaheadMatch<T>(
  items: readonly T[],
  prefix: string,
  labelOf: (item: T) => string,
): T | null {
  const idx = findTypeaheadIndex(items, prefix, labelOf, -1);
  return idx >= 0 ? (items[idx] ?? null) : null;
}
