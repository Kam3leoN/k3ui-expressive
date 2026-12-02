/**
 * Unbundled ESM build → dist/es/
 *   - preserveModules (one file per source module)
 *   - Lit external (peer dependency)
 *   - Entry per catalog component + base API
 * Enables bundlers to tree-shake down to ~button-sized graphs (M3 Expressive-style).
 */
import { defineConfig } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { stripDocLocales, skipStylesheet } from './scripts/build-plugins.mjs';
import { closure, readCatalog, readDeps, sourceFile } from './scripts/registry-graph.mjs';

const catalog = readCatalog();
const deps = readDeps();
const byTag = new Map(catalog.map((c) => [c.tag, c]));
const ENTRY_DIR = resolve(__dirname, '.temp/es-entries');
mkdirSync(ENTRY_DIR, { recursive: true });

for (const { tag } of catalog) {
  const spec = (t: string): string =>
    JSON.stringify(relative(ENTRY_DIR, sourceFile(byTag.get(t)!)).replace(/\\/g, '/'));
  const children = closure([tag], catalog, deps)
    .filter((t) => t !== tag)
    .map((t) => `import ${spec(t)};`);
  writeFileSync(
    resolve(ENTRY_DIR, `${tag}.ts`),
    `${children.join('\n')}\nexport * from ${spec(tag)};\nexport { default } from ${spec(tag)};\n`,
  );
}

const entries: Record<string, string> = {
  index: resolve(__dirname, 'src/base.ts'),
  dnd: resolve(__dirname, 'src/dnd.ts'),
  ...Object.fromEntries(
    catalog.map(({ tag }) => [`components/${tag}`, resolve(ENTRY_DIR, `${tag}.ts`)]),
  ),
  'icons/rounded/search': resolve(__dirname, 'src/icons/rounded/search.ts'),
  'icons/rounded/home': resolve(__dirname, 'src/icons/rounded/home.ts'),
  'icons/rounded/settings': resolve(__dirname, 'src/icons/rounded/settings.ts'),
  'icons/rounded/close': resolve(__dirname, 'src/icons/rounded/close.ts'),
  'icons/rounded/favorite': resolve(__dirname, 'src/icons/rounded/favorite.ts'),
  'icons/rounded': resolve(__dirname, 'src/icons/rounded/index.ts'),
};

export default defineConfig({
  define: { __K3UI_LIB__: 'true' },
  plugins: [skipStylesheet(), stripDocLocales()],
  resolve: {
    alias: { '@k3ui': resolve(__dirname, 'src') },
  },
  build: {
    outDir: 'dist/es',
    emptyOutDir: true,
    lib: {
      entry: entries,
      formats: ['es'],
    },
    assetsInlineLimit: 0,
    rollupOptions: {
      external: [
        'lit',
        'lit/decorators.js',
        /^lit\//,
        '@material/material-color-utilities',
        /^@material\/material-color-utilities/,
        'material-shapes-ts',
        /^material-shapes-ts/,
      ],
      output: {
        preserveModules: true,
        preserveModulesRoot: resolve(__dirname, 'src'),
        entryFileNames: '[name].js',
        // Keep generated entries under components/
        hoistTransitiveImports: false,
      },
    },
    sourcemap: true,
    minify: false,
    target: 'es2022',
  },
});
