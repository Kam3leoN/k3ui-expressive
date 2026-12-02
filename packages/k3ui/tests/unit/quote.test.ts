import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/index.js';
import '../../src/components/containment/quote.js';
import { QuoteSpecs } from '../../src/components/containment/quote.specs.js';
import type { K3Quote } from '../../src/components/containment/quote.js';

describe('k3-quote', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({ components: [], theme: { mode: 'light' } });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('defaults corner bottom-end and chip inset', async () => {
    host.innerHTML = `<k3-quote author="Alex">Hello</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    expect(el.corner).toBe('bottom-end');
    expect(el.chip).toBe('inset');
    expect(el.getAttribute('corner')).toBe('bottom-end');
    expect(el.getAttribute('chip')).toBe('inset');
    expect(el.shadowRoot!.querySelector('.wrap')?.getAttribute('role')).toBe('figure');
  });

  it('defaults tab chip to top-start corner', async () => {
    host.innerHTML = `<k3-quote author="Alex" chip="tab">Hello</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    expect(el.chip).toBe('tab');
    expect(el.corner).toBe('top-start');
    expect(el.getAttribute('corner')).toBe('top-start');
  });

  it('keeps an explicit corner when switching chip', async () => {
    host.innerHTML = `<k3-quote author="Sam" corner="bottom-end" chip="tab">Flat</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    expect(el.corner).toBe('bottom-end');
    expect(el.chip).toBe('tab');
    el.setChip('inset');
    await el.updateComplete;
    expect(el.corner).toBe('bottom-end');
    expect(el.chip).toBe('inset');
  });

  it('supports all four corners and tab chip', async () => {
    host.innerHTML = `<k3-quote author="Sam" corner="top-start" chip="tab">Flat</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    expect(el.corner).toBe('top-start');
    expect(el.chip).toBe('tab');
    el.setCorner('bottom-start');
    el.setChip('inset');
    await el.updateComplete;
    expect(el.corner).toBe('bottom-start');
    expect(el.chip).toBe('inset');
  });

  it('tab paints author + radial-gradient ears with card color', async () => {
    const { quoteStyles } = await import(
      '../../src/components/containment/quote.styles.js'
    );
    const css = String(quoteStyles);
    expect(css).toContain("chip='tab'])");
    expect(css).toContain('--k3-quote-chip-bg: var(--k3-quote-card)');
    expect(css).toContain('--k3-quote-on-chip: var(--k3-quote-on-card)');
    expect(css).toContain('--k3-quote-fillet: var(--k3-quote-card)');
    expect(css).toContain('radial-gradient(');
    expect(css).toContain('circle at 0 100%');
  });

  it('renders author and role from attributes', async () => {
    host.innerHTML = `<k3-quote author="Naruto Uzumaki" job-title="Hokage">Believe</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    const name = el.shadowRoot!.querySelector('.author__name');
    const jobEl = el.shadowRoot!.querySelector('.author__role');
    expect(name?.textContent?.trim()).toBe('Naruto Uzumaki');
    expect(jobEl?.textContent?.trim()).toBe('Hokage');
    expect(el.textContent).toContain('Believe');
  });

  it('prefers author and role slots over properties', async () => {
    host.innerHTML = `<k3-quote author="Prop" job-title="PropRole">
      <span slot="author">Slot Author</span>
      <span slot="role">Slot Role</span>
      Body
    </k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    await el.updateComplete;
    const nameSlot = el.shadowRoot!.querySelector(
      'slot[name="author"]',
    ) as HTMLSlotElement;
    const roleSlot = el.shadowRoot!.querySelector(
      'slot[name="role"]',
    ) as HTMLSlotElement;
    expect(
      nameSlot
        .assignedNodes({ flatten: true })
        .some((n) => n.textContent?.includes('Slot Author')),
    ).toBe(true);
    expect(
      roleSlot
        .assignedNodes({ flatten: true })
        .some((n) => n.textContent?.includes('Slot Role')),
    ).toBe(true);
  });

  it('ships OLD_v1 / qt-rounder SVG path on both fillets', async () => {
    host.innerHTML = `<k3-quote author="A" chip="inset">Hi</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    const svgs = el.shadowRoot!.querySelectorAll('.fillet svg');
    const fillets = el.shadowRoot!.querySelectorAll('.fillet svg path');
    expect(fillets.length).toBe(2);
    for (const svg of svgs) {
      expect(svg.getAttribute('viewBox')).toBe(QuoteSpecs.filletViewBox);
    }
    for (const path of fillets) {
      expect(path.getAttribute('d')).toBe(QuoteSpecs.filletPath);
    }
    expect(el.shadowRoot!.querySelectorAll('.fillet-inner').length).toBe(2);
  });

  it('keeps author inside the card with OLD_v1 SVG rounders', async () => {
    host.innerHTML = `<k3-quote author="Naruto Uzumaki" chip="inset">Hi</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    const root = el.shadowRoot!;
    const card = root.querySelector('.card') as HTMLElement;
    const author = root.querySelector('.author') as HTMLElement;
    expect(card.contains(author)).toBe(true);
    const { quoteStyles } = await import(
      '../../src/components/containment/quote.styles.js'
    );
    const css = String(quoteStyles);
    expect(css).toContain('overflow: hidden');
    expect(css).toContain('rotate(90deg)');
    expect(css).toContain('scale(-1)');
    expect(css).toContain('scale(-1) rotate(90deg)');
    expect(QuoteSpecs.rounderRotations['bottom-end']).toBe(90);
    expect(QuoteSpecs.rounderRotations['bottom-start']).toBe(180);
    expect(QuoteSpecs.rounderRotations['top-end']).toBe(0);
    expect(QuoteSpecs.rounderRotations['top-start']).toBe(270);
  });

  it('bleeds start-corner notch 1px under card clip (kills outer AA hairlines)', async () => {
    const { quoteStyles } = await import(
      '../../src/components/containment/quote.styles.js'
    );
    const css = String(quoteStyles);
    expect(css).toContain("corner='bottom-start']) .author-anchor");
    expect(css).toContain('inset-block-end: -1px');
    expect(css).toContain('inset-inline-start: -1px');
    expect(css).toContain('scale(-1)');
    expect(css).toContain('backface-visibility: hidden');
    expect(css).toContain('+ 1px)');
    expect(css).toContain('box-shadow:');
  });

  it('tab clears the card corner radius then seats dual ears on the flat edge', async () => {
    const { quoteStyles } = await import(
      '../../src/components/containment/quote.styles.js'
    );
    const css = String(quoteStyles);
    expect(css).toContain("chip='tab'][corner='bottom-end']) .author-anchor");
    expect(css).toContain(
      'var(--k3-quote-r) + var(--k3-quote-fillet-size)',
    );
    expect(css).toContain("chip='tab'][corner='bottom-end']) .fillet--b");
    expect(css).toContain('circle at 100% 100%');
    /* Card corner stays rounded — no square tab corner */
    expect(css).not.toContain(
      "chip='tab'][corner='bottom-end']) .card {\n    border-end-end-radius: 0",
    );
  });

  it('publishes --k3-quote-author-w after paint', async () => {
    host.innerHTML = `<k3-quote author="Naruto Uzumaki">Hi</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const w = parseFloat(el.style.getPropertyValue('--k3-quote-author-w') || '0');
    expect(w).toBeGreaterThanOrEqual(40);
  });

  it('ignores deprecated tilt (always off for MY surface)', async () => {
    host.innerHTML = `<k3-quote author="A" tilt>Hi</k3-quote>`;
    const el = host.querySelector('k3-quote') as K3Quote;
    await el.updateComplete;
    el.setTilt(true);
    await el.updateComplete;
    expect(el.tilt).toBe(false);
  });
});
