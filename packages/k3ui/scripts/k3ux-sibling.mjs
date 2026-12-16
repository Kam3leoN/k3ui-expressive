import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * UX (ex-k3ux) now lives inside this package. Keep the historical sibling
 * helpers so playground / pack / lighthouse keep working with VITE_K3UX_SIBLING=1.
 */
const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const K3UX_ROOT = PKG;
export const K3UX_SRC = resolve(PKG, 'src');
export const HAS_K3UX = existsSync(resolve(K3UX_SRC, 'ux.ts'));
export const K3UX_CSS = resolve(PKG, 'dist/k3ux.css');
export const K3UX_HOLO_SCSS = resolve(PKG, 'addons/holo-effects/holo-effects.scss');
/** UX tags share the k3ui lazy tree after the merge. */
export const K3UX_LAZY_DIST = resolve(PKG, 'dist/lazy');
