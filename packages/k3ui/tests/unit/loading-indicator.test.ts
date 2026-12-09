import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { init } from '../../src/index.js';
import {
  MATERIAL_SHAPE_SVG,
  determinateLoadingShape,
  morphMaterialShapes,
} from '../../src/shapes/index.js';
import { springSettleMs, springValueAt } from '../../src/motion/spring-physics.js';
import type K3LoadingIndicator from '../../src/components/feedback/loading-indicator.js';

describe('loading indicator motion model (Compose LoadingIndicator.kt)', () => {
  it('morph spring (0.6, 200, threshold 0.1) settles in ≈ 297 ms and overshoots', () => {
    const spring = { dampingRatio: 0.6, stiffness: 200 };
    expect(springSettleMs(spring, { threshold: 0.1 })).toBe(297);
    const peak = Math.max(...Array.from({ length: 297 }, (_, t) => springValueAt(spring, t)));
    expect(peak).toBeGreaterThan(1.08);
    expect(peak).toBeLessThan(1.11);
  });

  it('extrapolates the morph past the target only when asked', () => {
    const base = { from: 'SoftBurst', to: 'Cookie9Sided' } as const;
    expect(morphMaterialShapes({ ...base, progress: 1.09 })).toBe(MATERIAL_SHAPE_SVG.Cookie9Sided);
    const over = morphMaterialShapes({ ...base, progress: 1.09, extrapolate: true });
    expect(over).not.toBe(MATERIAL_SHAPE_SVG.Cookie9Sided);
    expect(over.startsWith('M')).toBe(true);
    expect(morphMaterialShapes({ ...base, progress: 0, extrapolate: true })).toBe(
      MATERIAL_SHAPE_SVG.SoftBurst,
    );
  });

  it('determinate shape: rotated circle → SoftBurst', () => {
    expect(determinateLoadingShape(1)).toBe(MATERIAL_SHAPE_SVG.SoftBurst);
    expect(determinateLoadingShape(2)).toBe(MATERIAL_SHAPE_SVG.SoftBurst);
    const start = determinateLoadingShape(0);
    const mid = determinateLoadingShape(0.5);
    expect(start).not.toBe(mid);
    expect(determinateLoadingShape(Number.NaN)).toBe(start);
  });
});

describe('k3-loading-indicator', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-loading-indicator'], theme: { mode: 'light' } });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  async function mount(markup: string): Promise<K3LoadingIndicator> {
    host.innerHTML = markup;
    const el = host.querySelector('k3-loading-indicator') as K3LoadingIndicator;
    await el.updateComplete;
    return el;
  }

  it('indeterminate by default: role=status, no value', async () => {
    const el = await mount('<k3-loading-indicator></k3-loading-indicator>');
    const svg = el.shadowRoot!.querySelector('svg')!;
    expect(svg.getAttribute('role')).toBe('status');
    expect(svg.hasAttribute('aria-valuenow')).toBe(false);
    expect(el.hasAttribute('data-determinate')).toBe(false);
  });

  it('value → determinate progressbar, morph + counter-clockwise rotation', async () => {
    const el = await mount('<k3-loading-indicator value="0.5"></k3-loading-indicator>');
    const svg = el.shadowRoot!.querySelector('svg')!;
    expect(el.hasAttribute('data-determinate')).toBe(true);
    expect(svg.getAttribute('role')).toBe('progressbar');
    expect(svg.getAttribute('aria-valuemin')).toBe('0');
    expect(svg.getAttribute('aria-valuemax')).toBe('100');
    expect(svg.getAttribute('aria-valuenow')).toBe('50');
    expect(el.shadowRoot!.querySelector('path')!.getAttribute('d')).toBe(
      determinateLoadingShape(0.5),
    );
    const kick = el.shadowRoot!.querySelector('.kick') as SVGGElement;
    expect(kick.style.transform).toBe('rotate(-90deg)');

    el.max = 2;
    await el.updateComplete;
    expect(svg.getAttribute('aria-valuenow')).toBe('25');

    el.value = null;
    await el.updateComplete;
    expect(el.hasAttribute('data-determinate')).toBe(false);
    expect(svg.getAttribute('role')).toBe('status');
    expect(svg.hasAttribute('aria-valuenow')).toBe(false);
  });
});
