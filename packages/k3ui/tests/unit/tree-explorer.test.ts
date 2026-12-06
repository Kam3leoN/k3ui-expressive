import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { init } from '../../src/index.js';
import { i18n, ensureLocaleCatalog } from '../../src/i18n/index.js';
import type { K3Tree, K3TreeNode } from '../../src/components/containment/tree.js';
import type { K3TreeItem } from '../../src/components/containment/tree-item.js';
import {
  configureTreeIcons,
  resolveTreeIconName,
  treeIconUrl,
  type TreeIconManifest,
} from '../../src/components/containment/tree-icons.js';

/** Tiny slice of material-icon-theme's dist/material-icons.json. */
const MANIFEST: TreeIconManifest = {
  iconDefinitions: {
    file: { iconPath: './../icons/file.svg' },
    folder: { iconPath: './../icons/folder.svg' },
    'folder-open': { iconPath: './../icons/folder-open.svg' },
    'folder-src': { iconPath: './../icons/folder-src.svg' },
    'folder-src-open': { iconPath: './../icons/folder-src-open.svg' },
    'folder-react': { iconPath: './../icons/folder-react.svg' },
    'folder-react-open': { iconPath: './../icons/folder-react-open.svg' },
    nodejs: { iconPath: './../icons/nodejs.svg' },
    typescript: { iconPath: './../icons/typescript.svg' },
    'test-ts': { iconPath: './../icons/test-ts.svg' },
    markdown: { iconPath: './../icons/markdown.svg' },
    nodejs_light: { iconPath: './../icons/nodejs_light.svg' },
  },
  fileNames: { 'package.json': 'nodejs' },
  fileExtensions: { 'spec.ts': 'test-ts', ts: 'typescript' },
  languageIds: { markdown: 'markdown' },
  folderNames: { src: 'folder-src' },
  folderNamesExpanded: { src: 'folder-src-open' },
  file: 'file',
  folder: 'folder',
  folderExpanded: 'folder-open',
  light: { fileNames: { 'package.json': 'nodejs_light' } },
};

const BASE = 'https://icons.test/mit/';

const settle = async (el: Element) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await (el as K3Tree).updateComplete;
    for (const item of el.querySelectorAll('k3-tree-item'))
      await (item as K3TreeItem).updateComplete;
  }
};

