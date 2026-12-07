/**
 * Doc pill tabs scroll horizontally below 905dp (playground.css § 5 — M3
 * scrollable tabs). Keep the selected tab inside the row after a tap or a deep
 * link (#/buttons/accessibility) so its pill is never off-screen.
 *
 * Horizontal only: adjusts the tablist's own scrollLeft (never scrollIntoView,
 * which could also move .shell-scroll). Relative deltas work in LTR and RTL.
 * No-op while the row fits (desktop / expanded).
 */
type DocTabsHost = HTMLElement & {
  updateComplete?: Promise<unknown>;
  requestUpdate?: () => void;
};

let dirWatch: MutationObserver | null = null;

/*
 * Settings → Direction flips html[dir]. The row switches between scrollable
 * (LTR) and fixed (RTL) without resizing the tablist, so its ResizeObserver
 * never fires: re-render once so the pill indicator re-measures.
 */
function watchDirection(): void {
  if (dirWatch || typeof MutationObserver === 'undefined') return;
  dirWatch = new MutationObserver(() => {
    document.querySelectorAll<DocTabsHost>('k3-tabs.doc-page-tabs').forEach((tabs) => {
      tabs.requestUpdate?.();
      revealActiveDocTab(tabs);
    });
  });
  dirWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
}

export function revealActiveDocTab(tabs: HTMLElement | null): void {
  if (!tabs) return;
  watchDirection();
  void Promise.resolve((tabs as DocTabsHost).updateComplete).then(() => {
    const root = tabs.shadowRoot;
    const row = root?.querySelector<HTMLElement>('[part="tablist"]');
    const active = root?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!row || !active || row.scrollWidth <= row.clientWidth + 1) return;
    const r = row.getBoundingClientRect();
    const a = active.getBoundingClientRect();
    const pad = 16; /* 16dp — show the neighbour's edge as a scroll cue */
    if (a.left < r.left) row.scrollLeft -= r.left - a.left + pad;
    else if (a.right > r.right) row.scrollLeft += a.right - r.right + pad;
  });
}
