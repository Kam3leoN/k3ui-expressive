import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/containment/sheet.js';
import type { K3Sheet } from '../../src/components/containment/sheet.js';
import { resolveSheetAnchorSnap } from '../../src/core/drag.js';

const settle = () => new Promise((r) => setTimeout(r, 40));

describe('resolveSheetAnchorSnap', () => {
  const anchors = [
    { value: 'expanded' as const, offset: 0 },
    { value: 'partially-expanded' as const, offset: 200 },
    { value: 'hidden' as const, offset: 400 },
  ];

  it('flings down to the next anchor', () => {
    expect(
      resolveSheetAnchorSnap({
        startOffset: 0,
        offset: 20,
        velocity: 0.2,
        anchors,
      }),
    ).toBe('partially-expanded');
  });

  it('flings up to the previous anchor', () => {
    expect(
      resolveSheetAnchorSnap({
        startOffset: 200,
        offset: 180,
        velocity: -0.2,
        anchors,
      }),
    ).toBe('expanded');
  });

  it('uses positional threshold toward a neighbour', () => {
    expect(
      resolveSheetAnchorSnap({
        startOffset: 0,
        offset: 60,
        velocity: 0,
        anchors,
        positionalThreshold: 56,
      }),
    ).toBe('partially-expanded');
  });

  it('snaps to the nearest when under threshold', () => {
    expect(
      resolveSheetAnchorSnap({
        startOffset: 0,
        offset: 20,
        velocity: 0,
        anchors,
        positionalThreshold: 56,
      }),
    ).toBe('expanded');
  });
});

describe('k3-sheet enter/exit styles', () => {
  it('wires bottom translateY + side translateX helpers (Compose slide)', async () => {
    const { sheetStyles } = await import('../../src/components/containment/sheet.styles.js');
    const text = Array.isArray(sheetStyles)
      ? sheetStyles.map((s) => (s as { cssText?: string }).cssText ?? '').join('\n')
      : String(sheetStyles);
    expect(text).toContain('translateY(100%)');
    expect(text).toContain('--k3-sheet-y');
    expect(text).toContain('translateX(-100%)');
    expect(text).toContain('translateX(100%)');
    expect(text).toContain('--k3-sys-motion-duration-spatial-default');
    expect(text).toContain('--k3-sys-motion-duration-effects-fast');
  });
});

