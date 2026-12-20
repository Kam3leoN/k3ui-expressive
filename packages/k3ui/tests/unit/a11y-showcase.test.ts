/**
 * Accessibility showcase helpers — scoped preview + page presence.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  A11Y_TEXT_SCALES,
  applyA11yDirection,
  applyA11yForcedColors,
  applyA11yReduceMotion,
  applyA11yTextScale,
  applyA11yThemePreview,
  restoreA11yShowcase,
  wireA11yShowcase,
} from '../../playground/a11y-showcase.js';
import { DOC_COMPONENTS } from '../../playground/catalog.js';

const INDEX_HTML = readFileSync(
  resolve(__dirname, '../../playground/index.html'),
  'utf8',
);

describe('a11y showcase', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-k3-reduce-motion');
    document.documentElement.removeAttribute('dir');
    document.body.replaceChildren();
  });

  afterEach(() => {
    restoreA11yShowcase();
    document.documentElement.removeAttribute('data-k3-reduce-motion');
    vi.unstubAllGlobals();
  });

  it('catalog lists Helpers → a11y', () => {
    const entry = DOC_COMPONENTS.find((c) => c.id === 'a11y');
    expect(entry).toBeTruthy();
    expect(entry?.category).toBe('Helpers');
    expect(entry?.titleKey).toBe('doc.a11y.title');
  });

  it('index.html has page-a11y article', () => {
    expect(INDEX_HTML).toMatch(/data-page="a11y"/);
    expect(INDEX_HTML).toMatch(/id="page-a11y"/);
    expect(INDEX_HTML).toMatch(/id="a11y-preview"/);
    expect(INDEX_HTML).toMatch(/data-nav="a11y"/);
  });

  it('applyA11yTextScale sets factor and font-size on host', () => {
    const host = document.createElement('div');
    for (const scale of A11Y_TEXT_SCALES) {
      applyA11yTextScale(host, scale);
      expect(host.style.getPropertyValue('--k3-a11y-text-scale')).toBe(String(scale / 100));
      expect(host.style.fontSize).toBe(`${scale}%`);
      expect(host.dataset.a11yTextScale).toBe(String(scale));
    }
  });

  it('applyA11yDirection sets dir on host only', () => {
    const host = document.createElement('div');
    applyA11yDirection(host, 'rtl');
    expect(host.dir).toBe('rtl');
    expect(host.dataset.a11yDir).toBe('rtl');
    expect(document.documentElement.dir).not.toBe('rtl');
    applyA11yDirection(host, 'ltr');
    expect(host.dir).toBe('ltr');
  });

  it('applyA11yForcedColors toggles preview class', () => {
    const host = document.createElement('div');
    applyA11yForcedColors(host, true);
    expect(host.classList.contains('a11y-forced-colors-preview')).toBe(true);
    applyA11yForcedColors(host, false);
    expect(host.classList.contains('a11y-forced-colors-preview')).toBe(false);
  });

  it('applyA11yReduceMotion writes data-k3-reduce-motion on documentElement', () => {
    applyA11yReduceMotion(true);
    expect(document.documentElement.hasAttribute('data-k3-reduce-motion')).toBe(true);
    applyA11yReduceMotion(false);
    expect(document.documentElement.hasAttribute('data-k3-reduce-motion')).toBe(false);
  });

  it('applyA11yThemePreview calls theme.apply with target + contrast + strongFocus', () => {
    const apply = vi.fn();
    vi.stubGlobal('K3UI', { theme: { apply, release: vi.fn() } });
    const host = document.createElement('div');
    applyA11yThemePreview(host, { contrast: 'high', strongFocus: true });
    expect(apply).toHaveBeenCalledWith({
      target: host,
      contrast: 'high',
      strongFocus: true,
    });
    expect(host.dataset.a11yContrast).toBe('high');
    expect(host.hasAttribute('data-a11y-strong-focus')).toBe(true);
  });

  it('wireA11yShowcase is idempotent when page is missing', () => {
    expect(() => wireA11yShowcase()).not.toThrow();
  });

  it('wireA11yShowcase marks page wired once', () => {
    const page = document.createElement('article');
    page.id = 'page-a11y';
    document.body.append(page);
    wireA11yShowcase();
    expect(page.dataset.a11yWired).toBe('1');
    wireA11yShowcase();
    expect(page.dataset.a11yWired).toBe('1');
  });
});
