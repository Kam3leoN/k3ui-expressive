/** Shared form-submit test helpers (button / text-field / icon-button). */

export function listenSubmit(form: HTMLFormElement): {
  get count(): number;
  get submitter(): EventTarget | null;
  dispose(): void;
} {
  let count = 0;
  let submitter: EventTarget | null = null;
  const onSubmit = (e: Event): void => {
    e.preventDefault();
    count += 1;
    submitter = (e as SubmitEvent).submitter ?? null;
  };
  form.addEventListener('submit', onSubmit);
  return {
    get count() {
      return count;
    },
    get submitter() {
      return submitter;
    },
    dispose() {
      form.removeEventListener('submit', onSubmit);
    },
  };
}

/** True when ElementInternals.form is wired (happy-dom / Chromium). */
export function hasAssociatedForm(
  el: HTMLElement & { internals?: ElementInternals },
): boolean {
  return !!el.internals?.form;
}
