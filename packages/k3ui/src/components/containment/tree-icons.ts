/**
 * Default file / folder icons for 'k3-tree-item' — Material Icon Theme (PKief).
 *
 * - The theme manifest loads **once, on demand** (first tree that needs an icon).
 * - Each SVG is a plain '<img>' URL: the browser only fetches the icons it renders.
 * - Everything is overridable: CDN base, a custom resolver, or 'icon' / 'open-icon'
 *   on any item (file or folder).
 *
 * @example
 * ```ts
 * import { configureTreeIcons } from 'k3ui/tree-icons';
 * // Self-host the theme (copy node_modules/material-icon-theme to /vendor/mit/):
 * configureTreeIcons({ base: '/vendor/mit/' });
 * // Or override some icons globally:
 * configureTreeIcons({
 *   resolve: ({ name, kind }) => (kind === 'folder' && name === 'docs' ? 'folder-docs' : undefined),
 * });
 * ```
 *
 * @see https://github.com/material-extensions/vscode-material-icon-theme
 */

import { debug } from '../../debug/logger.js';

type IconMap = Record<string, string>;

/** Subset of the theme's 'dist/material-icons.json' used by the tree. */
export interface TreeIconManifest {
  iconDefinitions: Record<string, { iconPath: string }>;
  fileNames: IconMap;
  fileExtensions: IconMap;
  languageIds: IconMap;
  folderNames: IconMap;
  folderNamesExpanded: IconMap;
  file: string;
  folder: string;
  folderExpanded: string;
  /** Light-theme overrides (same maps, fewer entries). */
  light?: Partial<
    Pick<
      TreeIconManifest,
      'fileNames' | 'fileExtensions' | 'languageIds' | 'folderNames' | 'folderNamesExpanded'
    >
  >;
}

export type TreeIconKind = 'file' | 'folder';

/** What a custom resolver receives. */
export interface TreeIconContext {
  /** Item label (file or folder name). */
  name: string;
  kind: TreeIconKind;
  /** Folder is expanded. */
  open: boolean;
  /** Resolved color mode is light (theme ships '*_light' variants). */
  light: boolean;
  /** The item being rendered. */
  item: HTMLElement;
}

export interface TreeIconOptions {
  /** Base URL of the 'material-icon-theme' package — must end with '/'. */
  base: string;
  /** Manifest path, relative to 'base'. */
  manifest: string;
  /**
   * Global override — return a theme icon name ('folder-react') or an image URL;
   * 'undefined' / 'null' falls back to the theme rules.
   */
  resolve?: (ctx: TreeIconContext) => string | null | undefined;
}

/** Pinned so a theme release cannot change icons under an app. */
export const TREE_ICONS_VERSION = '5.40.0';

const DEFAULTS: TreeIconOptions = {
  base: `https://cdn.jsdelivr.net/npm/material-icon-theme@${TREE_ICONS_VERSION}/`,
  manifest: 'dist/material-icons.json',
};

let options: TreeIconOptions = { ...DEFAULTS };
let manifest: TreeIconManifest | null = null;
let pending: Promise<TreeIconManifest | null> | null = null;
let failed = false;

/** Change where / how tree icons resolve. Resets the cached manifest when the source moves. */
export function configureTreeIcons(next: Partial<TreeIconOptions>): void {
  const moved =
    (next.base !== undefined && next.base !== options.base) ||
    (next.manifest !== undefined && next.manifest !== options.manifest);
  options = { ...options, ...next };
  if (!options.base.endsWith('/')) options.base += '/';
  if (moved) {
    manifest = null;
    pending = null;
    failed = false;
  }
  if (typeof document !== 'undefined') {
    document.dispatchEvent(new CustomEvent('k3-tree-icons-change', { bubbles: true }));
  }
}

/** Current options (read-only copy). */
export function treeIconOptions(): Readonly<TreeIconOptions> {
  return options;
}

