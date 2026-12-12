/**
 * Compose-aligned enter / exit recipes (expressive · standard).
 * No fluid droplet keyframes in the overlay helpers under test.
 */
import { describe, expect, it } from 'vitest';
import {
  enterDialogMotion,
  enterScaleY,
  enterSheetBottom,
  enterSheetSide,
  motionDialogEnter,
  motionEffectsFast,
  motionSheetSlideEnter,
  motionSheetSlideExit,
  motionSpatialFast,
} from '../../src/motion/enter.js';

function cssText(result: { cssText?: string } | Array<{ cssText?: string }>): string {
  if (Array.isArray(result)) return result.map((s) => s.cssText ?? '').join('\n');
  return result.cssText ?? String(result);
}

describe('enter motion (Compose Material 3 Expressive)', () => {
  it('exports spatial-fast / effects-fast / sheet slide tokens', () => {
    expect(cssText(motionSpatialFast)).toContain('--k3-sys-motion-duration-spatial-fast');
    expect(cssText(motionEffectsFast)).toContain('--k3-sys-motion-duration-effects-fast');
    expect(cssText(motionDialogEnter)).toContain('--k3-sys-motion-duration-spatial-fast');
    expect(cssText(motionSheetSlideEnter)).toContain('--k3-sys-motion-duration-spatial-default');
    expect(cssText(motionSheetSlideExit)).toContain('--k3-sys-motion-duration-effects-fast');
  });

  it('menu scaleY uses FastSpatial enter + data-closing exit', () => {
    const text = cssText(enterScaleY('.panel', '.panel.open'));
    expect(text).toContain('@keyframes k3-enter-scale-y');
    expect(text).toContain('animation: k3-enter-scale-y');
    expect(text).toContain('--k3-sys-motion-duration-spatial-fast');
    expect(text).toContain(':host([data-closing]) .panel.open');
    expect(text).not.toMatch(/k3-enter-scale-y-fluid|droplet|k3-dialog-enter-fluid/);
  });

  it('dialog basic centers with scaleY (FastSpatial), not fluid swell', () => {
    const text = cssText(enterDialogMotion('.panel.basic', '.panel.basic.open'));
    expect(text).toContain('k3-dialog-enter-basic');
    expect(text).toContain('translate(-50%, -50%) scaleY(0)');
    expect(text).toContain('translate(-50%, -50%) scaleY(1)');
    expect(text).toContain('animation: k3-dialog-enter-basic');
    expect(text).not.toContain('k3-dialog-enter-fluid');
    expect(text).not.toContain('--k3-dialog-enter-name');
  });

  it('bottom sheet slides on Y with rest --k3-sheet-y', () => {
    const text = cssText(enterSheetBottom('.sheet.bottom'));
    expect(text).toContain('translateY(100%)');
    expect(text).toContain('translateY(var(--k3-sheet-y, 0px))');
    expect(text).toContain('--k3-sys-motion-duration-spatial-default');
    expect(text).toContain('--k3-sys-motion-duration-effects-fast');
    expect(text).not.toContain('scaleY');
  });

  it('side sheet slides from start/end edges on X', () => {
    const text = cssText(enterSheetSide('.sheet.side'));
    expect(text).toContain('.sheet.side.start:not(.open)');
    expect(text).toContain('translateX(-100%)');
    expect(text).toContain('.sheet.side.end:not(.open)');
    expect(text).toContain('translateX(100%)');
    expect(text).toContain('translateX(0)');
  });
});
