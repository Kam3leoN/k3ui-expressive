import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/**
 * Opt-in UX drop-in (ex-k3ux) — outside the main k3ui.js gzip budget.
 * Bundles Lit + chart.js so /vendor/k3ui/ux.js works without an import map
 * (Blog theme, static hosts).
 */
export default defineConfig({
  define: { __K3UI_LIB__: 'true' },
  resolve: {
    alias: {
      '@k3ui': resolve(__dirname, 'src'),
    },
  },
  build: {
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/ux.ts'),
      name: 'K3UIUX',
      formats: ['es'],
      fileName: () => 'ux.js',
    },
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: () => 'ux.css',
      },
    },
    sourcemap: true,
    minify: 'esbuild',
    target: 'es2022',
  },
});
