import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { clearMenuPanelFit, fitMenuPanel } from '../../src/components/containment/menu-fit.js';

describe('fitMenuPanel', () => {
  let panel: HTMLElement;
  let trigger: HTMLElement;

  beforeEach(() => {
    panel = document.createElement('div');
    trigger = document.createElement('div');
    document.body.append(trigger, panel);
    Object.defineProperty(panel, 'offsetWidth', { configurable: true, value: 160 });
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 120 });
    Object.defineProperty(panel, 'scrollWidth', { configurable: true, value: 160 });
    Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 120 });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 120,
      left: 0,
      right: 160,
      width: 160,
      height: 120,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 500,
      bottom: 540,
      left: 20,
      right: 60,
      width: 40,
      height: 40,
      x: 20,
      y: 500,
      toJSON: () => ({}),
    });
    vi.stubGlobal('innerWidth', 800);
    vi.stubGlobal('innerHeight', 600);
  });

  afterEach(() => {
    panel.remove();
    trigger.remove();
    vi.restoreAllMocks();
  });

  it('matchWidth stretches the panel to the trigger width', () => {
    Object.defineProperty(trigger, 'offsetWidth', { configurable: true, value: 240 });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 156,
      left: 40,
      right: 280,
      width: 240,
      height: 56,
      x: 40,
      y: 100,
      toJSON: () => ({}),
    });
    fitMenuPanel(panel, trigger, 'bottom-start', false, { matchWidth: true });
    expect(panel.style.width).toBe('240px');
    expect(panel.style.minWidth).toBe('240px');
    expect(panel.style.left).toBe('40px');
    clearMenuPanelFit(panel);
    expect(panel.style.width).toBe('');
  });

  it('opens top-start toward content when near the start edge (LTR)', () => {
    const { left, top } = fitMenuPanel(panel, trigger, 'top-start', false);
    expect(panel.getAttribute('data-fitted')).toBe('');
    expect(panel.style.position).toBe('fixed');
    expect(panel.style.left).toBe('20px');
    expect(panel.style.right).toBe('auto');
    expect(left).toBe(20);
    expect(top).toBeLessThan(500);
  });

  it('flips top-end to start when end-align cannot fit (LTR near left)', () => {
    fitMenuPanel(panel, trigger, 'top-end', false);
    /* roomEnd (tr.right−EDGE) < pw → fall back to start-align on trigger */
    expect(panel.style.left).toBe('20px');
    expect(panel.style.right).toBe('auto');
  });

  it('keeps bottom-end inside viewport when trigger is at the right edge (app bar)', () => {
    /* Trigger flush right — menu must grow left (end align), not spill past vw */
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 8,
      bottom: 40,
      left: 1860,
      right: 1900,
      width: 40,
      height: 32,
      x: 1860,
      y: 8,
      toJSON: () => ({}),
    });
    vi.stubGlobal('innerWidth', 1920);
    vi.stubGlobal('innerHeight', 1080);
    Object.defineProperty(panel, 'offsetWidth', { configurable: true, value: 220 });
    Object.defineProperty(panel, 'scrollWidth', { configurable: true, value: 220 });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 200,
      left: 0,
      right: 220,
      width: 220,
      height: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const { left } = fitMenuPanel(panel, trigger, 'bottom-end', false);
    /* right: vw - trigger.right → panel grows left even if width was underestimated */
    expect(panel.style.right).toBe('20px');
    expect(panel.style.left).toBe('auto');
    expect(left).toBe(1900 - 220);
    expect(left).toBeGreaterThanOrEqual(8);
  });

  it('end-anchors even when measured width is too small (no right spill)', () => {
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 8,
      bottom: 40,
      left: 1860,
      right: 1900,
      width: 40,
      height: 32,
      x: 1860,
      y: 8,
      toJSON: () => ({}),
    });
    vi.stubGlobal('innerWidth', 1920);
    /* Under-measure: 112 while real content will be ~220 */
    Object.defineProperty(panel, 'offsetWidth', { configurable: true, value: 112 });
    Object.defineProperty(panel, 'scrollWidth', { configurable: true, value: 112 });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 100,
      left: 0,
      right: 112,
      width: 112,
      height: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fitMenuPanel(panel, trigger, 'bottom-end', false);
    expect(panel.style.right).toBe('20px');
    expect(panel.style.left).toBe('auto');
  });

  it('flips below → above near the bottom and sets data-flip', () => {
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 500,
      bottom: 540,
      left: 20,
      right: 60,
      width: 40,
      height: 40,
      x: 20,
      y: 500,
      toJSON: () => ({}),
    });
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 400 });
    Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 400 });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 400,
      left: 0,
      right: 160,
      width: 160,
      height: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const { top } = fitMenuPanel(panel, trigger, 'bottom-start', false);
    expect(panel.getAttribute('data-flip')).toBe('above');
    expect(top).toBeLessThan(500);
    expect(panel.style.position).toBe('fixed');
  });

  it('clearMenuPanelFit removes fixed styles', () => {
    fitMenuPanel(panel, trigger, 'top-start', false);
    clearMenuPanelFit(panel);
    expect(panel.hasAttribute('data-fitted')).toBe(false);
    expect(panel.style.position).toBe('');
  });

  it('end-start near the top keeps MENU_GAP (never flush — hover steal)', () => {
    /* Flush dock stole :hover on first paint; all side menus use GAP=4 */
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 140,
      left: 0,
      right: 96,
      width: 96,
      height: 40,
      x: 0,
      y: 100,
      toJSON: () => ({}),
    });
    const { left, top } = fitMenuPanel(panel, trigger, 'end-start', false);
    expect(left).toBe(100);
    expect(top).toBe(100);
    expect(panel.style.left).toBe('100px');
  });

  it('end-start near the top stays glued on an inflated first measure', () => {
    const list = document.createElement('div');
    list.className = 'list';
    panel.append(list);
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 520 });
    Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 520 });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 520,
      left: 0,
      right: 160,
      width: 160,
      height: 520,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 140,
      left: 0,
      right: 96,
      width: 96,
      height: 40,
      x: 0,
      y: 100,
      toJSON: () => ({}),
    });
    const { top } = fitMenuPanel(panel, trigger, 'end-start', false);
    /* Stay on trigger — do not yank to EDGE then snap back */
    expect(top).toBe(100);
    expect(Number.parseFloat(panel.style.maxHeight)).toBe(600 - 8 - 100);
    /* Cap also lands on the scrollable .list (panel overflow is visible) */
    expect(list.style.maxHeight).toBe(panel.style.maxHeight);
    expect(list.style.getPropertyValue('--k3-menu-list-max-h')).toBe(panel.style.maxHeight);
  });

  it('end-start from Composants band keeps the normal MENU_GAP', () => {
    /* vh=600 → 20% = 120; Composants-like top=208 stays on MENU_GAP */
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 208,
      bottom: 248,
      left: 0,
      right: 96,
      width: 96,
      height: 40,
      x: 0,
      y: 208,
      toJSON: () => ({}),
    });
    const { left, top } = fitMenuPanel(panel, trigger, 'end-start', false);
    expect(left).toBe(100);
    expect(top).toBe(208);
  });

  it('end-start shifts up to use space above before capping maxHeight', () => {
    /* Tall side menu mid-rail — prefer shift-up over mid-viewport scroll. */
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 400 });
    Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 400 });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 400,
      left: 0,
      right: 160,
      width: 160,
      height: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 420,
      bottom: 460,
      left: 0,
      right: 80,
      width: 80,
      height: 40,
      x: 0,
      y: 420,
      toJSON: () => ({}),
    });

    const { top } = fitMenuPanel(panel, trigger, 'end-start', false);
    expect(top).toBe(600 - 8 - 400);
    expect(panel.style.maxHeight).toBe('');
  });

  it('end-start caps maxHeight only when content exceeds the full viewport', () => {
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 700 });
    Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 700 });
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 700,
      left: 0,
      right: 160,
      width: 160,
      height: 700,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 200,
      bottom: 240,
      left: 0,
      right: 80,
      width: 80,
      height: 40,
      x: 0,
      y: 200,
      toJSON: () => ({}),
    });

    const { top } = fitMenuPanel(panel, trigger, 'end-start', false);
    expect(top).toBe(8);
    expect(Number.parseFloat(panel.style.maxHeight)).toBe(600 - 16);
  });
});
