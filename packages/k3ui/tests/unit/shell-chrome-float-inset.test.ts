import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');

function read(rel: string): string {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

describe('shell chrome → floating FAB / STT insets', () => {
  it('layout tokens declare animatable shell chrome heights', () => {
    const layout = read('src/tokens/_layout.scss');
    expect(layout).toMatch(/--k3-shell-top-chrome-h/);
    expect(layout).toMatch(/--k3-shell-bottom-chrome-h/);
    expect(layout).toMatch(/@property --k3-shell-top-chrome-h/);
    expect(layout).toMatch(/@property --k3-shell-bottom-chrome-h/);
  });

  it('fixed corner chrome clears bottom (and top) shell bars', () => {
    const files = [
      'src/components/actions/fab-menu.styles.ts',
      'src/components/actions/fab-dial.styles.ts',
      'src/components/actions/fab-rail.styles.ts',
      'src/components/navigation/scroll-to-top.styles.ts',
    ];
    for (const file of files) {
      const src = read(file);
      expect(src).toMatch(/--k3-shell-bottom-chrome-h/);
      expect(src).toMatch(/spatial-fast/);
    }
    expect(read('src/components/actions/fab-menu.styles.ts')).toMatch(
      /--k3-shell-top-chrome-h/,
    );
    expect(read('src/components/actions/fab-dial.styles.ts')).toMatch(
      /--k3-shell-top-chrome-h/,
    );
    expect(read('src/components/actions/fab-rail.styles.ts')).toMatch(
      /--k3-shell-top-chrome-h/,
    );
  });
});
