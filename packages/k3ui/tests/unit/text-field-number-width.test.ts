import { describe, expect, it } from 'vitest';
import '../../src/components/inputs/text-field.js';
import type { default as K3TextField } from '../../src/components/inputs/text-field.js';
import { textFieldStyles } from '../../src/components/inputs/text-field.styles.js';

describe('k3-text-field number / tel input min-width', () => {
  it('lets text inputs grow (width:0 + flex) and keeps a small floor for number/tel', () => {
    const css = String(textFieldStyles);
    expect(css).toMatch(/input\.control\s*\{[^}]*width:\s*0/s);
    expect(css).toMatch(/input\.control\s*\{[^}]*min-width:\s*var\(--k3-text-field-input-min-width,\s*0\)/s);
    expect(css).toMatch(/position:\s*absolute/);
    expect(css).toMatch(
      /:host\(\[type='number'\]\)\s*input\.control\s*,\s*:host\(\[type='tel'\]\)\s*input\.control\s*\{[^}]*min-width:\s*var\(--k3-text-field-input-min-width,\s*3ch\)/s,
    );
  });

  it('hides native number spinners so trailing ± controls can replace them', () => {
    const css = String(textFieldStyles);
    expect(css).toMatch(/::-webkit-inner-spin-button/);
    expect(css).toMatch(/appearance:\s*textfield/);
  });

  it('sets size=1 so native size=20 does not clip long placeholders', async () => {
    const el = document.createElement('k3-text-field') as K3TextField;
    el.placeholder =
      'Posez une question sur un composant, un token ou du markup…';
    document.body.appendChild(el);
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('input.control');
    expect(input?.getAttribute('size')).toBe('1');
    el.remove();
  });
});
