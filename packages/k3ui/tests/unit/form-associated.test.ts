import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  attachInternals,
  requestAssociatedFormSubmitOnEnter,
  runFormSubmitterAction,
  scheduleFormSubmitterAction,
} from '../../src/core/form-associated.js';
import { hasAssociatedForm, listenSubmit } from './helpers/form-submit.js';

describe('form-associated helpers', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('attachInternals is idempotent', () => {
    class Tmp extends HTMLElement {
      internals = attachInternals(this);
    }
    if (!customElements.get('k3-tmp-fa')) {
      customElements.define('k3-tmp-fa', Tmp);
    }
    const el = document.createElement('k3-tmp-fa') as InstanceType<typeof Tmp>;
    host.append(el);
    expect(attachInternals(el)).toBe(el.internals);
  });

  it('runFormSubmitterAction submit/reset when form is associated', async () => {
    class Sub extends HTMLElement {
      static formAssociated = true;
      internals = attachInternals(this);
    }
    if (!customElements.get('k3-tmp-sub')) {
      customElements.define('k3-tmp-sub', Sub);
    }

    host.innerHTML = `
      <form>
        <input name="q" value="init" />
        <k3-tmp-sub></k3-tmp-sub>
      </form>
    `;
    const form = host.querySelector('form')!;
    const el = host.querySelector('k3-tmp-sub') as InstanceType<typeof Sub>;
    const input = form.querySelector('input')!;

    if (!hasAssociatedForm(el)) {
      expect(el.internals).toBeTruthy();
      return;
    }

    const sub = listenSubmit(form);
    runFormSubmitterAction(el, el.internals, 'submit', 'v', 'n');
    expect(sub.count).toBe(1);
    expect(sub.submitter).toBe(el);

    input.value = 'changed';
    runFormSubmitterAction(el, el.internals, 'reset');
    expect(input.value).toBe('init');
    sub.dispose();
  });

  it('scheduleFormSubmitterAction respects defaultPrevented', async () => {
    class Sub extends HTMLElement {
      static formAssociated = true;
      internals = attachInternals(this);
    }
    if (!customElements.get('k3-tmp-sched')) {
      customElements.define('k3-tmp-sched', Sub);
    }
    host.innerHTML = `<form><k3-tmp-sched></k3-tmp-sched></form>`;
    const form = host.querySelector('form')!;
    const el = host.querySelector('k3-tmp-sched') as InstanceType<typeof Sub>;
    if (!hasAssociatedForm(el)) return;

    const sub = listenSubmit(form);
    const ev = new Event('click', { cancelable: true });
    ev.preventDefault();
    scheduleFormSubmitterAction(ev, el, el.internals, 'submit');
    await Promise.resolve();
    expect(sub.count).toBe(0);
    sub.dispose();
  });

  it('requestAssociatedFormSubmitOnEnter guards multiline / IME / noForm', () => {
    class Field extends HTMLElement {
      static formAssociated = true;
      internals = attachInternals(this);
    }
    if (!customElements.get('k3-tmp-enter')) {
      customElements.define('k3-tmp-enter', Field);
    }
    host.innerHTML = `<form><k3-tmp-enter></k3-tmp-enter></form>`;
    const form = host.querySelector('form')!;
    const el = host.querySelector('k3-tmp-enter') as InstanceType<typeof Field>;
    const control = document.createElement('input');
    control.className = 'control';
    el.append(control);

    if (!hasAssociatedForm(el)) return;

    const sub = listenSubmit(form);
    const fire = (extra: Partial<KeyboardEventInit> = {}) =>
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        ...extra,
      });

    expect(
      requestAssociatedFormSubmitOnEnter({
        event: fire({ isComposing: true }),
        internals: el.internals,
        control,
      }),
    ).toBe(false);

    expect(
      requestAssociatedFormSubmitOnEnter({
        event: fire(),
        internals: el.internals,
        control,
        multiline: true,
      }),
    ).toBe(false);

    expect(
      requestAssociatedFormSubmitOnEnter({
        event: fire(),
        internals: el.internals,
        control,
        noForm: true,
      }),
    ).toBe(false);

    const ok = fire();
    Object.defineProperty(ok, 'target', { value: control });
    expect(
      requestAssociatedFormSubmitOnEnter({
        event: ok,
        internals: el.internals,
        control,
      }),
    ).toBe(true);
    expect(sub.count).toBe(1);
    sub.dispose();
  });
});
