/**
 * Invoker Commands helpers — declarative open/close without app JS.
 *
 * Spec: button[commandfor][command] → 'command' event on the target.
 * Custom commands use a '--' prefix (--show · --hide · --toggle).
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API
 */

/** Built-in + custom commands we honour on overlay hosts. */
export const OVERLAY_SHOW_COMMANDS = new Set([
  '--show',
  '--open',
  'show-modal',
  'show-popover',
]);

export const OVERLAY_HIDE_COMMANDS = new Set([
  '--hide',
  '--close',
  'close',
  'hide-popover',
  'request-close',
]);

export const OVERLAY_TOGGLE_COMMANDS = new Set([
  '--toggle',
  'toggle-popover',
]);

export interface InvokerOverlayHost extends HTMLElement {
  open?: boolean;
  show?: () => unknown | Promise<unknown>;
  /** Called without args — hosts treat omitted source as 'api'. */
  hide?: () => unknown | Promise<unknown>;
}

/** Read 'command' from a CommandEvent (or polyfilled CustomEvent). */
export function commandFromEvent(e: Event): string {
  const cmd = (e as Event & { command?: string }).command;
  return typeof cmd === 'string' ? cmd.trim().toLowerCase() : '';
}

/**
 * Attach a 'command' listener that maps --show / --hide / --toggle onto
 * the host's show()/hide()/open API. Returns a disposer.
 */
export function attachOverlayInvokerCommands(host: InvokerOverlayHost): () => void {
  const onCommand = (e: Event): void => {
    const cmd = commandFromEvent(e);
    if (!cmd) return;

    if (OVERLAY_SHOW_COMMANDS.has(cmd)) {
      e.preventDefault();
      void host.show?.();
      return;
    }
    if (OVERLAY_HIDE_COMMANDS.has(cmd)) {
      e.preventDefault();
      void host.hide?.();
      return;
    }
    if (OVERLAY_TOGGLE_COMMANDS.has(cmd)) {
      e.preventDefault();
      if (host.open) void host.hide?.();
      else void host.show?.();
    }
  };

  host.addEventListener('command', onCommand);
  return () => host.removeEventListener('command', onCommand);
}

let polyfillInstalled = false;

/**
 * Click polyfill for browsers without Invoker Commands.
 * Dispatches a non-bubbling 'command' CustomEvent({ command }) on the target.
 * Safe to call multiple times (no-op after first install).
 */
export function installInvokerCommandsPolyfill(root: ParentNode = document): void {
  if (polyfillInstalled || typeof document === 'undefined') return;
  /* Native support — button.command is a string property when implemented. */
  try {
    if ('command' in HTMLButtonElement.prototype) {
      polyfillInstalled = true;
      return;
    }
  } catch {
    /* ignore */
  }
  polyfillInstalled = true;

  root.addEventListener(
    'click',
    (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const btn = t.closest('button[commandfor][command]') as HTMLButtonElement | null;
      if (!btn || btn.disabled) return;
      const id = btn.getAttribute('commandfor');
      const command = btn.getAttribute('command');
      if (!id || !command) return;
      const target = document.getElementById(id);
      if (!target) return;
      const ev = new CustomEvent('command', {
        bubbles: false,
        cancelable: true,
        detail: { command, source: btn },
      });
      Object.defineProperty(ev, 'command', { value: command });
      Object.defineProperty(ev, 'source', { value: btn });
      target.dispatchEvent(ev);
    },
    true,
  );
}
