import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { motionSpringTokensScss } from '../../scripts/motion-spring-tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const target = join(root, 'src/tokens/_motion-springs.scss');
/* Windows checkouts may turn LF into CRLF — compare line content only. */
const normalize = (text: string) => text.replace(/\r\n/g, '\n');

describe('generated spring tokens (_motion-springs.scss)', () => {
  const generated = motionSpringTokensScss();

  if (process.env.K3UI_UPDATE_MOTION_TOKENS === '1') {
    writeFileSync(target, generated);
  }

  it('is up to date — run `npm run gen:motion` after changing the springs', () => {
    expect(normalize(readFileSync(target, 'utf8'))).toBe(generated);
  });

  it('publishes linear() springs and the official bezier fallbacks', () => {
    expect(generated).toContain('--k3-sys-motion-spring-expressive-fast-spatial-duration: 420ms;');
    expect(generated).toContain(
      '--k3-sys-motion-spring-expressive-default-spatial-duration: 475ms;',
    );
    expect(generated).toContain(
      '--k3-sys-motion-spring-expressive-default-effects-duration: 230ms;',
    );
    expect(generated).toContain('--k3-sys-motion-spring-standard-default-spatial-duration: 324ms;');
    expect(generated).toContain(
      '--k3-sys-motion-spring-standard-default-spatial-bezier: cubic-bezier(0.27, 1.06, 0.18, 1);',
    );
    expect(generated).toContain(
      '--k3-sys-motion-spring-expressive-fast-effects-bezier: cubic-bezier(0.31, 0.94, 0.34, 1);',
    );
    expect(generated).toMatch(/--k3-sys-motion-spring-expressive-fast-spatial-easing: linear\(0, /);
  });

  it('follows the active scheme and reduced motion', () => {
    expect(generated).toContain(
      '--k3-sys-motion-spring-default-spatial-easing: var(--k3-sys-motion-spring-expressive-default-spatial-easing);',
    );
    expect(generated).toMatch(
      /:root\[data-k3-motion='standard'\] \{\n {2}--k3-sys-motion-spring-fast-spatial-easing: var\(--k3-sys-motion-spring-standard-fast-spatial-easing\);/,
    );
    expect(generated).toContain('@media (prefers-reduced-motion: reduce)');
    expect(generated).toContain(':root[data-k3-reduce-motion] {');
  });
});
