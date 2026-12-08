/**
 * Toolbar doc page — wires the scroll demos.
 * `scrollTarget` is a property (not an attribute), so each demo toolbar that
 * carries `data-toolbar-scroll` is pointed at the scroller next to it.
 */
type ScrollToolbar = HTMLElement & { scrollTarget: HTMLElement | Window | null };

function wireToolbarScrollDemos(): void {
  document
    .querySelectorAll<ScrollToolbar>('k3-toolbar[data-toolbar-scroll]')
    .forEach((toolbar) => {
      const scroller = toolbar
        .closest('.toolbar-scroll-demo')
        ?.querySelector<HTMLElement>('.toolbar-scroll-demo__scroller');
      if (scroller) toolbar.scrollTarget = scroller;
    });
}

/** Wire once the (lazy) toolbar element is defined, and again on route changes. */
export function initToolbarScrollDemos(): void {
  void customElements.whenDefined('k3-toolbar').then(wireToolbarScrollDemos);
  window.addEventListener('hashchange', wireToolbarScrollDemos);
}

export { wireToolbarScrollDemos };
