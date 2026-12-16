import { catalog } from './catalog.js';
import { uxCatalog } from './ux-catalog.js';

let merged = false;

/** Append UX (ex-k3ux) tags into the live catalog once. */
export function mergeUxCatalog(): void {
  if (merged) return;
  merged = true;
  const known = new Set(catalog.map((c) => c.tag));
  for (const def of uxCatalog) {
    if (!known.has(def.tag)) catalog.push(def);
  }
}
