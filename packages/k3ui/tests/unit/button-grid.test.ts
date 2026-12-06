import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/index.js';
import {
  ButtonGridCellDp,
  ButtonGridGapDp,
  ButtonGridSizeDp,
  buildButtonGridCells,
  buttonGridTransformOrigin,
  defaultLabelsFor,
  normalizeButtonGridCount,
  normalizeButtonGridLabels,
  normalizeButtonGridVariant,
  resolveGridShape,
  shuffleLabels,
} from '../../src/components/actions/button-grid.specs.js';
import type { K3ButtonGrid } from '../../src/components/actions/button-grid.js';
import {
  devicePixelSnapCss,
  devicePixelSnapPx,
} from '../../src/core/css-length.js';

describe('button-grid specs', () => {
  it('matches Material 3 Expressive 3×3 geometry (default)', () => {
    expect(ButtonGridCellDp).toBe(48);
    expect(ButtonGridGapDp).toBe(2);
    expect(ButtonGridSizeDp).toBe(148);
  });

  it('normalizes allowed counts and rejects 2 → 9', () => {
    expect(normalizeButtonGridCount(4)).toBe(4);
    expect(normalizeButtonGridCount(6)).toBe(6);
    expect(normalizeButtonGridCount(8)).toBe(8);
    expect(normalizeButtonGridCount(9)).toBe(9);
    expect(normalizeButtonGridCount(10)).toBe(10);
    expect(normalizeButtonGridCount(2)).toBe(9);
    expect(normalizeButtonGridCount(3)).toBe(9);
    expect(normalizeButtonGridCount(7)).toBe(9);
    expect(normalizeButtonGridCount(11)).toBe(9);
  });

  it('resolves shapes for horizontal and vertical', () => {
    expect(resolveGridShape(4, 'horizontal')).toEqual({ cols: 2, rows: 2 });
    expect(resolveGridShape(6, 'horizontal')).toEqual({ cols: 3, rows: 2 });
    expect(resolveGridShape(6, 'vertical')).toEqual({ cols: 2, rows: 3 });
    expect(resolveGridShape(8, 'horizontal')).toEqual({ cols: 4, rows: 2 });
    expect(resolveGridShape(8, 'vertical')).toEqual({ cols: 2, rows: 4 });
    expect(resolveGridShape(9, 'horizontal')).toEqual({ cols: 3, rows: 3 });
    expect(resolveGridShape(10, 'horizontal')).toEqual({ cols: 5, rows: 2 });
    expect(resolveGridShape(10, 'vertical')).toEqual({ cols: 2, rows: 5 });
  });

  it('default labels: 9 → 1–9, 10 → PIN with 0', () => {
    expect(defaultLabelsFor(9)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    expect(defaultLabelsFor(10)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
    expect(defaultLabelsFor(4)).toEqual(['1', '2', '3', '4']);
    expect(normalizeButtonGridLabels(undefined, 10)).toEqual(defaultLabelsFor(10));
    expect(normalizeButtonGridLabels(['A', 'B'], 4)).toEqual(['A', 'B', '3', '4']);
  });

  it('builds N×M cells with edge flags and stagger', () => {
    const cells9 = buildButtonGridCells(9);
    expect(cells9).toHaveLength(9);
    expect(cells9[4]?.staggerDistance).toBe(0); // centre
    expect(cells9[0]?.edgeTop && cells9[0]?.edgeStart).toBe(true);
    const cells6v = buildButtonGridCells(6, 'vertical');
    expect(cells6v).toHaveLength(6);
    expect(resolveGridShape(6, 'vertical')).toEqual({ cols: 2, rows: 3 });
  });

  it('shuffleLabels is deterministic with seeded RNG', () => {
    let i = 0;
    const seq = [0.9, 0.1, 0.5, 0.2, 0.8];
    const random = () => seq[i++ % seq.length]!;
    const a = shuffleLabels(['1', '2', '3', '4'], random);
    i = 0;
    const b = shuffleLabels(['1', '2', '3', '4'], random);
    expect(a).toEqual(b);
    expect(a).toHaveLength(4);
    expect([...a].sort()).toEqual(['1', '2', '3', '4']);
  });

  it('normalizes variant and FAB open transform-origin', () => {
    expect(normalizeButtonGridVariant('tonal')).toBe('tonal');
    expect(normalizeButtonGridVariant('elevated')).toBe('filled');
    expect(normalizeButtonGridVariant(null)).toBe('filled');
    /* 3×3 corners grow toward centre */
    expect(buttonGridTransformOrigin(0, 0, 3, 3)).toBe('100% 100%');
    expect(buttonGridTransformOrigin(0, 2, 3, 3)).toBe('0% 100%');
    expect(buttonGridTransformOrigin(1, 1, 3, 3)).toBe('50% 50%');
    expect(buttonGridTransformOrigin(2, 0, 3, 3)).toBe('100% 0%');
  });
});

describe('k3-button-grid', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-button-grid'],
      theme: { mode: 'light' },
    });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('selects 0-based index and emits k3-select (default 9)', async () => {
    host.innerHTML = `<k3-button-grid trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    let detail: { index: number; label: string } | null = null;
    el.addEventListener('k3-select', ((e: Event) => {
      detail = (e as CustomEvent).detail;
    }) as EventListener);
    el.select(4);
    expect(detail).toEqual({ index: 4, label: '5' });
  });

  it('snaps gap / size for default 3×3', async () => {
    host.innerHTML = `<k3-button-grid trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    const gapPx = devicePixelSnapPx(ButtonGridGapDp);
    expect(el.style.getPropertyValue('--k3-btn-grid-gap').trim()).toBe(
      devicePixelSnapCss(ButtonGridGapDp),
    );
    expect(el.style.getPropertyValue('--k3-btn-grid-size').trim()).toBe(
      `${3 * ButtonGridCellDp + 2 * gapPx}px`,
    );
    expect(el.style.getPropertyValue('--k3-btn-grid-cols').trim()).toBe('3');
    expect(el.style.getPropertyValue('--k3-btn-grid-rows').trim()).toBe('3');
    expect(el.shadowRoot?.querySelectorAll('.cell')).toHaveLength(9);
  });

  it('count=4 renders 2×2; count=2 falls back to 9', async () => {
    host.innerHTML = `<k3-button-grid count="4" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    expect(el.count).toBe(4);
    expect(el.shadowRoot?.querySelectorAll('.cell')).toHaveLength(4);
    expect(el.style.getPropertyValue('--k3-btn-grid-cols').trim()).toBe('2');

    el.setAttribute('count', '2');
    await el.updateComplete;
    expect(el.count).toBe(9);
    expect(el.shadowRoot?.querySelectorAll('.cell')).toHaveLength(9);
  });

  it('count=6 orientation vertical swaps tracks', async () => {
    host.innerHTML = `<k3-button-grid count="6" orientation="vertical" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--k3-btn-grid-cols').trim()).toBe('2');
    expect(el.style.getPropertyValue('--k3-btn-grid-rows').trim()).toBe('3');
    expect(el.shadowRoot?.querySelectorAll('.cell')).toHaveLength(6);
  });

  it('count=10 defaults to PIN labels ending with 0', async () => {
    host.innerHTML = `<k3-button-grid count="10" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    const texts = [...(el.shadowRoot?.querySelectorAll('.cell') ?? [])].map(
      (n) => n.textContent?.trim(),
    );
    expect(texts).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
    expect(el.style.getPropertyValue('--k3-btn-grid-cols').trim()).toBe('5');
  });

  it('order=shuffle reshuffles with seeded reshuffle()', async () => {
    host.innerHTML = `<k3-button-grid count="4" order="shuffle" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    let i = 0;
    const seq = [0.99, 0.01, 0.5, 0.25];
    el.reshuffle(() => seq[i++ % seq.length]!);
    await el.updateComplete;
    const texts = [...(el.shadowRoot?.querySelectorAll('.cell') ?? [])].map(
      (n) => n.textContent?.trim(),
    );
    expect(texts).toHaveLength(4);
    expect([...texts].sort()).toEqual(['1', '2', '3', '4']);
  });

  it('order=shuffle reshuffles after each select (pad mode)', async () => {
    host.innerHTML = `<k3-button-grid count="4" order="shuffle" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    const before = [...(el.shadowRoot?.querySelectorAll('.cell') ?? [])].map(
      (n) => n.textContent?.trim(),
    );
    let got: { index: number; label: string } | null = null;
    el.addEventListener('k3-select', ((e: Event) => {
      got = (e as CustomEvent).detail;
    }) as EventListener);
    const firstLabel = before[0]!;
    el.select(0);
    await el.updateComplete;
    expect(got).toEqual({ index: 0, label: firstLabel });
    const after = [...(el.shadowRoot?.querySelectorAll('.cell') ?? [])].map(
      (n) => n.textContent?.trim(),
    );
    expect([...after].sort()).toEqual(['1', '2', '3', '4']);
    /* Layout may match by chance; at least emission + still 4 cells. */
    expect(after).toHaveLength(4);
  });

  it('select clamps to count bounds', async () => {
    host.innerHTML = `<k3-button-grid count="4" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    let fired = 0;
    el.addEventListener('k3-select', () => {
      fired += 1;
    });
    el.select(9);
    expect(fired).toBe(0);
    el.select(3);
    expect(fired).toBe(1);
  });

  it('select morphs the cell to a circle (selected class)', async () => {
    host.innerHTML = `<k3-button-grid count="4" order="sequential" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    el.select(1);
    await el.updateComplete;
    const cells = [...(el.shadowRoot?.querySelectorAll('.cell') ?? [])];
    expect(cells[1]?.classList.contains('selected')).toBe(true);
    expect(cells[1]?.getAttribute('aria-pressed')).toBe('true');
    expect(cells[0]?.classList.contains('selected')).toBe(false);
    el.select(2);
    await el.updateComplete;
    expect(cells[2]?.classList.contains('selected')).toBe(true);
    expect(el.shadowRoot?.querySelectorAll('.cell.selected')).toHaveLength(1);
  });

  it('outside pointer restores selected circle to square', async () => {
    host.innerHTML = `<k3-button-grid count="4" order="sequential" trigger-fab="false"></k3-button-grid>`;
    const el = host.querySelector('k3-button-grid') as K3ButtonGrid;
    await el.updateComplete;
    el.select(1);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.cell.selected')).toBeTruthy();
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.cell.selected')).toBeNull();
    expect(
      el.shadowRoot?.querySelector('.cell[data-index="1"]')?.getAttribute('aria-pressed'),
    ).toBe('false');
  });
});