/** Manifest if already loaded — 'null' while loading or after a failure. */
export function treeIconManifest(): TreeIconManifest | null {
  return manifest;
}

/** Load the manifest once (shared promise). Resolves 'null' on network / parse failure. */
export function loadTreeIconManifest(): Promise<TreeIconManifest | null> {
  if (manifest) return Promise.resolve(manifest);
  if (failed) return Promise.resolve(null);
  if (pending) return pending;
  if (typeof fetch !== 'function') return Promise.resolve(null);
  const url = options.base + options.manifest;
  pending = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<TreeIconManifest>;
    })
    .then((json) => {
      manifest = json;
      return json;
    })
    .catch((err: unknown) => {
      failed = true;
      debug.warn('tree', `icon theme manifest unavailable (${url}): ${String(err)}`);
      return null;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

/** Built-in VS Code languageIds for common extensions (theme falls back to them). */
const LANGUAGE_BY_EXT: Record<string, string> = {
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'typescriptreact',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'javascriptreact',
  json: 'json',
  jsonc: 'jsonc',
  md: 'markdown',
  css: 'css',
  scss: 'scss',
  html: 'html',
  yml: 'yaml',
  yaml: 'yaml',
  xml: 'xml',
  sh: 'shellscript',
  py: 'python',
  txt: 'plaintext',
};

/**
 * Theme rules, in VS Code order:
 * folders → folderNames(Expanded) · files → fileNames → fileExtensions
 * (longest compound first: 'a.spec.ts' → 'spec.ts' → 'ts') → languageIds → default.
 * Light variants win when 'light' is true.
 */
export function resolveTreeIconName(
  m: TreeIconManifest,
  name: string,
  kind: TreeIconKind,
  open: boolean,
  light = false,
): string {
  const n = name.trim().toLowerCase();
  const lookup = (
    key: keyof NonNullable<TreeIconManifest['light']>,
    k: string,
  ): string | undefined => (light ? m.light?.[key]?.[k] : undefined) ?? m[key]?.[k];

  if (kind === 'folder') {
    return (
      lookup(open ? 'folderNamesExpanded' : 'folderNames', n) ??
      (open ? m.folderExpanded : m.folder)
    );
  }
  const byName = lookup('fileNames', n);
  if (byName) return byName;
  const parts = n.split('.');
  for (let i = 1; i < parts.length; i++) {
    const hit = lookup('fileExtensions', parts.slice(i).join('.'));
    if (hit) return hit;
  }
  const lang = parts.length > 1 ? LANGUAGE_BY_EXT[parts[parts.length - 1]!] : undefined;
  return (lang && lookup('languageIds', lang)) || m.file;
}

/** True when 'value' is an image URL / path rather than a theme icon name. */
export function isTreeIconUrl(value: string): boolean {
  return /[/:]/.test(value) || /\.(svg|png|webp|gif|jpe?g)$/i.test(value);
}

/** Image URL for a theme icon name (or a URL, returned as-is). */
export function treeIconUrl(nameOrUrl: string): string {
  if (isTreeIconUrl(nameOrUrl)) return nameOrUrl;
  const path = manifest?.iconDefinitions[nameOrUrl]?.iconPath;
  const rel = path ? path.replace(/^(\.\/)?(\.\.\/)?/, '') : `icons/${nameOrUrl}.svg`;
  return options.base + rel.split('/').map(encodeURIComponent).join('/');
}

/**
 * Open-folder counterpart of an override name: 'folder-react' → 'folder-react-open'
 * when the (loaded) theme has it; URLs and unknown names are kept as-is.
 */
export function openVariantOf(nameOrUrl: string): string {
  if (isTreeIconUrl(nameOrUrl) || nameOrUrl.endsWith('-open')) return nameOrUrl;
  const open = `${nameOrUrl}-open`;
  return manifest?.iconDefinitions[open] ? open : nameOrUrl;
}
