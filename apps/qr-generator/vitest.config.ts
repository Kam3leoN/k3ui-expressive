import { defineConfig } from 'vitest/config';
import { dirname, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const monoRoot = resolve(root, '../..');
const k3uiRoot = resolve(monoRoot, 'packages/k3ui');
const k3uiSrc = resolve(k3uiRoot, 'src');
const k3uxSrc = resolve(monoRoot, 'packages/k3ux/src');
const hasK3ux = existsSync(resolve(k3uxSrc, 'index.ts'));

export default defineConfig({
  root,
  resolve: {
    alias: {
      '@k3ui': k3uiSrc,
      ...(hasK3ux
        ? {
            '@k3ux': k3uxSrc,
            k3ux: resolve(k3uxSrc, 'index.ts'),
          }
        : {}),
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
