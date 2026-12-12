import { afterEach, describe, expect, it } from 'vitest';
import { applyMotionSchemeVars } from '../../src/theme/css-vars.js';
import { resolveMotionScheme, themeApi } from '../../src/theme/apply.js';
import { springPhysics, springs } from '../../src/motion/springs.js';

describe('motion scheme — fluid removed', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-k3-motion');
    document.documentElement.style.cssText = '';
  });

  it('resolveMotionScheme coerces legacy fluid → expressive', () => {
    expect(resolveMotionScheme('fluid')).toBe('expressive');
    expect(resolveMotionScheme('standard')).toBe('standard');
    expect(resolveMotionScheme('expressive')).toBe('expressive');
    expect(resolveMotionScheme(undefined)).toBe('expressive');
  });

  it('theme.apply coerces motion:fluid to data-k3-motion=expressive', () => {
    themeApi.apply({ seed: '#00796B', mode: 'light', motion: 'fluid' });
    expect(document.documentElement.getAttribute('data-k3-motion')).toBe('expressive');
  });

  it('springPhysics / springs expose only expressive + standard', () => {
    expect(Object.keys(springPhysics).sort()).toEqual(['expressive', 'standard']);
    expect(Object.keys(springs).sort()).toEqual(['expressive', 'standard']);
  });

  it('applyMotionSchemeVars never sets fluid dialog/snackbar aliases', () => {
    const el = document.createElement('div');
    applyMotionSchemeVars(el.style, 'expressive');
    expect(el.style.getPropertyValue('--k3-dialog-enter-name')).toBe('k3-dialog-enter-basic');
    expect(el.style.getPropertyValue('--k3-motion-fluid')).toBe('');
    applyMotionSchemeVars(el.style, 'standard');
    expect(el.style.getPropertyValue('--k3-dialog-enter-name')).toBe('k3-dialog-enter-basic');
  });
});
