/**
 * Build deprecated @kam3leon/k3ux shim that re-exports @kam3leon/k3ui/ux.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const k3uiDist = path.resolve(root, '../k3ui/dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const warn = `if (typeof console !== 'undefined' && !globalThis.__K3UX_DEPRECATED__) {
  globalThis.__K3UX_DEPRECATED__ = true;
  console.warn(
    '[deprecated] @kam3leon/k3ux is absorbed into @kam3leon/k3ui — import from @kam3leon/k3ui or @kam3leon/k3ui/ux',
  );
}
`;

fs.writeFileSync(
  path.join(dist, 'k3ux.js'),
  `${warn}export * from '@kam3leon/k3ui/ux';\nexport { default } from '@kam3leon/k3ui';\n`,
);
fs.writeFileSync(
  path.join(dist, 'lazy.js'),
  `${warn}export * from '@kam3leon/k3ui/lazy';\n`,
);
fs.writeFileSync(
  path.join(dist, 'k3ux.d.ts'),
  `/** @deprecated Use @kam3leon/k3ui/ux */\nexport * from '@kam3leon/k3ui/ux';\n`,
);

function copyIfExists(from, to) {
  if (!fs.existsSync(from)) {
    console.warn(`missing ${from} — run k3ui build first`);
    fs.writeFileSync(to, '/* placeholder — build @kam3leon/k3ui first */\n');
    return;
  }
  fs.copyFileSync(from, to);
}

copyIfExists(path.join(k3uiDist, 'k3ux.css'), path.join(dist, 'k3ux.css'));
copyIfExists(
  path.join(k3uiDist, 'holo-effects/k3ux-holo-effects.css'),
  path.join(dist, 'holo-effects.css'),
);

console.log('k3ux stub dist written');
