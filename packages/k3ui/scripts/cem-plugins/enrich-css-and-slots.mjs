/**
 * CEM plugin — enrich declarations with CSS custom properties scanned from
 * the component module (+ sibling .styles.ts) and normalize slot/part docs.
 *
 * Does not invent attrs; only documents `--k3-*` tokens referenced in styles.
 */

import fs from 'node:fs';
import path from 'node:path';

const CSS_VAR_RE = /--k3-[a-z0-9-]+/gi;

/**
 * @param {string} filePath
 * @returns {string[]}
 */
function collectCssVars(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const src = fs.readFileSync(filePath, 'utf8');
  return [...new Set(src.match(CSS_VAR_RE) ?? [])].sort();
}

/**
 * @returns {import('@custom-elements-manifest/analyzer').Plugin}
 */
export default function enrichCssAndSlots() {
  return {
    name: 'k3ui-enrich-css-and-slots',
    packageLinkPhase({ customElementsManifest, context }) {
      const root = context.dev ? process.cwd() : process.cwd();
      for (const mod of customElementsManifest.modules ?? []) {
        const modFile = path.resolve(root, String(mod.path ?? ''));
        const base = modFile.replace(/\.ts$/, '');
        const styleSibling = `${base}.styles.ts`;
        const vars = [
          ...collectCssVars(modFile),
          ...collectCssVars(styleSibling),
        ];
        const unique = [...new Set(vars)].sort();
        if (!unique.length) continue;

        for (const decl of mod.declarations ?? []) {
          if (!decl.customElement) continue;
          const existing = new Set(
            (decl.cssProperties ?? []).map((p) => p.name),
          );
          decl.cssProperties ??= [];
          for (const name of unique) {
            if (existing.has(name)) continue;
            decl.cssProperties.push({
              name,
              description: `CSS custom property used by ${decl.tagName ?? decl.name}`,
            });
          }
        }
      }
    },
  };
}
