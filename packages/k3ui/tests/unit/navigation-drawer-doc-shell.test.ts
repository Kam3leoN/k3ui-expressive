import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { DOC_TABBED_PAGE_TABS } from '../../playground/doc-route.js';
import { DOC_NAVIGATION_DRAWER_CONTRACT } from '../../playground/doc-m3-shell.js';

describe('navigation-drawer doc M3 shell', () => {
  it('registers full Overview · Specs · Guidelines · Accessibility tabs', () => {
    expect(DOC_TABBED_PAGE_TABS['navigation-drawer']).toEqual([
      'overview',
      'specs',
      'guidelines',
      'accessibility',
    ]);
    expect(DOC_NAVIGATION_DRAWER_CONTRACT.pageId).toBe('navigation-drawer');
    expect(DOC_NAVIGATION_DRAWER_CONTRACT.tabAttr).toBe('data-nd-tab');
  });

  it('ships page markup with scroll-root TOC and shell attr', () => {
    const html = fs.readFileSync(
      path.resolve(__dirname, '../../playground/index.html'),
      'utf8',
    );
    expect(html).toMatch(/id=["']page-navigation-drawer["']/);
    expect(html).toMatch(/data-doc-m3-shell=["']navigation-drawer["']/);
    expect(html).toMatch(
      /id=["']navigation-drawer-doc-toc["'][\s\S]*?scroll-root=["']\.shell-scroll["']/,
    );
    expect(html).toMatch(/data-nd-live=["']density["']/);
    expect(html).toMatch(/<k3-navigation-drawer[\s\S]*?<\/k3-navigation-drawer>/);
  });

  it('wires shell module from app.ts', () => {
    const app = fs.readFileSync(
      path.resolve(__dirname, '../../playground/app.ts'),
      'utf8',
    );
    expect(app).toMatch(/wireNavigationDrawerDocShell/);
    expect(app).toMatch(/releaseNavigationDrawerDocShell/);
    expect(app).toMatch(/syncNavigationDrawerDocFromHash/);
  });

  it('styles themed overview frames with solid surface (light↔dark visible)', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../../playground/playground.css'),
      'utf8',
    );
    expect(css).toMatch(
      /#page-navigation-drawer\s+\[data-nd-tab='overview'\]\s+\.demo-frame--themed/,
    );
    expect(css).toMatch(
      /#page-navigation-drawer\s+\[data-nd-tab='overview'\]\s+\.demo-frame--themed[\s\S]*?background-color:\s*var\(--k3-sys-color-surface\)\s*!important/,
    );
  });
});
