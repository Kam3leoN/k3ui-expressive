import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const monoRoot = resolve(root, '../..');
const k3uiSrc = resolve(monoRoot, 'packages/k3ui/src');
const k3uxSrc = resolve(monoRoot, 'packages/k3ux/src');
const hasK3ux = existsSync(resolve(k3uxSrc, 'index.ts'));
/* Workspace install: Lit is hoisted to the monorepo root. */
const litRoot = dirname(createRequire(import.meta.url).resolve('lit'));

const k3uxAliases = hasK3ux
  ? [
      { find: '@k3ux', replacement: k3uxSrc },
      { find: /^k3ux$/, replacement: resolve(k3uxSrc, 'index.ts') },
    ]
  : [];

const fsAllow = [monoRoot, resolve(monoRoot, 'packages/k3ui')];
if (hasK3ux) fsAllow.push(resolve(monoRoot, 'packages/k3ux'));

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
    /* One Lit graph for app + sibling k3ux (Lit is hoisted to the monorepo root). */
    dedupe: ['lit', 'lit-html', 'lit-element', '@lit/reactive-element'],
    alias: [
      { find: '@k3ui', replacement: k3uiSrc },
      ...k3uxAliases,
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
      allow: fsAllow,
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