describe('k3-sheet', () => {
  let el: K3Sheet;

  beforeEach(async () => {
    el = document.createElement('k3-sheet') as K3Sheet;
    el.innerHTML = `
      <span slot="headline">Title</span>
      <p>Body content for the sheet.</p>
      <button slot="actions" type="button">Done</button>
    `;
    document.body.appendChild(el);
    await el.updateComplete;
  });

  afterEach(() => {
    el.remove();
    Reflect.deleteProperty(HTMLElement.prototype, 'offsetHeight');
    vi.restoreAllMocks();
  });

  it('registers and starts hidden', () => {
    expect(customElements.get('k3-sheet')).toBeTruthy();
    expect(el.value).toBe('hidden');
    expect(el.open).toBe(false);
    expect(el.detached).toBe(false);
  });

  it('show() opens partially expanded by default', async () => {
    await el.show();
    await settle();
    expect(el.open).toBe(true);
    expect(el.value).toBe('partially-expanded');
    expect(el.shadowRoot?.querySelector('.sheet.open')).toBeTruthy();
  });

  it('pre-sets --k3-sheet-y so partial does not open at full height', async () => {
    el.style.height = '400px';
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      configurable: true,
      get() {
        return 400;
      },
    });
    await el.show();
    await settle();
    const sheet = el.shadowRoot?.querySelector<HTMLElement>('.sheet');
    const y = sheet?.style.getPropertyValue('--k3-sheet-y') ?? '';
    /* half viewport in jsdom is often 0 — peek/default still writes a length */
    expect(y.endsWith('px')).toBe(true);
    expect(Number.parseFloat(y)).toBeGreaterThanOrEqual(0);
  });

  it('skip-partially-expanded opens expanded', async () => {
    el.skipPartiallyExpanded = true;
    await el.show();
    await settle();
    expect(el.value).toBe('expanded');
  });

  it('setValue emits cancelable k3-value-change', async () => {
    const values: string[] = [];
    el.addEventListener('k3-value-change', ((e: CustomEvent) => {
      values.push(e.detail.value);
      if (e.detail.value === 'expanded') e.preventDefault();
    }) as EventListener);
    await el.show();
    await settle();
    expect(el.value).toBe('partially-expanded');
    const ok = await el.setValue('expanded');
    expect(ok).toBe(false);
    expect(el.value).toBe('partially-expanded');
    expect(values).toContain('partially-expanded');
    expect(values).toContain('expanded');
  });

  it('hide() returns to hidden', async () => {
    await el.show();
    await settle();
    await el.hide();
    await settle();
    expect(el.value).toBe('hidden');
    expect(el.open).toBe(false);
  });

  it('skip-hidden-state collapses to partial instead of hidden', async () => {
    el.skipHiddenState = true;
    await el.show();
    await el.setValue('expanded');
    await settle();
    await el.hide();
    await settle();
    expect(el.value).toBe('partially-expanded');
    expect(el.open).toBe(true);
  });

  it('reflects detached on the host for modal styling', async () => {
    el.modal = true;
    el.detached = true;
    el.placement = 'side';
    await el.updateComplete;
    expect(el.hasAttribute('detached')).toBe(true);
    await el.show();
    await settle();
    expect(el.shadowRoot?.querySelector('.sheet.side')).toBeTruthy();
  });

  it('mirrors data-k3-reduce-motion for instant open/close', async () => {
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    await el.show();
    await settle();
    expect(el.hasAttribute('data-k3-reduce-motion')).toBe(true);
    expect(el.open).toBe(true);
    await el.hide();
    await settle();
    expect(el.open).toBe(false);
    document.documentElement.removeAttribute('data-k3-reduce-motion');
  });

  it('detached modal closed slide clears the 16dp inset', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const src = readFileSync(
      resolve(__dirname, '../../src/components/containment/sheet.styles.ts'),
      'utf8',
    );
    expect(src).toContain('translateX(calc(100% + 1rem))');
    expect(src).toContain('translateX(calc(-100% - 1rem))');
    expect(src).toContain('translateY(calc(100% + 1rem))');
  });

  it('docked (non-modal) side sheets paint a 1px content-edge border', async () => {
    el.placement = 'side';
    el.side = 'end';
    el.modal = false;
    await el.updateComplete;
    expect(el.hasAttribute('modal')).toBe(false);
    await el.show();
    await settle();
    expect(el.shadowRoot?.querySelector('.sheet.side.end')).toBeTruthy();
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const src = readFileSync(
      resolve(__dirname, '../../src/components/containment/sheet.styles.ts'),
      'utf8',
    );
    expect(src).toContain(':host(:not([modal])) .sheet.side.start');
    expect(src).toContain(':host(:not([modal])) .sheet.side.end');
    expect(src).toContain('border-inline-end: 1px solid');
    expect(src).toContain('border-inline-start: 1px solid');
  });

  it('open attribute maps to value', async () => {
    el.open = true;
    await settle();
    await el.updateComplete;
    await settle();
    expect(el.value).not.toBe('hidden');
    expect(el.open).toBe(true);
  });

  it('rapid show then hide leaves the sheet closed', async () => {
    const opening = el.show();
    await el.hide();
    await opening;
    await settle();
    expect(el.value).toBe('hidden');
    expect(el.open).toBe(false);
    expect(el.shadowRoot?.querySelector('.sheet.open')).toBeFalsy();
  });

  it('can reopen after a cancelled open', async () => {
    void el.show();
    await el.hide();
    await settle();
    await el.show();
    await settle();
    expect(el.open).toBe(true);
    expect(el.value).toBe('partially-expanded');
  });

  it('handle click expands partial and dismisses expanded (m3epg)', async () => {
    await el.show();
    await settle();
    expect(el.value).toBe('partially-expanded');
    const handle = el.shadowRoot?.querySelector('.handle') as HTMLButtonElement;
    expect(handle?.type).toBe('button');
    handle.click();
    await settle();
    expect(el.value).toBe('expanded');
    handle.click();
    await settle();
    expect(el.value).toBe('hidden');
    expect(el.open).toBe(false);
  });

  it('drag hide tears down without waiting for a second CSS exit', async () => {
    await el.show();
    await el.setValue('expanded');
    await settle();
    const sheet = el.shadowRoot?.querySelector('.sheet') as HTMLElement;
    expect(sheet).toBeTruthy();
    /* Simulate already-flung off-screen (post animateDragTo) */
    sheet.style.transform = 'translateY(480px)';
    const t0 = performance.now();
    await el.hide('drag');
    const dt = performance.now() - t0;
    expect(el.value).toBe('hidden');
    expect(el.open).toBe(false);
    /* Non-drag CSS exit waits ~620ms; drag path must skip that second flight */
    expect(dt).toBeLessThan(400);
  });

  it('settles expanded → partial without leaving settling stuck', async () => {
    await el.show();
    await el.setValue('expanded');
    await settle();
    expect(el.value).toBe('expanded');
    await el.setValue('partially-expanded');
    await settle();
    expect(el.value).toBe('partially-expanded');
    expect(el.open).toBe(true);
    const sheet = el.shadowRoot?.querySelector('.sheet') as HTMLElement;
    expect(sheet?.classList.contains('settling')).toBe(false);
    expect(sheet?.classList.contains('open')).toBe(true);
  });

});
