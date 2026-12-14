import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import dts from 'vite-plugin-dts';

export default defineConfig({
  define: { __K3UX_LIB__: 'true' },
  plugins: [
    dts({
      include: ['src'],
      outDir: 'dist',
      /* Ambient peer `k3ui` typings break api-extractor rollup. */
      rollupTypes: false,
      entryRoot: 'src',
      insertTypesEntry: true,
      exclude: ['types/**'],
    }),
  ],
  resolve: {
    alias: {
      '@k3ux': resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'K3UX',
      formats: ['es'],
      fileName: () => 'k3ux.js',
    },
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      /* Browser drop-in (Blog /vendor) : bundle lit + chart ; seul peer = k3ui (import map). */
      external: ['k3ui'],
      output: {
        inlineDynamicImports: true,
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) return 'k3ux.css';
          return assetInfo.name ?? 'asset';
        },
      },
    },
    sourcemap: true,
    minify: 'esbuild',
    target: 'es2022',
  },
});
