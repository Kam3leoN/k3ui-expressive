/**
 * Component graph read from the sources — shared by the on-demand build
 * (vite.lazy.config.ts) and the custom pack builder (scripts/build-pack.mjs).
 * Single source of truth stays src/registry/{catalog,deps}.ts; the parsing is
 * checked against the real modules by tests/unit/registry-graph.test.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Pack builder page — same value as PACK_BUILDER_URL in src/registry/missing.ts (checked by tests). */
export const PACK_BUILDER_URL = 'https://k3ui-expressive.vercel.app/';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Value exports of `k3ui` that `k3ui/lazy` leaves out (they embed component
 * code — see src/index.ts). Kept in sync by tests/unit/entries.test.ts.
 */
/**
 * Value exports from `src/index.ts` that are not on `src/base.ts`.
 * Keep in sync with the full-bundle entry (entries.test.ts).
 */
/* Full CDN entry extras (not on `k3ui/lazy`). UX helpers (Confetti*, getSoundFx, …)
 * live on `@kam3leon/k3ui/ux` — keep them off this list so they stay out of k3ui.js. */
export const LAZY_OMITTED_EXPORTS = [
  'CoverflowSpecs',
  'GAP_DP',
  'K3Coverflow',
  'K3CoverflowItem',
  'LANGUAGE_MANIFEST',
  'LAZY_FALLBACKS',
  'LINEAR_WAVE_AMP',
  'LINEAR_WAVE_LEN',
  'LazySpecs',
  'M2_PALETTES',
  'M2_PALETTE_NAMES',
  'M2_TONES',
  'M3_DISMISS_POSITION_DP',
  'M3_DISMISS_VELOCITY',
  'MATERIAL_SHAPE_NAMES',
  'MATERIAL_SHAPE_SVG',
  'SLIDER_HANDLE_GAP',
  'SLIDER_HANDLE_GAP_PRESSED',
  'SLIDER_HANDLE_WIDTH_PRESSED',
  'SNACKBAR_DURATION_MS',
  'SNACKBAR_STACK_ACTION_DP',
  'SPRING_MAX_SETTLE_MS',
  'SpringAnimatable',
  'STOP_DP',
  'animateAxisTranslate',
  'animateMaterialShapeMorph',
  'attachDrag',
  'attachDraggable',
  'attachDroppable',
  'attachKeyboard',
  'attachMouse',
  'attachSortable',
  'attachTextMarquee',
  'bindChord',
  'bindChords',
  'bindMediaHotkeys',
  'buttonsFromBitfield',
  'chordId',
  'clearAxisTranslate',
  'coverflowOffset',
  'coverflowPose',
  'defineGestureElements',
  'detectGesture',
  'dnd',
  'drawFlatBar',
  'drawOscillationBars',
  'drawStop',
  'drawWavyBar',
  'gestures',
  'getActiveDndPayload',
  'indicatorAmplitudeFactor',
  'keyboard',
  'loadWaveformPeaks',
  'longPress',
  'm2PaletteCssVar',
  'm2PaletteHex',
  'm2PaletteVar',
  'matchChord',
  'materialShapeSvg',
  'morphMaterialShapes',
  'morphSize',
  'mouse',
  'normalizeKey',
  'normalizeMouseButton',
  'oscillationBarCount',
  'pan',
  'parseChord',
  'phase',
  'repeat',
  'resamplePeaks',
  'resolveDismissThresholdPx',
  'resolveSheetAnchorSnap',
  'resolveSnackbarDuration',
  'rotate',
  'sanitizeHTML',
  'sanitizeHTMLDetailed',
  'sanitizeSVG',
  'scale',
  'sequence',
  'setAxisTranslate',
  'shouldDismissDrag',
  'snackbarShouldStack',
  'springLinearEasing',
  'springMotion',
  'springSettleMs',
  'springValueAt',
  'springVelocityAt',
  'swipe',
  'tap',
];

/** `[{ tag, file }]` — `file` is relative to src/components, without extension. */
export function readCatalog() {
  const re = /tag:\s*'(k3-[a-z0-9-]+)',\s*load:\s*\(\)\s*=>\s*import\('\.\.\/components\/([\w/.-]+?)\.js'\)/g;
  const parse = (rel) => {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    return [...src.matchAll(re)].map((m) => ({ tag: m[1], file: m[2] }));
  };
  /* UI + UX (ex-k3ux) — lazy / pack builder see the full surface. */
  return [...parse('src/registry/catalog.ts'), ...parse('src/registry/ux-catalog.ts')];
}

/** `{ tag: [children it renders] }` */
export function readDeps() {
  const src = fs.readFileSync(path.join(root, 'src/registry/deps.ts'), 'utf8');
  const deps = {};
  for (const m of src.matchAll(/^\s*'(k3-[a-z0-9-]+)':\s*\[([^\]]*)\]/gm)) {
    deps[m[1]] = [...m[2].matchAll(/'(k3-[a-z0-9-]+)'/g)].map((d) => d[1]);
  }
  return deps;
}

/** `select` → `k3-select` */
export function normalizeTag(name) {
  const tag = String(name).trim().toLowerCase();
  return tag.startsWith('k3-') ? tag : `k3-${tag}`;
}

/**
 * Tags + everything they need, transitively (a select brings its text field
 * and menu items). Catalog order; throws on unknown tags.
 */
export function closure(tags, catalog = readCatalog(), deps = readDeps()) {
  const known = new Set(catalog.map((c) => c.tag));
  const out = new Set();
  const visit = (tag) => {
    if (out.has(tag)) return;
    if (!known.has(tag)) throw new Error(`Unknown component: ${tag}`);
    out.add(tag);
    for (const dep of deps[tag] ?? []) visit(dep);
  };
  for (const tag of tags) visit(normalizeTag(tag));
  return catalog.map((c) => c.tag).filter((t) => out.has(t));
}

/** Absolute source file of a catalog entry. */
export function sourceFile(entry) {
  return path.join(root, 'src/components', `${entry.file}.ts`);
}
