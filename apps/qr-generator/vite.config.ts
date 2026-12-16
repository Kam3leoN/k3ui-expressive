import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const monoRoot = resolve(root, '../..');
const k3uiSrc = resolve(monoRoot, 'packages/k3ui/src');
/* Workspace install: Lit is hoisted to the monorepo root. */
const litRoot = dirname(createRequire(import.meta.url).resolve('lit'));

export default defineConfig({
  root,
  publicDir: false,
  /* Lit @property field decorators need legacy TS mode — without this, prod
   * throws "Unsupported decorator location: field" and the CE never registers. */
  esbuild: {
    tsconfigRaw: {
      compilerOptions: {
        experimentalDecorators: true,
        useDefineForClassFields: false,
      },
    },
  },
  resolve: {
    dedupe: ['lit', 'lit-html', 'lit-element', '@lit/reactive-element'],
    alias: [
      { find: '@k3ui', replacement: k3uiSrc },
      /* Historical UX alias — sources live in k3ui after the merge. */
      { find: '@k3ux', replacement: k3uiSrc },
      { find: /^k3ux$/, replacement: resolve(k3uiSrc, 'ux.ts') },
      { find: /^k3ui$/, replacement: resolve(k3uiSrc, 'index.ts') },
      { find: /^lit$/, replacement: litRoot },
      /* Trailing `/` required: resolve() on Windows drops trailing `/` → lit/decorators.js */
      { find: /^lit\//, replacement: `${litRoot}/` },
    ],
  },
  server: {
    port: 5174,
    strictPort: true,
    open: false,
    host: true,
    fs: {
      allow: [monoRoot, resolve(monoRoot, 'packages/k3ui')],
    },
  },
  build: {
    outDir: resolve(root, 'dist'),
    emptyOutDir: true,
    sourcemap: true,
    target: 'es2022',
  },
  base: './',
});
