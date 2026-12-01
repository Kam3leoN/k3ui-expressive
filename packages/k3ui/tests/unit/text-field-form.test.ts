import { beforeAll, describe, expect, it } from 'vitest';
import { init } from '../../src/index.js';
import type { K3TextField } from '../../src/components/inputs/text-field.js';
import { hasAssociatedForm, listenSubmit } from './helpers/form-submit.js';

beforeAll(async () => {
  window.K3UI_MANUAL = true;
  await init({ components: ['k3-text-field'], theme: { mode: 'light' } });
});

describe('k3-text-field form submit', () => {
  it('Enter requests form submit (not multiline)', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<k3-text-field name="q" label="Query"></k3-text-field>`;
    document.body.append(form);
    const tf = form.querySelector('k3-text-field') as K3TextField;
    await tf.updateComplete;

    if (!hasAssociatedForm(tf)) {
      expect(tf.internals).toBeTruthy();
      form.remove();
      return;
    }

    const sub = listenSubmit(form);
    const input = tf.shadowRoot!.querySelector('input.control')!;
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    expect(sub.count).toBe(1);

    tf.multiline = true;
    await tf.updateComplete;
    const area = tf.shadowRoot!.querySelector('textarea.control')!;
    area.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    expect(sub.count).toBe(1);

    sub.dispose();
    form.remove();
  });
});
