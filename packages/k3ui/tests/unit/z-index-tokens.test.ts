import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');
const zIndexScss = fs.readFileSync(path.join(root, 'src/tokens/_z-index.scss'), 'utf8');

const componentStyleFiles = [
  'src/components/navigation/top-app-bar.styles.ts',
  'src/components/navigation/footer-bar.ts',
  'src/components/containment/sheet.styles.ts',
  'src/components/containment/dialog.styles.ts',
  'src/components/navigation/navigation-drawer.styles.ts',
  'src/components/containment/menu.styles.ts',
  'src/components/feedback/tooltip.ts',
  'src/components/feedback/snackbar.styles.ts',
  'src/components/feedback/toast.styles.ts',
] as const;

function readComponent(relative: (typeof componentStyleFiles)[number]): string {
  return fs.readFileSync(path.join(root, relative), 'utf8');
}

describe('z-index tokens (_z-index.scss)', () => {
  const ladder = [
    'appbar',
    'navigation',
    'sheet',
    'menu',
    'offcanvas-backdrop',
    'offcanvas',
    'dialog-backdrop',
    'dialog',
    'tooltip',
    'snackbar',
    'toast',
  ] as const;

  it('defines a strictly increasing overlay ladder', () => {
    const values = ladder.map((key) => {
      const m = zIndexScss.match(new RegExp(`\\$k3-z-${key}:\\s*(\\d+)`));
      expect(m, `SCSS var $k3-z-${key}`).toBeTruthy();
      return Number(m![1]);
    });
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1]!);
    }
    expect(values[0]).toBe(995);
    expect(values[values.length - 1]).toBe(1600);
  });

  it('mirrors SCSS vars on :root custom properties', () => {
    for (const key of ladder) {
      expect(zIndexScss).toMatch(new RegExp(`\\$k3-z-${key}:`));
      expect(zIndexScss).toMatch(new RegExp(`--k3-z-${key}:\\s*#\\{\\$k3-z-${key}\\}`));
    }
  });

  it('key overlay components reference --k3-z-* tokens', () => {
    const tokenByFile: Record<(typeof componentStyleFiles)[number], string> = {
      'src/components/navigation/top-app-bar.styles.ts': '--k3-z-appbar',
      'src/components/navigation/footer-bar.ts': '--k3-z-appbar',
      'src/components/containment/sheet.styles.ts': '--k3-z-sheet',
      'src/components/containment/dialog.styles.ts': '--k3-z-dialog',
      'src/components/navigation/navigation-drawer.styles.ts': '--k3-z-offcanvas',
      'src/components/containment/menu.styles.ts': '--k3-z-menu',
      'src/components/feedback/tooltip.ts': '--k3-z-tooltip',
      'src/components/feedback/snackbar.styles.ts': '--k3-z-snackbar',
      'src/components/feedback/toast.styles.ts': '--k3-z-toast',
    };

    for (const file of componentStyleFiles) {
      const src = readComponent(file);
      expect(src, file).toContain(tokenByFile[file]);
    }

    const dialogSrc = readComponent('src/components/containment/dialog.styles.ts');
    expect(dialogSrc).toContain('--k3-z-dialog-backdrop');

    const drawerSrc = readComponent('src/components/navigation/navigation-drawer.styles.ts');
    expect(drawerSrc).toContain('--k3-z-offcanvas-backdrop');
  });
});