/**
 * Declarations of top-level plain `:root { … }` blocks only, in source order
 * (later wins, as in the cascade). Scheme / color-mode / reduced-motion
 * overrides (`:root[data-k3-…]`, `@media …`) are runtime variants: a flat
 * regex used to let the last of them win (e.g. 0ms durations, dark status
 * tones). Multi-line values are collapsed to single spaces.
 *
 * @param {string} src SCSS source
 * @returns {Array<[string, string]>} [name, value] pairs
 */
export function rootDeclarations(src) {
  const text = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const out = [];
  const stack = [];
  let buf = '';
  const flush = () => {
    if (stack.length === 1 && stack[0] === ':root') {
      const m = buf.match(/^\s*(--[a-z0-9-]+)\s*:\s*([\s\S]+)$/i);
      if (m) out.push([m[1], m[2].replace(/\s+/g, ' ').trim()]);
    }
    buf = '';
  };
  for (const ch of text) {
    if (ch === '{') {
      stack.push(buf.trim());
      buf = '';
    } else if (ch === '}') {
      flush();
      stack.pop();
    } else if (ch === ';') {
      flush();
    } else {
      buf += ch;
    }
  }
  return out;
}
