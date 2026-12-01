/**
 * Shared ResizeObserver — one browser observer, many element callbacks.
 * Avoids N observers for N component instances.
 */

type ResizeCallback = (entry: ResizeObserverEntry) => void;

const callbacks = new Map<Element, Set<ResizeCallback>>();
let observer: ResizeObserver | null = null;

function ensureObserver(): ResizeObserver | null {
  if (typeof ResizeObserver === 'undefined') return null;
  if (!observer) {
    observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const set = callbacks.get(entry.target);
        if (!set) continue;
        for (const cb of set) cb(entry);
      }
    });
  }
  return observer;
}

/** Observe 'el' with 'cb'. Returns a disconnect function for this subscription. */
export function observeResize(el: Element, cb: ResizeCallback): () => void {
  const ro = ensureObserver();
  if (!ro) return () => undefined;

  let set = callbacks.get(el);
  if (!set) {
    set = new Set();
    callbacks.set(el, set);
    ro.observe(el);
  }
  set.add(cb);

  return () => {
    const current = callbacks.get(el);
    if (!current) return;
    current.delete(cb);
    if (current.size === 0) {
      callbacks.delete(el);
      ro.unobserve(el);
    }
  };
}
