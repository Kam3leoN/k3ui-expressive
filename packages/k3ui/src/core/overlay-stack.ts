/**
 * Shared Escape / overlay stack — modals ('k3-dialog', modal 'k3-sheet', …)
 * and transient floating layers (menu, select listbox, docked pickers).
 *
 * - **Escape**: only the top-most entry closes. Local handlers that still
 *   consume Escape call 'preventDefault()' so a lower modal does not also close
 *   (existing K3UI convention for submenu step-out, etc.).
 * - **Scroll lock** (opt-in, 'K3UI.init({ overlays: { scrollLock: true } })'):
 *   ref-counted 'overflow: hidden' on '<html>' while ≥ 1 **modal** is open, with
 *   'scrollbar-gutter: stable' so the layout does not shift. Transient layers
 *   ('modal: false') join Escape only and do not lock scroll.
 */

export interface OverlayEntry {
  /** Element registered as an open overlay. */
  readonly host: HTMLElement;
  /** Close request when Escape reaches this overlay while it is top-most. */
  readonly onEscape: () => void;
  /**
   * When 'true' (default), counts for scroll lock and 'wouldOpenBeside'.
   * Transient layers (menu, select, docked pickers) pass 'false'.
   */
  readonly modal: boolean;
}

/** Options for 'overlayStack.push'. */
export type OverlayPushOptions = {
  /**
   * Modal overlays (dialog, sheet, modal pickers) contribute to scroll lock
   * and 'wouldOpenBeside'. Transient layers only join the Escape stack.
   * @default true
   */
  modal?: boolean;
};

const stack: OverlayEntry[] = [];
let scrollLockEnabled = false;
let lockedStyle: { overflow: string; gutter: string } | null = null;

function onDocumentKeydown(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
  const top = stack[stack.length - 1];
  if (!top) return;
  e.preventDefault();
  top.onEscape();
}

function syncListener(): void {
  if (typeof document === 'undefined') return;
  if (stack.length === 1) document.addEventListener('keydown', onDocumentKeydown);
  else if (stack.length === 0) document.removeEventListener('keydown', onDocumentKeydown);
}

function modalCount(): number {
  let n = 0;
  for (const e of stack) if (e.modal) n += 1;
  return n;
}

function syncScrollLock(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const shouldLock = scrollLockEnabled && modalCount() > 0;
  if (shouldLock && !lockedStyle) {
    lockedStyle = { overflow: root.style.overflow, gutter: root.style.getPropertyValue('scrollbar-gutter') };
    root.style.setProperty('scrollbar-gutter', 'stable');
    root.style.overflow = 'hidden';
    root.toggleAttribute('data-k3-scroll-locked', true);
  } else if (!shouldLock && lockedStyle) {
    root.style.overflow = lockedStyle.overflow;
    if (lockedStyle.gutter) root.style.setProperty('scrollbar-gutter', lockedStyle.gutter);
    else root.style.removeProperty('scrollbar-gutter');
    root.removeAttribute('data-k3-scroll-locked');
    lockedStyle = null;
  }
}

export const overlayStack = {
  /**
   * Register 'host' as the top-most open overlay (idempotent — moves it to the top).
   * Pass '{ modal: false }' for menus / select / docked pickers (Escape only).
   */
  push(host: HTMLElement, onEscape: () => void, opts?: OverlayPushOptions): void {
    const modal = opts?.modal !== false;
    const i = stack.findIndex((e) => e.host === host);
    if (i !== -1) stack.splice(i, 1);
    stack.push({ host, onEscape, modal });
    if (i === -1) syncListener();
    syncScrollLock();
  },

  /** Unregister 'host' (no-op when absent). */
  remove(host: HTMLElement): void {
    const i = stack.findIndex((e) => e.host === host);
    if (i === -1) return;
    stack.splice(i, 1);
    syncListener();
    syncScrollLock();
  },

  /** True when 'host' is the top-most open overlay (any kind). */
  isTop(host: HTMLElement): boolean {
    return stack[stack.length - 1]?.host === host;
  },

  /** Top-most overlay host (modal or layer), or 'null'. */
  topHost(): HTMLElement | null {
    return stack[stack.length - 1]?.host ?? null;
  },

  /** Top-most **modal** host, or 'null' (ignores transient Escape layers). */
  topModalHost(): HTMLElement | null {
    for (let i = stack.length - 1; i >= 0; i -= 1) {
      if (stack[i]!.modal) return stack[i]!.host;
    }
    return null;
  },

  /**
   * True when opening 'host' from 'anchor' would sit beside an existing
   * modal scrim (anchor outside the top modal). Nested opens from inside
   * the top modal (confirm, menu, etc.) are allowed. Transient layers are ignored.
   */
  wouldOpenBeside(host: HTMLElement, anchor?: HTMLElement | null): boolean {
    const top = this.topModalHost();
    if (!top || top === host) return false;
    if (anchor && top.contains(anchor)) return false;
    if (top.contains(host)) return false;
    return true;
  },

  /** Open overlays (modal + transient), bottom → top. */
  get size(): number {
    return stack.length;
  },

  /** Lock page scroll while a **modal** is open (default off — opt-in). */
  setScrollLock(enabled: boolean): void {
    scrollLockEnabled = enabled;
    syncScrollLock();
  },

  get scrollLock(): boolean {
    return scrollLockEnabled;
  },
};
