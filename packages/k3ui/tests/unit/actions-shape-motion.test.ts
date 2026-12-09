import { describe, expect, it } from 'vitest';
import type { CSSResultGroup } from 'lit';
import { buttonStyles } from '../../src/components/actions/button.styles.js';
import { iconButtonStyles } from '../../src/components/actions/icon-button.styles.js';
import { extendedFabStyles } from '../../src/components/actions/extended-fab.styles.js';
import K3Fab from '../../src/components/actions/fab.js';

function cssText(group: CSSResultGroup | undefined): string {
  if (!group) return '';
  if (Array.isArray(group)) return group.map((g) => cssText(g as CSSResultGroup)).join('\n');
  return (group as { cssText?: string }).cssText ?? '';
}

/*
 * Compose Material 3 (1.4 Expressive) motion specs for action shapes:
 * Button / IconButton press → DefaultEffects (no bounce); ToggleButton → FastSpatial;
 * FAB → no press shape, elevation 3 rest / focus / press, 4 on hover.
 */
describe('action shape motion (Compose specs)', () => {
  it('k3-button: press morph on DefaultEffects, toggles on FastSpatial', () => {
    const text = cssText(buttonStyles);
    expect(text).toContain(
      '--k3-btn-shape-duration: var(--k3-sys-motion-spring-default-effects-duration, 200ms)',
    );
    expect(text).toMatch(
      /:host\(\[toggle\]\),\s*:host\(\[data-group-select\]\),\s*:host\(\[data-connected\]\)\s*\{\s*--k3-btn-shape-duration: var\(--k3-sys-motion-spring-fast-spatial-duration/,
    );
    expect(text).toContain('border-radius var(--k3-btn-shape-duration) var(--k3-btn-shape-easing)');
  });

  it('k3-icon-button: press and selection on DefaultEffects, connected seams on FastSpatial', () => {
    const text = cssText(iconButtonStyles);
    expect(text).toContain(
      '--k3-ib-shape-duration: var(--k3-sys-motion-spring-default-effects-duration, 200ms)',
    );
    expect(text).toMatch(
      /:host\(\[data-connected\]\) \.btn \{[^}]*--k3-ib-shape-duration: var\(--k3-sys-motion-spring-fast-spatial-duration/,
    );
    expect(text).not.toMatch(
      /border-start-start-radius var\(--k3-sys-motion-duration-spatial-fast/,
    );
  });

  it('k3-fab: no press shape morph, pressed level 3, hover level 4 (hover devices)', () => {
    const text = cssText(K3Fab.styles);
    expect(text).toContain('--k3-fab-radius-pressed: var(--k3-fab-radius)');
    expect(text).not.toMatch(/--k3-fab-radius-pressed: \d/);
    expect(text).toMatch(
      /:host\(\[data-pressed\]\) \{\s*border-radius: var\(--k3-fab-radius-pressed\);\s*box-shadow: var\(--k3-sys-elevation-level3\)/,
    );
    expect(text).toMatch(
      /@media \(hover: hover\) \{\s*:host\(:hover:not\(\[data-pressed\]\)\) \{\s*box-shadow: var\(--k3-sys-elevation-level4\)/,
    );
  });

  it('k3-extended-fab: same elevation rules, no press shape morph', () => {
    const text = cssText(extendedFabStyles);
    expect(text).toContain('--k3-efab-radius-pressed: var(--k3-efab-radius)');
    expect(text).not.toMatch(/--k3-efab-radius-pressed: \d/);
    expect(text).toMatch(
      /:host\(\[data-pressed\]\) \{\s*box-shadow: var\(--k3-sys-elevation-level3\)/,
    );
    expect(text).toMatch(
      /@media \(hover: hover\) \{\s*:host\(:hover:not\(\[data-pressed\]\)\) \{\s*box-shadow: var\(--k3-sys-elevation-level4\)/,
    );
  });
});
