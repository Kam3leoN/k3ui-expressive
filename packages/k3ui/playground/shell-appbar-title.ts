/**
 * Docs app bar title: "K3[ui] Expressive" is the small app bar title and the
 * visited page its subtitle — component, utility, style, animation… The
 * subtitle keeps its `data-i18n` key so a locale switch re-translates it with
 * the rest of the page.
 */
export interface ShellTitleDeps {
  /** i18n key of a catalogued page title (components, utilities, styles…). */
  titleKeyFor: (pageId: string) => string | undefined;
  t: (key: string) => string;
}

export const SHELL_HOME_TITLE_KEY = 'playground.rail.home';

function pageSelector(pageId: string): string {
  /* jsdom has no CSS.escape — page ids are plain slugs, quote-escape is enough there. */
  const id =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(pageId)
      : pageId.replace(/["\\]/g, '\\$&');
  return `.comp-page[data-page="${id}"]`;
}

/** i18n key naming the page: home, then the catalog, then the page `<h1>`. */
export function shellPageTitleKey(
  pageId: string,
  deps: ShellTitleDeps,
  root: ParentNode = document,
): string | null {
  if (pageId === 'home') return SHELL_HOME_TITLE_KEY;
  const fromCatalog = deps.titleKeyFor(pageId);
  if (fromCatalog) return fromCatalog;
  return root.querySelector(`${pageSelector(pageId)} h1[data-i18n]`)?.getAttribute('data-i18n') || null;
}

/** Write the visited page into the app bar subtitle (`#shell-page-title`). */
export function syncShellAppBarTitle(
  pageId: string,
  deps: ShellTitleDeps,
  root: Document = document,
): void {
  const el = root.getElementById('shell-page-title');
  if (!el) return;
  const key = shellPageTitleKey(pageId, deps, root);
  if (key) {
    el.setAttribute('data-i18n', key);
    el.textContent = deps.t(key);
    return;
  }
  el.removeAttribute('data-i18n');
  el.textContent = root.querySelector(`${pageSelector(pageId)} h1`)?.textContent?.trim() ?? '';
}
