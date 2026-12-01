import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import {
  commandFromEvent,
  attachOverlayInvokerCommands,
  OVERLAY_SHOW_COMMANDS,
} from '../../src/core/invoker-commands.js';
import { init } from '../../src/bootstrap/init.js';

describe('invoker-commands', () => {
  it('recognizes overlay show commands', () => {
    expect(OVERLAY_SHOW_COMMANDS.has('--show')).toBe(true);
    expect(OVERLAY_SHOW_COMMANDS.has('show-modal')).toBe(true);
  });

  it('reads command from CommandEvent-like objects', () => {
    const e = new CustomEvent('command');
    Object.defineProperty(e, 'command', { value: '--Hide' });
    expect(commandFromEvent(e)).toBe('--hide');
  });
});

describe('k3-dialog Invoker Commands', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    await init({ components: ['k3-dialog', 'k3-button'], theme: { mode: 'light' } });
  });

  afterEach(() => {
    host.remove();
  });

  it('opens on --show command event', async () => {
    host.innerHTML = `<k3-dialog id="dlg"><span slot="headline">Hi</span></k3-dialog>`;
    const dlg = host.querySelector('k3-dialog') as HTMLElement & {
      open: boolean;
      show: () => Promise<boolean>;
      updateComplete: Promise<boolean>;
    };
    await dlg.updateComplete;
    const ev = new CustomEvent('command', { cancelable: true });
    Object.defineProperty(ev, 'command', { value: '--show' });
    dlg.dispatchEvent(ev);
    await dlg.updateComplete;
    /* show() is async — allow enter to start */
    await new Promise((r) => setTimeout(r, 50));
    expect(dlg.open).toBe(true);
  });

  it('attachOverlayInvokerCommands wires show/hide', async () => {
    const el = document.createElement('div') as unknown as HTMLElement & {
      open: boolean;
      show: () => void;
      hide: () => void;
    };
    el.open = false;
    el.show = () => {
      el.open = true;
    };
    el.hide = () => {
      el.open = false;
    };
    const dispose = attachOverlayInvokerCommands(el);
    const showEv = new CustomEvent('command', { cancelable: true });
    Object.defineProperty(showEv, 'command', { value: '--show' });
    el.dispatchEvent(showEv);
    expect(el.open).toBe(true);
    const hideEv = new CustomEvent('command', { cancelable: true });
    Object.defineProperty(hideEv, 'command', { value: '--hide' });
    el.dispatchEvent(hideEv);
    expect(el.open).toBe(false);
    dispose();
  });
});
