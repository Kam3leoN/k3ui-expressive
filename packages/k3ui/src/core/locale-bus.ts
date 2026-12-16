/**
 * Single document listener for 'k3-locale-change' — hosts subscribe/unsubscribe
 * instead of each 'K3Element' attaching its own listener.
 */

export type LocaleListener = () => void;

const listeners = new Set<LocaleListener>();
let bound = false;

function onLocaleChange(): void {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* ignore subscriber errors */
    }
  }
}

function ensureBound(): void {
  if (bound || typeof document === 'undefined') return;
  document.addEventListener('k3-locale-change', onLocaleChange);
  bound = true;
}

/** Subscribe — returns an unsubscribe function. */
export function subscribeLocaleChange(fn: LocaleListener): () => void {
  listeners.add(fn);
  ensureBound();
  return () => {
    listeners.delete(fn);
  };
}

/** Clear subscribers + allow re-bind (unit tests with stubbed 'document'). */
export function resetLocaleBusForTests(): void {
  listeners.clear();
  bound = false;
}
