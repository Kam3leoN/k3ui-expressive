import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

/** Compat stylesheet export `@kam3leon/k3ui/k3ux.css` (FOUC placeholders). */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scss = path.join(root, 'src/styles/k3ux.scss');
const out = path.join(root, 'dist/k3ux.css');
fs.mkdirSync(path.dirname(out), { recursive: true });
const { css } = sass.compile(scss, { style: 'compressed' });
fs.writeFileSync(out, css);
console.log(`dist/k3ux.css written (${(css.length / 1024).toFixed(2)} kB)`);
