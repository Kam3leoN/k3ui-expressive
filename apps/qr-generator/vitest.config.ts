import { defineConfig } from 'vitest/config';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const monoRoot = resolve(root, '../..');
const k3uiRoot = resolve(monoRoot, 'packages/k3ui');
const k3uiSrc = resolve(k3uiRoot, 'src');

export default defineConfig({
  root,
  resolve: {
    alias: {
      '@k3ui': k3uiSrc,
      '@k3ux': k3uiSrc,
      k3ux: resolve(k3uiSrc, 'ux.ts'),
      k3ui: resolve(k3uiSrc, 'index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.ts'],
    setupFiles: [resolve(k3uiRoot, 'tests/setup.ts')],
    css: true,
    server: {
      deps: {
        inline: [/@material\/material-color-utilities/],
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    },
  },
});
