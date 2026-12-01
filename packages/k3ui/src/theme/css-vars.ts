/** camelCase → kebab-case for CSS custom properties. */
export function camelToKebab(key: string): string {
  return key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

/**
 * Dual Material / K3ui system color vars for one role.
 * '--k3-sys-color-*' + '--md-sys-color-*'
 */
export function sysColorCssVars(roleKey: string, hex: string): Record<string, string> {
  const kebab = camelToKebab(roleKey);
  return {
    [`--k3-sys-color-${kebab}`]: hex,
    [`--md-sys-color-${kebab}`]: hex,
  };
}

/** Apply motion scheme aliases on a style target (non-root or SSR). */
export function applyMotionSchemeVars(
  style: CSSStyleDeclaration,
  motion: 'expressive' | 'standard' | 'fluid',
): void {
  /* Flag for shadow CSS (Firefox/Safari lack :host-context). Inherit into CE. */
  style.setProperty('--k3-motion-fluid', motion === 'fluid' ? '1' : '0');
  style.setProperty('--k3-motion-enter-enabled', motion === 'standard' ? '0' : '1');

  if (motion === 'standard') {
    const easing = 'var(--k3-sys-motion-easing-standard)';
    style.setProperty('--k3-sys-motion-easing-active', easing);
    style.setProperty('--k3-sys-motion-easing-spatial-fast', easing);
    style.setProperty('--k3-sys-motion-easing-spatial', easing);
    style.setProperty('--k3-sys-motion-easing-spatial-slow', easing);
    style.setProperty('--k3-sys-motion-easing-effects', easing);
    style.setProperty('--k3-sys-motion-easing-effects-fast', easing);
    style.setProperty('--k3-sys-motion-duration-spatial-fast', '200ms');
    style.setProperty('--k3-sys-motion-duration-spatial-default', '300ms');
    style.setProperty('--k3-sys-motion-duration-spatial-slow', '400ms');
    style.setProperty('--k3-sys-motion-duration-effects-fast', '100ms');
    style.setProperty('--k3-sys-motion-duration-effects-default', '150ms');
    style.setProperty('--k3-sys-motion-duration-effects-slow', '200ms');
    applyMotionShapeVars(style, false);
    return;
  }

  if (motion === 'fluid') {
    style.setProperty(
      '--k3-sys-motion-easing-active',
      'var(--k3-sys-motion-easing-fluid-spatial)',
    );
    style.setProperty(
      '--k3-sys-motion-easing-spatial-fast',
      'var(--k3-sys-motion-easing-fluid-spatial-fast)',
    );
    style.setProperty(
      '--k3-sys-motion-easing-spatial',
      'var(--k3-sys-motion-easing-fluid-spatial)',
    );
    style.setProperty(
      '--k3-sys-motion-easing-spatial-slow',
      'var(--k3-sys-motion-easing-fluid-spatial-slow)',
    );
    style.setProperty(
      '--k3-sys-motion-easing-effects',
      'var(--k3-sys-motion-easing-fluid-effects)',
    );
    style.setProperty(
      '--k3-sys-motion-easing-effects-fast',
      'var(--k3-sys-motion-easing-fluid-effects)',
    );
    style.setProperty('--k3-sys-motion-duration-spatial-fast', '405ms');
    style.setProperty('--k3-sys-motion-duration-spatial-default', '610ms');
    style.setProperty('--k3-sys-motion-duration-spatial-slow', '836ms');
    style.setProperty('--k3-sys-motion-duration-effects-fast', '247ms');
    style.setProperty('--k3-sys-motion-duration-effects-default', '349ms');
    style.setProperty('--k3-sys-motion-duration-effects-slow', '487ms');
    applyMotionShapeVars(style, true);
    return;
  }

  /* expressive — restore scheme-aware aliases to expressive tokens */
  style.setProperty(
    '--k3-sys-motion-easing-active',
    'var(--k3-sys-motion-easing-expressive-spatial)',
  );
  style.setProperty(
    '--k3-sys-motion-easing-spatial-fast',
    'var(--k3-sys-motion-easing-expressive-spatial-fast)',
  );
  style.setProperty(
    '--k3-sys-motion-easing-spatial',
    'var(--k3-sys-motion-easing-expressive-spatial)',
  );
  style.setProperty(
    '--k3-sys-motion-easing-spatial-slow',
    'var(--k3-sys-motion-easing-expressive-spatial-slow)',
  );
  style.setProperty(
    '--k3-sys-motion-easing-effects',
    'var(--k3-sys-motion-easing-expressive-effects)',
  );
  style.setProperty(
    '--k3-sys-motion-easing-effects-fast',
    'var(--k3-sys-motion-easing-expressive-effects)',
  );
  style.setProperty('--k3-sys-motion-duration-spatial-fast', '350ms');
  style.setProperty('--k3-sys-motion-duration-spatial-default', '500ms');
  style.setProperty('--k3-sys-motion-duration-spatial-slow', '650ms');
  style.setProperty('--k3-sys-motion-duration-effects-fast', '150ms');
  style.setProperty('--k3-sys-motion-duration-effects-default', '200ms');
  style.setProperty('--k3-sys-motion-duration-effects-slow', '300ms');
  applyMotionShapeVars(style, false);
}

/** Shape / keyframe names that replace ':host-context([data-k3-motion=fluid])'. */
function applyMotionShapeVars(style: CSSStyleDeclaration, fluid: boolean): void {
  if (fluid) {
    style.setProperty('--k3-dialog-enter-name', 'k3-dialog-enter-fluid');
    style.setProperty('--k3-fab-menu-item-in-spatial', 'k3-fab-menu-item-in-spatial-fluid');
    style.setProperty('--k3-fab-menu-item-out-spatial', 'k3-fab-menu-item-out-spatial-fluid');
    style.setProperty('--k3-nav-indicator-selected-transform', 'scale(1, 1)');
    style.setProperty('--k3-nav-indicator-enter-transform', 'scale(0.5, 1.12)');
    style.setProperty('--k3-nav-hover-enter-transform', 'scale(0.5, 1.1)');
    style.setProperty('--k3-snackbar-fluid-origin', 'center bottom');
    style.setProperty('--k3-snackbar-fluid-origin-top', 'center top');
    style.setProperty('--k3-snackbar-fluid-rest', 'scale(1.08, 0.62)');
    style.setProperty('--k3-snackbar-fluid-expanded', 'scale(1, 1)');
    style.setProperty('--k3-snackbar-fluid-leaving', 'scale(1.06, 0.5)');
    style.setProperty('--k3-snackbar-fluid-in-name', 'k3-snackbar-fluid-in');
    style.setProperty('--k3-snackbar-fluid-out-name', 'k3-snackbar-fluid-out');
    style.setProperty('--k3-fab-menu-item-open-transform', 'scale(1, 1)');
    style.setProperty('--k3-fab-menu-item-close-transform', 'scale(0.72, 1.06)');
    style.setProperty('--k3-dialog-enter-transform', 'translate(-50%, -50%) scale(1, 1)');
    return;
  }
  style.setProperty('--k3-dialog-enter-name', 'k3-dialog-enter-basic');
  style.setProperty('--k3-fab-menu-item-in-spatial', 'k3-fab-menu-item-in-spatial');
  style.setProperty('--k3-fab-menu-item-out-spatial', 'k3-fab-menu-item-out-spatial');
  style.setProperty('--k3-nav-indicator-selected-transform', 'scaleX(1)');
  style.setProperty('--k3-nav-indicator-enter-transform', 'scaleX(0.4)');
  style.setProperty('--k3-nav-hover-enter-transform', 'scaleX(0.4)');
  style.setProperty('--k3-snackbar-fluid-origin', 'center bottom');
  style.setProperty('--k3-snackbar-fluid-origin-top', 'center top');
  style.setProperty('--k3-snackbar-fluid-rest', 'none');
  style.setProperty('--k3-snackbar-fluid-expanded', 'none');
  style.setProperty('--k3-snackbar-fluid-leaving', 'none');
  style.setProperty('--k3-snackbar-fluid-in-name', 'none');
  style.setProperty('--k3-snackbar-fluid-out-name', 'none');
  style.setProperty('--k3-fab-menu-item-open-transform', 'scaleX(1)');
  style.setProperty('--k3-fab-menu-item-close-transform', 'scaleX(0.8)');
  style.setProperty('--k3-dialog-enter-transform', 'translate(-50%, -50%) scaleY(1)');
}