describe('k3-tree — explorer (lazy · connectors · icons · i18n · RTL)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(MANIFEST), { status: 200 })),
    );
    configureTreeIcons({ base: BASE });
  });

  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
    i18n.setLocale('en');
  });

  async function mount(attrs: Partial<K3Tree> = {}, html = ''): Promise<K3Tree> {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-tree', 'k3-tree-item', 'k3-checkbox', 'k3-loading-indicator'],
      theme: { mode: 'light' },
    });
    const el = document.createElement('k3-tree') as K3Tree;
    Object.assign(el, attrs);
    el.innerHTML = html;
    document.body.appendChild(el);
    await settle(el);
    return el;
  }

  const byLabel = (tree: K3Tree, label: string) =>
    [...tree.querySelectorAll('k3-tree-item')].find(
      (i) => (i as K3TreeItem).typeaheadLabel === label,
    ) as K3TreeItem;

  it('resolves Material Icon Theme rules (names › longest extension › languageId › default)', () => {
    expect(resolveTreeIconName(MANIFEST, 'package.json', 'file', false)).toBe('nodejs');
    expect(resolveTreeIconName(MANIFEST, 'Package.JSON', 'file', false)).toBe('nodejs');
    expect(resolveTreeIconName(MANIFEST, 'tree.spec.ts', 'file', false)).toBe('test-ts');
    expect(resolveTreeIconName(MANIFEST, 'tree.ts', 'file', false)).toBe('typescript');
    expect(resolveTreeIconName(MANIFEST, 'README.md', 'file', false)).toBe('markdown');
    expect(resolveTreeIconName(MANIFEST, 'LICENSE', 'file', false)).toBe('file');
    expect(resolveTreeIconName(MANIFEST, 'src', 'folder', true)).toBe('folder-src-open');
    expect(resolveTreeIconName(MANIFEST, 'misc', 'folder', false)).toBe('folder');
    expect(resolveTreeIconName(MANIFEST, 'package.json', 'file', false, true)).toBe('nodejs_light');
    expect(treeIconUrl('https://cdn.example/x.svg')).toBe('https://cdn.example/x.svg');
  });

  it('builds items from data and loads the theme icon on demand (light variants in light mode)', async () => {
    const tree = await mount({
      data: [{ label: 'src', lazy: true }, { label: 'package.json' }],
    });
    await vi.waitFor(() => {
      const img = byLabel(tree, 'package.json').shadowRoot!.querySelector('img.theme-icon');
      expect(img?.getAttribute('src')).toBe(`${BASE}icons/nodejs_light.svg`);
    });
    const src = byLabel(tree, 'src');
    expect(src.isFolder).toBe(true);
    expect(src.shadowRoot!.querySelector('img.theme-icon')?.getAttribute('src')).toBe(
      `${BASE}icons/folder-src.svg`,
    );
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('item icon / open-icon override the theme (file or folder)', async () => {
    const tree = await mount(
      {},
      `<k3-tree-item label="ui" icon="folder-react">
         <k3-tree-item label="logo" icon="https://cdn.example/logo.svg"></k3-tree-item>
       </k3-tree-item>`,
    );
    const ui = byLabel(tree, 'ui');
    const logo = byLabel(tree, 'logo');
    await vi.waitFor(() =>
      expect(ui.shadowRoot!.querySelector('img.theme-icon')?.getAttribute('src')).toBe(
        `${BASE}icons/folder-react.svg`,
      ),
    );
    ui.expand();
    await settle(tree);
    expect(ui.shadowRoot!.querySelector('img.theme-icon')?.getAttribute('src')).toBe(
      `${BASE}icons/folder-react-open.svg`,
    );
    expect(logo.shadowRoot!.querySelector('img.theme-icon')?.getAttribute('src')).toBe(
      'https://cdn.example/logo.svg',
    );
  });

  it('icons="none" drops the icon column unless an item overrides it', async () => {
    const tree = await mount(
      { icons: 'none' },
      `<k3-tree-item label="a"></k3-tree-item><k3-tree-item label="b" icon="typescript"></k3-tree-item>`,
    );
    expect(byLabel(tree, 'a').hasAttribute('data-no-icon')).toBe(true);
    expect(byLabel(tree, 'b').hasAttribute('data-no-icon')).toBe(false);
  });

  it('lazy children load through tree.loader on first expand', async () => {
    const loader = vi.fn(async (item: K3TreeItem): Promise<K3TreeNode[]> => [
      { label: `${item.label}/a.ts` },
      { label: 'nested', lazy: true },
    ]);
    const tree = await mount({ loader, data: [{ label: 'src', lazy: true }] });
    const src = byLabel(tree, 'src');
    expect(src.hasChildItems).toBe(true);
    expect(src.getAttribute('aria-expanded')).toBe('false');
    const ended = new Promise((r) => src.addEventListener('k3-load-end', r, { once: true }));
    src.expand();
    expect(src.loading).toBe(true);
    await ended;
    await settle(tree);
    expect(loader).toHaveBeenCalledOnce();
    expect(src.lazy).toBe(false);
    expect(src.open).toBe(true);
    expect(src.childItems.map((c) => c.label)).toEqual(['src/a.ts', 'nested']);
    expect(tree.items).toHaveLength(3); /* tree cache follows deep insertions */
    src.collapse();
    src.expand();
    expect(loader).toHaveBeenCalledOnce(); /* loaded once */
  });

  it('without a loader, k3-load listeners can append children (waitUntil)', async () => {
    const tree = await mount({}, `<k3-tree-item label="remote" lazy></k3-tree-item>`);
    const remote = byLabel(tree, 'remote');
    tree.addEventListener('k3-load', (e) => {
      const { item, waitUntil } = (e as CustomEvent).detail;
      waitUntil(
        Promise.resolve().then(() => {
          const child = document.createElement('k3-tree-item') as K3TreeItem;
          child.label = 'child';
          item.append(child);
        }),
      );
    });
    expect(await remote.requestExpand()).toBe(true);
    await settle(tree);
    expect(remote.open).toBe(true);
    expect(remote.childItems.map((c) => c.label)).toEqual(['child']);
  });

  it('a failed load keeps the item lazy and shows a localized error', async () => {
    const tree = await mount({
      loader: async () => {
        throw new Error('offline');
      },
      data: [{ label: 'src', lazy: true }],
    });
    const src = byLabel(tree, 'src');
    const failed = new Promise((r) => src.addEventListener('k3-load-error', r, { once: true }));
    src.expand();
    await failed;
    await settle(tree);
    expect(src.lazy).toBe(true);
    expect(src.open).toBe(false);
    const err = src.shadowRoot!.querySelector('.toggle-icon.error');
    expect(err?.getAttribute('aria-label')).toBe('Couldn’t load src');
  });

  it('checked folders cascade to lazily loaded children (k3-checkbox)', async () => {
    const tree = await mount({
      multi: true,
      cascade: true,
      loader: async () => [{ label: 'a.ts' }, { label: 'b.ts' }],
      data: [{ label: 'src', lazy: true }],
    });
    const src = byLabel(tree, 'src');
    expect(src.shadowRoot!.querySelector('k3-checkbox')).toBeTruthy();
    tree.select(src);
    await src.loadChildren();
    await settle(tree);
    expect(src.childItems.every((c) => c.selected)).toBe(true);
    expect(tree.selected).toHaveLength(3);
  });

  it('draws SVG elbow connectors: ├ for middle rows, └ for the last, │ for open ancestors', async () => {
    const tree = await mount(
      {},
      `<k3-tree-item label="root" open>
         <k3-tree-item label="mid" open><k3-tree-item label="deep"></k3-tree-item></k3-tree-item>
         <k3-tree-item label="last"></k3-tree-item>
       </k3-tree-item>`,
    );
    const svgOf = (label: string) =>
      byLabel(tree, label).shadowRoot!.querySelector('svg.connectors');
    expect(svgOf('root')).toBeNull(); /* top level has no parent line */
    /* mid: elbow + rail continuing down to 'last' */
    expect(svgOf('mid')!.querySelector('.elbow')).toBeTruthy();
    expect(svgOf('mid')!.querySelector('.rail')).toBeTruthy();
    /* last: elbow only (└) */
    expect(svgOf('last')!.querySelector('.rail')).toBeNull();
    /* deep: ancestor 'mid' has a later sibling → its rail passes through */
    expect(svgOf('deep')!.querySelector('.rail')!.getAttribute('d')).toMatch(/^M\d+ 0V\d+/);
    tree.hideConnectors = true;
    await settle(tree);
    expect(svgOf('mid')).toBeNull();
  });

  it('translates aria labels (en → fr) via i18n', async () => {
    const tree = await mount({ multi: true }, `<k3-tree-item label="README.md"></k3-tree-item>`);
    const box = () => byLabel(tree, 'README.md').shadowRoot!.querySelector('k3-checkbox')!;
    expect(box().getAttribute('aria-label')).toBe('Select README.md');
    await ensureLocaleCatalog('fr');
    i18n.setLocale('fr');
    await settle(tree);
    await vi.waitFor(() => expect(box().getAttribute('aria-label')).toBe('Sélectionner README.md'));
  });

  it('honours isRtl: mirrored drawing flag and inverted arrow keys', async () => {
    const tree = await mount(
      {},
      `<k3-tree-item label="src"><k3-tree-item label="a.ts"></k3-tree-item></k3-tree-item>`,
    );
    document.documentElement.setAttribute('dir', 'rtl'); /* e.g. i18n.setLocale('he') + app dir */
    const src = byLabel(tree, 'src');
    src.requestUpdate();
    await settle(tree);
    expect(src.hasAttribute('data-rtl')).toBe(true);
    tree.activateItem(src);
    tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(src.open).toBe(true); /* ArrowLeft expands in RTL */
    tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(src.open).toBe(false);
    document.documentElement.removeAttribute('dir');
  });
});
