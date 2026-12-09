import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';
import { rootDeclarations } from './token-declarations.mjs';

/* Repository root, wherever the clone lives (was hard-coded to D:/K3ui). */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokensDir = path.join(root, 'src/tokens');
const out = path.join(root, 'dist/tokens.json');

const files = ['_color.scss', '_type.scss', '_shape.scss', '_motion.scss', '_motion-springs.scss'];
const vars = {};

for (const file of files) {
  const src = fs.readFileSync(path.join(tokensDir, file), 'utf8');
  for (const [name, value] of rootDeclarations(src)) {
    vars[name] = value;
  }
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(
  out,
  JSON.stringify(
    {
      name: 'k3ui',
      version: JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version,
      tokens: vars,
    },
    null,
    2,
  ),
);
console.log(`Wrote ${Object.keys(vars).length} tokens → dist/tokens.json`);
