import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@k3ui': resolve(__dirname, 'src'),
      /* Historical alias — UX now lives in this package. */
      '@k3ux': resolve(__dirname, 'src'),
      k3ux: resolve(__dirname, 'src/ux.ts'),
      k3ui: resolve(__dirname, 'src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    /* Sample apps under packages/k3ui/apps (showcase). QR wizard lives at monorepo apps/qr-generator. */
    include: ['tests/unit/**/*.test.ts', 'apps/*/tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    css: true,
    coverage: {
      provider: 'v8',
      include: ['src/components/**'],
      exclude: ['**/*.d.ts', '**/*.styles.ts', '**/index.ts'],
      reporter: ['text', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      /* Soft aim ≥90% lines — no thresholds so CI stays green; publish artifact. */
    },
    server: {
      deps: {
        /* MCU 0.4.0 ships extension-less relative ESM imports Node cannot resolve —
           let Vite transform it like in the browser build. */
        inline: [/@material\/material-color-utilities/, /chart\.js/],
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
