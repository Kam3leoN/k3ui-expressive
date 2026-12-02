/** Minimal form-associated helpers for Lit elements using ElementInternals. */

export type FormSubmitterType = 'button' | 'submit' | 'reset';

export function attachInternals(
  el: HTMLElement & { internals?: ElementInternals },
): ElementInternals {
  if (el.internals) return el.internals;
  // attachInternals must run during construction
  el.internals = el.attachInternals();
  return el.internals;
}

export function setFormValue(
  internals: ElementInternals,
  value: string | null,
  state?: string | null,
): void {
  /* jsdom / older runtimes may lack ElementInternals.setFormValue. */
  if (typeof internals.setFormValue !== 'function') return;
  internals.setFormValue(value, state ?? value);
}

/**
 * Submit / reset the associated form (native form submitter).
 *
 * 'form.requestSubmit(submitter)' rejects form-associated custom elements —
 * patch 'submitEvent.submitter' instead (WICG/webcomponents#814).
 */
export function runFormSubmitterAction(
  el: HTMLElement,
  internals: ElementInternals,
  type: FormSubmitterType | string,
  value = '',
  name = '',
): void {
  const form = internals.form;
  if (!form) return;

  if (type === 'reset') {
    form.reset();
    return;
  }
  if (type !== 'submit') return;

  form.addEventListener(
    'submit',
    (submitEvent: Event) => {
      Object.defineProperty(submitEvent, 'submitter', {
        configurable: true,
        enumerable: true,
        get: () => el,
      });
    },
    { capture: true, once: true },
  );
  setFormValue(internals, name ? value : null);
  form.requestSubmit();
}

/**
 * After a click finishes bubbling (so 'preventDefault' can cancel), run
 * submit/reset on the associated form.
 */
export function scheduleFormSubmitterAction(
  clickEvent: Event,
  el: HTMLElement,
  internals: ElementInternals,
  type: FormSubmitterType | string,
  value = '',
  name = '',
): void {
  queueMicrotask(() => {
    if (clickEvent.defaultPrevented) return;
    runFormSubmitterAction(el, internals, type, value, name);
  });
}

export interface FormEnterSubmitOptions {
  event: KeyboardEvent;
  internals: ElementInternals;
  /** Native control that owns Enter (shadow input). */
  control: Element | null | undefined;
  multiline?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  /** Skip when true (e.g. 'no-form' text-field). */
  noForm?: boolean;
}

/**
 * Implicit form submit on Enter (native '<input>' behavior).
 * Shadow inputs are not associated with the light-DOM '<form>'.
 * Skips IME composition, multiline, disabled/readonly, and non-control targets.
 *
 * @returns true when 'requestSubmit' was called
 */
export function requestAssociatedFormSubmitOnEnter(
  opts: FormEnterSubmitOptions,
): boolean {
  const { event: e, internals, control } = opts;
  if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return false;
  if (opts.multiline || opts.disabled || opts.readonly || opts.noForm) return false;
  const form = internals.form;
  if (!form) return false;

  const t = e.target as Element | null;
  if (
    t &&
    control &&
    t !== control &&
    !(t instanceof Element && t.classList.contains('control'))
  ) {
    return false;
  }

  e.preventDefault();
  form.requestSubmit();
  return true;
}
