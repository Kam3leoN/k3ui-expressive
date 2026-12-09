/**
 * "Is it worth animating?" signal for continuous k3ux loops — same contract as
 * k3ui's private `core/visibility.ts` (kept local: k3ux must not depend on
 * private k3ui paths or on a k3ui version that exports it).
 *
 * One shared IntersectionObserver + the page `visibilitychange` event. A loop
 * that subscribes pauses while its element is off-screen, inside a
 * `display: none` ancestor (e.g. an inactive doc page) or the tab is hidden.
 *
 * Without IntersectionObserver (SSR, jsdom) elements always count as visible,
 * so loops behave exactly as before.
 */

type Listener = (active: boolean) => void;

interface Entry {
  listeners: Set<Listener>;
  onScreen: boolean;
  known: boolean;
}

const entries = new Map<Element, Entry>();
let observer: IntersectionObserver | null = null;
let docListening = false;

const pageVisible = (): boolean =>
  typeof document === 'undefined' || document.visibilityState !== 'hidden';

function notify(entry: Entry): void {
  const active = entry.onScreen && pageVisible();
  for (const fn of [...entry.listeners]) fn(active);
}

function onDocVisibility(): void {
  for (const entry of entries.values()) notify(entry);
}

function ensureObserver(): IntersectionObserver | null {
  if (observer || typeof IntersectionObserver !== 'function') return observer;
  observer = new IntersectionObserver(
    (records) => {
      for (const r of records) {
        const entry = entries.get(r.target);
        if (!entry || (entry.known && entry.onScreen === r.isIntersecting)) continue;
        entry.onScreen = r.isIntersecting;
        entry.known = true;
        notify(entry);
      }
    },
    { rootMargin: '64px' },
  );
  return observer;
}

/** True when `el` is subscribed, on screen and the page is visible. */
export function isActivelyVisible(el: Element): boolean {
  const entry = entries.get(el);
  return (entry?.onScreen ?? true) && pageVisible();
}

/**
 * Call `listener(active)` when `el` starts / stops being worth animating.
 * Returns the unsubscribe function (call it from `disconnectedCallback`).
 */
export function observeActiveVisibility(el: Element, listener: Listener): () => void {
  let entry = entries.get(el);
  if (!entry) {
    entry = { listeners: new Set(), onScreen: true, known: false };
    entries.set(el, entry);
    const io = ensureObserver();
    if (io) io.observe(el);
    else entry.known = true;
  }
  entry.listeners.add(listener);
  if (entry.known) {
    const current = entry;
    queueMicrotask(() => {
      if (current.listeners.has(listener)) listener(current.onScreen && pageVisible());
    });
  }
  if (!docListening && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onDocVisibility);
    docListening = true;
  }
  return () => {
    const current = entries.get(el);
    if (!current) return;
    current.listeners.delete(listener);
    if (current.listeners.size > 0) return;
    entries.delete(el);
    observer?.unobserve(el);
    if (entries.size === 0) {
      observer?.disconnect();
      observer = null;
      if (docListening && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onDocVisibility);
        docListening = false;
      }
    }
  };
}
