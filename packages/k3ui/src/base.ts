/*
 * Shared API of every K3UI entry — no component class is imported statically
 * here, so 'k3ui/lazy' and custom packs only carry what they register.
 * 'src/index.ts' (full bundle) adds the exports that pull component code.
 */
import './styles/k3ui.scss';
import { VERSION } from './version.js';
import { init, autoBootstrap, type InitOptions, type K3UIGlobal } from './bootstrap/init.js';
import { debug } from './debug/logger.js';
import { i18n } from './i18n/index.js';
import { themeApi } from './theme/apply.js';
import { registry } from './registry/register.js';
import {
  emitLifecycle,
  runOpenClose,
  waitForMotion,
  prefersReducedMotion,
  allowsExpressiveMotion,
  edgeScrollbarStyles,
  haptic,
} from './core/index.js';
import { showSnackbar, snackbarQueue } from './components/feedback/snackbar-queue.js';
import { showToast, toastManager } from './components/feedback/toast-api.js';
import { syntaxLazy } from './syntax/lazy-api.js';

export { VERSION } from './version.js';
export { init, getInitOptions, type InitOptions, type K3UIGlobal } from './bootstrap/init.js';
export { debug } from './debug/logger.js';
export { i18n, registerMessages } from './i18n/index.js';
export {
  themeApi as theme,
  themeCssVars,
  COLOR_ROLES,
  COLOR_ROLE_GROUPS,
  colorRoleToCssVar,
  SEMANTIC_COLOR_ROLES,
  SEMANTIC_SEEDS,
  buildSemanticCssVars,
  type ColorRoleKey,
  type ColorRoleGroup,
  type SemanticName,
  DEFAULT_COLOR_SPEC,
  AUTO_LIGHT_START_H,
  AUTO_LIGHT_END_H,
  type ColorSpecVersion,
  type ContrastPreference,
} from './theme/apply.js';
export { registry } from './registry/register.js';
export { springs, springPhysics, motionCss, type MotionSchemeName } from './motion/springs.js';
export {
  springAt,
  springDuration,
  springEasing,
  springToLinear,
  stepSpring,
  springSettled,
  type Spring,
  type SpringState,
} from './motion/spring.js';
export { easings, type NamedEasing } from './motion/easings.js';
export {
  enterScaleY,
  enterScaleYPopover,
  enterScaleYKeyframes,
  enterDialogBasicKeyframes,
  scrimFade,
  enterSnackbarScaleY,
  enterDialogMotion,
  enterSheetBottom,
  enterSheetSide,
  enterSheetSlide,
  motionSpatialFast,
  motionSpatialDefault,
  motionEffectsFast,
  motionStandardMedium,
  motionSheetEnter,
  motionSheetExit,
  motionSheetSlide,
  motionSheetSlideEnter,
  motionSheetSlideExit,
  motionDialogEnter,
} from './motion/enter.js';
export {
  parseMotionToken,
  spatialDefaultTiming,
  spatialFastTiming,
  canWebAnimate,
} from './motion/morph.js';
export {
  M3_STYLE_CATEGORIES,
  SPACING_TOKENS,
  LAYOUT_BREAKPOINTS,
  HELPER_SPACE_STEPS,
  HELPER_SPACE_STEPS_RESPONSIVE,
  ELEVATION_TOKENS,
  ICON_SIZE_TOKENS,
  SHAPE_CORNER_TOKENS,
  TYPE_ROLES,
  TYPE_EMPHASIZED_ROLES,
  TYPE_FAMILIES,
  MOTION_DURATION_TOKENS,
  type M3StyleCategory,
} from './tokens/meta.js';
export {
  K3Element,
  FORWARDED_ARIA,
  type Density,
  type ForwardedAria,
} from './core/k3-element.js';
export {
  TYPEAHEAD_RESET_MS,
  TypeaheadBuffer,
  elementTypeaheadLabel,
  findTypeaheadMatch,
  findTypeaheadIndex,
  handleTypeaheadKeydown,
  isTypeaheadKey,
  typeaheadLabelFromElement,
  type TypeaheadOptions,
  type TypeaheadKeydownOptions,
} from './core/typeahead.js';
export {
  forwardedAriaBindings,
  readForwardedAria,
  syncInternalsAriaFromHost,
  type ForwardedAriaBindings,
} from './core/aria-forward.js';
export {
  isNativeControlDisabled,
  disabledLinkTabIndex,
} from './core/disabled-interactive.js';
export { LayerPortal } from './core/layer-portal.js';
export {
  FLOATING_CHROME_INSET_INLINE_END_VAR,
  FLOATING_CHROME_INSET_INLINE_START_VAR,
  FLOATING_CHROME_PEER_SELECTOR,
  isBottomEndFloatingChrome,
  isBottomFloatingChrome,
  measureFloatingChromeInsetInlineEnd,
  measureFloatingChromeInsetInlineStart,
  syncFloatingChromeInsetInlineEnd,
  syncFloatingChromeInsets,
  observeFloatingChromeInset,
  type FloatingChromeInsetObserver,
  type FloatingChromeSide,
} from './core/floating-chrome-inset.js';
export { isRtl } from './core/rtl.js';
export {
  attachInternals,
  setFormValue,
  runFormSubmitterAction,
  scheduleFormSubmitterAction,
  requestAssociatedFormSubmitOnEnter,
  type FormSubmitterType,
  type FormEnterSubmitOptions,
} from './core/form-associated.js';
export {
  isToggleControl,
  ariaPressedAttr,
  type ToggleA11yFlags,
} from './core/toggle-a11y.js';
export { focusRingStyles, focusRingEscapeStyles } from './core/focus-ring.js';
export { stateLayerStyles } from './core/state-layer.js';
export {
  attachOutsideDismiss,
  type OutsideDismissOptions,
  type OutsideDismissController,
} from './core/outside-dismiss.js';
export { sysColorCssVars } from './theme/css-vars.js';
export {
  emitLifecycle,
  runOpenClose,
  waitForMotion,
  prefersReducedMotion,
  allowsExpressiveMotion,
  edgeScrollbarStyles,
  haptic,
};
export type { HapticNamed, HapticPattern } from './core/index.js';

