import { describe, expect, it } from 'vitest';
import { KbdSpecs, parseKbdKeys } from '../../src/components/feedback/kbd.specs.js';
import { kbdStyles } from '../../src/components/feedback/kbd.styles.js';
import '../../src/components/feedback/kbd.js';

describe('k3-kbd', () => {
  it('parses chord strings', () => {
    expect(parseKbdKeys('Ctrl+K')).toEqual(['Ctrl', 'K']);
    expect(parseKbdKeys('Shift Enter')).toEqual(['Shift', 'Enter']);
    expect(parseKbdKeys('Esc')).toEqual(['Esc']);
    expect(parseKbdKeys('')).toEqual([]);
  });

  it('locks a 20×20 tile + DocSearch type recipe in specs', () => {
    expect(KbdSpecs.tilePx).toBe(20);
    expect(KbdSpecs.tile).toBe('1.25rem');
    expect(KbdSpecs.fontWeight).toBe(400);
    expect(KbdSpecs.tracking).toBe('-0.08em');
    expect(KbdSpecs.defaultSize).toBe('md');
    expect(KbdSpecs.size.md.fontSize).toBe('0.8125rem');
  });

  it('renders keycaps from keys attribute', async () => {
    const el = document.createElement('k3-kbd');
    el.setAttribute('keys', 'Ctrl+K');
    document.body.append(el);
    await customElements.whenDefined('k3-kbd');
    await (el as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    const keys = el.shadowRoot?.querySelectorAll('.key') ?? [];
    expect(keys.length).toBe(2);
    expect(keys[0]?.textContent).toBe('Ctrl');
    expect(keys[1]?.textContent).toBe('K');
    expect(el.shadowRoot?.querySelector('.sep')?.textContent).toBe('+');
    el.remove();
  });

  it('uses light-DOM text as a single key when keys= is empty', async () => {
    const el = document.createElement('k3-kbd');
    el.textContent = 'Esc';
    document.body.append(el);
    await customElements.whenDefined('k3-kbd');
    await (el as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.shadowRoot?.querySelector('.key')?.textContent).toBe('Esc');
    el.remove();
  });

  it('keeps a default slot when keys= and light DOM are empty', async () => {
    const el = document.createElement('k3-kbd');
    document.body.append(el);
    await customElements.whenDefined('k3-kbd');
    await (el as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    expect(el.shadowRoot?.querySelector('slot')).toBeTruthy();
    el.remove();
  });

  it('ships DocSearch gradient + inset shadow fallbacks from specs', () => {
    const cssText = String(kbdStyles);
    expect(cssText).toContain(KbdSpecs.light.gradient);
    expect(cssText).toContain('inset 0 -2px 0 0 #cdcde6');
    expect(cssText).toContain(KbdSpecs.tracking);
    expect(cssText).toMatch(/--k3-kbd-h:\s*var\(--k3-kbd-tile/);
    expect(cssText).not.toMatch(/:host\(\[size='sm'\]\)[^}]*--k3-kbd-h:/);
    expect(cssText).not.toMatch(/:host\(\[size='lg'\]\)[^}]*--k3-kbd-h:/);
  });

  it('keeps JetBrains Mono / code typeface (not Material Symbols) as list trailing', async () => {
    await import('../../src/components/containment/list-item.js');
    await customElements.whenDefined('k3-list-item');
    await customElements.whenDefined('k3-kbd');

    const row = document.createElement('k3-list-item');
    row.setAttribute('interactive', '');
    const kbd = document.createElement('k3-kbd');
    kbd.slot = 'trailing';
    kbd.setAttribute('keys', 'Alt+H');
    kbd.setAttribute('size', 'sm');
    row.append(kbd);
    document.body.append(row);
    await (row as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    await (kbd as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;

    expect(getComputedStyle(kbd).fontFamily.toLowerCase()).not.toContain('material symbols');
    const key = kbd.shadowRoot?.querySelector('.key') as HTMLElement;
    expect(key?.textContent).toBe('Alt');
    expect(getComputedStyle(key).fontFamily.toLowerCase()).not.toContain('material symbols');

    row.remove();
  });
});
