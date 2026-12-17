/**
 * Shared pointer hit-test for menu hosts and nested submenu flyouts.
 *
 * Nested flyouts use the popover top-layer — they stay in the shadow tree but
 * leave the host's ':hover', so root dismiss must test flyout panels explicitly
 * (and via elementFromPoint), not only 'contains' / ':hover' on the menu.
 */

/** Collect every open (or closing) submenu flyout under a menu / item host. */
export function collectOpenMenuFlyouts(root: ParentNode): HTMLElement[] {
  const out: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();
  const push = (flyout: Element | null | undefined): void => {
    if (!(flyout instanceof HTMLElement) || seen.has(flyout)) return;
    seen.add(flyout);
    out.push(flyout);
  };
  /* Own flyout when 'root' is a menu-item with an open panel. */
  if (root instanceof Element && root.localName === 'k3-menu-item') {
    push(root.shadowRoot?.querySelector('.flyout'));
  }
  for (const item of root.querySelectorAll(
    'k3-menu-item[submenu-open], k3-menu-item[data-closing]',
  )) {
    push(item.shadowRoot?.querySelector('.flyout'));
  }
  return out;
}

/**
 * True if 'node' is inside 'root', any listed flyout, or reachable by walking
 * up through shadow hosts into those trees.
 */
export function isNodeInMenuSubtree(
  root: Element,
  node: EventTarget | Node | null,
  flyouts: Iterable<Element | null | undefined> = collectOpenMenuFlyouts(root),
): boolean {
  if (!(node instanceof Node)) return false;
  if (root.contains(node)) return true;
  for (const flyout of flyouts) {
    if (flyout instanceof Node && flyout.contains(node)) return true;
  }
  let el: Element | null = node instanceof Element ? node : node.parentElement;
  while (el) {
    if (el === root || root.contains(el)) return true;
    for (const flyout of flyouts) {
      if (flyout instanceof Element && (el === flyout || flyout.contains(el))) return true;
    }
    const tree = el.getRootNode();
    if (tree instanceof ShadowRoot) {
      const host = tree.host;
      if (host === root || root.contains(host)) return true;
      for (const flyout of flyouts) {
        if (flyout instanceof Element && (host === flyout || flyout.contains(host))) return true;
      }
      el = host;
      continue;
    }
    el = el.parentElement;
  }
  return false;
}
