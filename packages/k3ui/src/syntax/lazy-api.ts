/**
 * Lazy syntax API — grammars stay out of the lazy base until first use
 * (typically 'k3-codeblock' or 'K3UI.syntax.*').
 */
import type { K3Syntax, SyntaxLanguagePack } from './index.js';

import type * as SyntaxNs from './index.js';
type SyntaxModule = typeof SyntaxNs;

let mod: SyntaxModule | null = null;
let loading: Promise<SyntaxModule> | null = null;

export async function loadSyntax(): Promise<SyntaxModule> {
  if (mod) return mod;
  loading ??= import('./index.js').then((m) => {
    mod = m;
    return m;
  });
  return loading;
}

function syncSyntax(): SyntaxModule | null {
  return mod;
}

/**
 * Proxy matching {@link K3Syntax}. Sync methods use the module once loaded;
 * before that, 'highlight' returns escaped plain text and 'load' fetches the pack.
 */
export const syntaxLazy: K3Syntax = {
  get version() {
    return syncSyntax()?.syntax.version ?? '0';
  },
  resolve(language) {
    return syncSyntax()?.syntax.resolve(language) ?? (language || 'plain').toLowerCase();
  },
  isReady(language) {
    return syncSyntax()?.syntax.isReady(language) ?? language === 'plain';
  },
  isKnown(language) {
    return syncSyntax()?.syntax.isKnown(language) ?? language === 'plain';
  },
  highlight(code, language) {
    const s = syncSyntax()?.syntax;
    if (!s) {
      /* Escape until grammars load — codeblock awaits load() first. */
      return code
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
    }
    return s.highlight(code, language);
  },
  async load(language) {
    const m = await loadSyntax();
    return m.syntax.load(language);
  },
  use(pack: SyntaxLanguagePack) {
    void loadSyntax().then((m) => m.syntax.use(pack));
  },
  languages() {
    return syncSyntax()?.syntax.languages() ?? [];
  },
};