export {
  showSnackbar,
  snackbarQueue,
  type ShowSnackbarOptions,
  type SnackbarQueueBehavior,
} from './components/feedback/snackbar-queue.js';
export {
  showToast,
  toast,
  toastManager,
  type ToastOptions,
  type ToastType,
  type ToastPosition,
  type ToastAction,
  type ToastApi,
} from './components/feedback/toast-api.js';
export {
  whenTriggered,
  pendingCustomElements,
  LAZY_TRIGGERS,
  type LazyTrigger,
  type WhenTriggeredOptions,
} from './core/lazy.js';
export { registerWhen, isKnown, type RegistryObserver } from './registry/register.js';
export {
  PACK_BUILDER_URL,
  type MissingComponentDetail,
  type MissingComponentsMode,
  type PackInfo,
} from './registry/missing.js';
export { syntaxLazy as syntax, loadSyntax } from './syntax/lazy-api.js';
export type { K3Syntax, SyntaxLanguagePack, SyntaxLanguageInfo } from './syntax/index.js';

export const K3UI: K3UIGlobal = {
  version: VERSION,
  init,
  debug,
  i18n,
  theme: themeApi,
  registry,
  haptic,
  get dnd() {
    if (!globalThis.__K3_DND__) {
      throw new Error(
        'K3UI.dnd loads with sortable hosts or `import "k3ui/dnd"`',
      );
    }
    return globalThis.__K3_DND__;
  },
  get gestures() {
    const g = (globalThis as { __K3_GESTURES__?: K3UIGlobal['gestures'] }).__K3_GESTURES__;
    if (!g) throw new Error('K3UI.gestures warming — retry after init');
    return g;
  },
  get keyboard() {
    const k = (globalThis as { __K3_KEYBOARD__?: K3UIGlobal['keyboard'] }).__K3_KEYBOARD__;
    if (!k) throw new Error('K3UI.keyboard warming — retry after init');
    return k;
  },
  get mouse() {
    const m = (globalThis as { __K3_MOUSE__?: K3UIGlobal['mouse'] }).__K3_MOUSE__;
    if (!m) throw new Error('K3UI.mouse warming — retry after init');
    return m;
  },
  syntax: syntaxLazy,
  snackbar: { show: showSnackbar, queue: snackbarQueue },
  toast: Object.assign(showToast, { manager: toastManager }),
};

/**
 * Publish 'window.K3UI' and start the auto-bootstrap (unless 'K3UI_MANUAL').
 * Called once by each package entry ('k3ui', 'k3ui/lazy', custom packs) —
 * importing this module alone has no side effect besides the stylesheet.
 */
export function bootstrapGlobal(): void {
  if (typeof window === 'undefined') return;
  window.K3UI = K3UI;
  if (window.K3UI_MANUAL !== true) {
    void autoBootstrap();
  }
}

export type { InitOptions as K3InitOptions };
