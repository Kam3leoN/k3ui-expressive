/**
 * Precompute default light/dark CSS vars for seed #3F51B5 · tonalspot · 2025.
 * MCU stays out of the lazy base — only loaded when the theme leaves these defaults.
 */
import { build as esbuild } from 'esbuild';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outJson = resolve(root, 'src/theme/default-schemes.json');
const tmp = resolve(root, '.temp/gen-default-theme.mjs');

mkdirSync(dirname(tmp), { recursive: true });

const entry = resolve(root, 'scripts/gen-default-theme-entry.ts');
writeFileSync(
  entry,
  `
import { themeCssVars } from '../src/theme/mcu-scheme.ts';

const light = themeCssVars({ seed: '#3F51B5', dark: false, variant: 'tonalspot', contrast: 'default', specVersion: '2025' });
const dark = themeCssVars({ seed: '#3F51B5', dark: true, variant: 'tonalspot', contrast: 'default', specVersion: '2025' });
const amoled = themeCssVars({ seed: '#3F51B5', dark: true, variant: 'tonalspot', contrast: 'default', specVersion: '2025', amoled: true });

export default {
  meta: { seed: '#3F51B5', variant: 'tonalspot', contrast: 'default', spec: '2025' },
  light,
  dark,
  amoled,
};
`,
);

await esbuild({
  entryPoints: [entry],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmp,
  logLevel: 'silent',
});

const mod = await import(pathToFileURL(tmp).href + `?t=${Date.now()}`);
const data = mod.default;
writeFileSync(outJson, `${JSON.stringify(data, null, 2)}\n`);
console.log(
  `Wrote ${outJson} (${Buffer.byteLength(JSON.stringify(data))} B, light=${Object.keys(data.light).length} vars)`,
);
